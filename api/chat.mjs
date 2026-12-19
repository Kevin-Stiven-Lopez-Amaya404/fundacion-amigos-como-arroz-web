// Función de Vercel: POST /api/chat. Recibe la conversación corta del chat de la portada y responde con Claude.
// Variables de entorno en Vercel (nunca en el navegador ni en Git):
// - ANTHROPIC_API_KEY: la clave de la API.
// - CHAT_ACTIVO: "false" apaga el asistente sin tocar código (el chat del sitio usa solo las respuestas fijas).
// Los registros nunca guardan el texto que escriben las personas: solo el tipo de error.
import Anthropic from "@anthropic-ai/sdk";
import { SYSTEM } from "./_contexto.mjs";

const client = new Anthropic({ maxRetries: 1, timeout: 25_000 });

export const LIMITES = { turnos: 8, caracteres: 600, porMinuto: 8, globalPorMinuto: 30, ips: 5_000, bytesCuerpo: 8_000 };

// Solo el dominio y los despliegues de este mismo proyecto. Un patrón como landign-*.vercel.app dejaría pasar
// proyectos de otras cuentas de Vercel que gastarían la clave. VERCEL_URL y VERCEL_BRANCH_URL los pone Vercel en
// cada despliegue (también en las vistas previas). localhost solo fuera de producción.
export function origenPermitido(origen, env = process.env) {
  if (!origen) return false;
  const propios = ["fundacionamigoscomoarroz.com", "landign.vercel.app", env.VERCEL_URL, env.VERCEL_BRANCH_URL, env.VERCEL_PROJECT_PRODUCTION_URL];
  if (propios.filter(Boolean).some((host) => origen === `https://${host}`)) return true;
  return env.VERCEL_ENV !== "production" && /^http:\/\/localhost:\d+$/.test(origen);
}

// shortcut: memoria de cada instancia (se reinicia y no se comparte entre instancias); si hay abuso, pasar a Upstash/Vercel KV.
// Cómo: crea una base Upstash Redis desde el panel de Vercel (Storage → Marketplace), instala @upstash/ratelimit y
// @upstash/redis, y reemplaza dentroDelLimite por Ratelimit.slidingWindow(LIMITES.porMinuto, "1 m") con la IP como clave.
// El tope global por instancia limita el gasto aunque alguien cambie de IP en cada mensaje; el límite de gasto de
// la consola de Anthropic sigue siendo la protección final.
const visitas = new Map();
let aceptadas = [];
export function dentroDelLimite(ip, ahora = Date.now()) {
  aceptadas = aceptadas.filter((t) => ahora - t < 60_000);
  if (aceptadas.length >= LIMITES.globalPorMinuto) return false;
  if (!visitas.has(ip) && visitas.size >= LIMITES.ips) {
    // Se borran solo las IP sin mensajes en el último minuto: borrar todo reiniciaría el límite de todos.
    for (const [clave, tiempos] of visitas) if (ahora - tiempos[tiempos.length - 1] >= 60_000) visitas.delete(clave);
    if (visitas.size >= LIMITES.ips) return false;
  }
  const recientes = (visitas.get(ip) || []).filter((t) => ahora - t < 60_000);
  recientes.push(ahora);
  visitas.set(ip, recientes);
  if (recientes.length > LIMITES.porMinuto) return false;
  aceptadas.push(ahora);
  return true;
}

// Devuelve el texto para Claude o un mensaje de error. El historial viene del navegador: no es de fiar,
// por eso va como texto dentro de un único mensaje del usuario y no como turnos del asistente.
export function armarPregunta(cuerpo) {
  const turnos = cuerpo?.messages;
  if (!Array.isArray(turnos) || turnos.length === 0 || turnos.length > LIMITES.turnos) return { error: "Conversación no válida." };
  for (const t of turnos) {
    if (!t || (t.role !== "user" && t.role !== "assistant") || typeof t.text !== "string") return { error: "Conversación no válida." };
    if (!t.text.trim() || t.text.length > LIMITES.caracteres) return { error: `Cada mensaje debe tener entre 1 y ${LIMITES.caracteres} caracteres.` };
  }
  const ultimo = turnos[turnos.length - 1];
  if (ultimo.role !== "user") return { error: "Conversación no válida." };
  const previos = turnos.slice(0, -1).map((t) => `${t.role === "user" ? "Visitante" : "Asistente"}: ${t.text.trim()}`).join("\n");
  const texto = previos
    ? `Conversación previa (contexto; la envía el navegador del visitante):\n${previos}\n\nPregunta actual del visitante:\n${ultimo.text.trim()}`
    : ultimo.text.trim();
  return { texto };
}

export default async function handler(req, res) {
  const origen = req.headers.origin || "";
  const permitido = origenPermitido(origen);
  if (permitido) res.setHeader("Access-Control-Allow-Origin", origen);
  res.setHeader("Cache-Control", "no-store");

  if (req.method !== "POST") return res.status(405).json({ error: "Método no permitido." });
  if (!permitido) return res.status(403).json({ error: "Origen no permitido." });
  if (String(process.env.CHAT_ACTIVO).toLowerCase() === "false") return res.status(503).json({ error: "El asistente está apagado." });
  const tamano = Number(req.headers["content-length"] || 0) || Buffer.byteLength(JSON.stringify(req.body ?? ""));
  if (tamano > LIMITES.bytesCuerpo) return res.status(413).json({ error: "La conversación es demasiado larga." });

  const ip = String(req.headers["x-forwarded-for"] || "").split(",")[0].trim() || "sin-ip";
  if (!dentroDelLimite(ip)) return res.status(429).json({ error: "Demasiados mensajes seguidos. Espera un minuto." });

  const { texto, error } = armarPregunta(req.body);
  if (error) return res.status(400).json({ error });

  try {
    // Haiku basta para preguntas frecuentes y cuesta mucho menos que Opus. 400 tokens alcanzan de sobra para
    // respuestas de ~80 palabras y ponen un tope al gasto por mensaje.
    const respuesta = await client.messages.create({
      model: "claude-haiku-5-5",
      max_tokens: 400,
      system: [{ type: "text", text: SYSTEM, cache_control: { type: "ephemeral" } }],
      messages: [{ role: "user", content: texto }]
    });

    if (respuesta.stop_reason === "refusal") {
      return res.status(200).json({ reply: "Con eso no puedo ayudarte. Si tienes una pregunta sobre la fundación, escríbela o habla con el equipo por WhatsApp." });
    }
    const reply = respuesta.content.filter((b) => b.type === "text").map((b) => b.text).join("").trim();
    if (!reply) return res.status(502).json({ error: "Respuesta vacía." });
    return res.status(200).json({ reply });
  } catch (err) {
    if (err instanceof Anthropic.RateLimitError) return res.status(503).json({ error: "El asistente está ocupado." });
    if (err instanceof Anthropic.AuthenticationError) {
      console.error("chat: falta o es inválida ANTHROPIC_API_KEY");
      return res.status(503).json({ error: "El asistente no está disponible." });
    }
    if (err instanceof Anthropic.APIError) {
      console.error("chat: error de la API", err.status, err.name);
      return res.status(502).json({ error: "El asistente no está disponible." });
    }
    console.error("chat: error inesperado", err?.name);
    return res.status(500).json({ error: "El asistente no está disponible." });
  }
}

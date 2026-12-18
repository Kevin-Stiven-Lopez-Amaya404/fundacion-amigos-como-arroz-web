// npm run iconos: genera los íconos del sitio, el favicon y el logo de la barra, el pie y la entrada a partir del logo
// oficial en alta resolución (assets/img/brand/logo-fundacion.png, PNG transparente de 9269 × 10342 px).
// No redibuja el logo: solo lo centra sobre un cuadrado blanco y lo escala.
import sharp from "sharp";
import { mkdirSync, writeFileSync } from "node:fs";

const ORIGEN = "assets/img/brand/logo-fundacion.png";
const DESTINO = "assets/img/iconos";
// Nombre nuevo (no el de antes): las imágenes de img/opt van en caché inmutable.
const LOGO_WEB = "assets/img/opt/img-brand-logo-oficial-160.webp";
const BLANCO = { r: 255, g: 255, b: 255, alpha: 1 };
const TRANSPARENTE = { r: 255, g: 255, b: 255, alpha: 0 };
mkdirSync(DESTINO, { recursive: true });

// Una sola lectura del original enorme: se baja a 2048 px y de ahí salen todos los tamaños.
const maestro = await sharp(ORIGEN, { limitInputPixels: false }).resize(2048, 2048, { fit: "inside" }).png().toBuffer();

// El logo ocupa `ocupa` del lado (con aire alrededor, como el logo anterior) sobre un cuadrado blanco.
const cuadrado = async (lado, ocupa = 0.84) => {
  const interior = Math.round(lado * ocupa);
  const logo = await sharp(maestro).resize(interior, interior, { fit: "contain", background: TRANSPARENTE, kernel: "lanczos3" }).png().toBuffer();
  return sharp({ create: { width: lado, height: lado, channels: 4, background: BLANCO } }).composite([{ input: logo, gravity: "center" }]);
};
const png = async (lado, ocupa) => (await cuadrado(lado, ocupa)).png({ compressionLevel: 9 }).toBuffer();

for (const [nombre, lado] of [["apple-touch-icon.png", 180], ["icon-192.png", 192], ["icon-512.png", 512]]) {
  writeFileSync(`${DESTINO}/${nombre}`, await png(lado));
}

// Maskable: el logo dentro del 80 % central (zona segura), para que Android lo recorte sin cortarlo.
writeFileSync(`${DESTINO}/icon-maskable-512.png`, await png(512, 0.68));

writeFileSync(LOGO_WEB, await (await cuadrado(160)).webp({ quality: 90 }).toBuffer());

// favicon.ico de 32 px: un ICO con un PNG adentro (lo leen todos los navegadores actuales). A ese tamaño el logo
// va casi a sangre para que se distinga.
const ico32 = await png(32, 0.94);
const cabecera = Buffer.alloc(22);
cabecera.writeUInt16LE(0, 0); // reservado
cabecera.writeUInt16LE(1, 2); // tipo: ícono
cabecera.writeUInt16LE(1, 4); // una imagen
cabecera.writeUInt8(32, 6); // ancho
cabecera.writeUInt8(32, 7); // alto
cabecera.writeUInt8(0, 8); // sin paleta
cabecera.writeUInt8(0, 9);
cabecera.writeUInt16LE(1, 10); // planos
cabecera.writeUInt16LE(32, 12); // bits por píxel
cabecera.writeUInt32LE(ico32.length, 14); // tamaño de la imagen
cabecera.writeUInt32LE(22, 18); // dónde empieza
writeFileSync("favicon.ico", Buffer.concat([cabecera, ico32]));

console.log("Íconos listos en", DESTINO, ", favicon.ico y", LOGO_WEB);

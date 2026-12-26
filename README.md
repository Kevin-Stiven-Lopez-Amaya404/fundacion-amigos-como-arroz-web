# Rama `despliegue-micomco`

Página compilada (`npm run build`, carpeta `_site/`) para el hosting de mi.com.co (cPanel), en `sitio/`.
No se edita a mano: se regenera desde `main` con cada publicación.

- `sitio/.htaccess`: las reglas de `vercel.json` (HTTPS, sin www, encabezados de seguridad, caché).
- `.cpanel.yml`: cPanel → Git™ Version Control → «Deploy HEAD Commit» copia `sitio/` a `public_html` y borra lo que liste `borrar.txt`.
- `borrar.txt`: archivos que salieron de la página; lo escribe el job `micomco` de CI.
- El chat responde solo con las respuestas fijas: en este hosting no hay función `/api/chat`.

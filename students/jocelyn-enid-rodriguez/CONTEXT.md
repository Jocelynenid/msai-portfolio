# Contexto del proyecto — Jocelyn Enid Rodriguez

Última actualización: 5 de diciembre de 2026

## Curso y tarea

- **Curso:** MAI 500
- **Módulo:** 6
- **Tarea:** 6.1
- **Nivel seleccionado:** avanzado
- **Ámbito de trabajo:** solo `students/jocelyn-enid-rodriguez/`. No se modifican archivos de otros estudiantes ni archivos compartidos de la raíz.

## Repositorio

- **Copia local:** `C:\Projects\msai-portfolio`
- **Carpeta de estudiante:** `students/jocelyn-enid-rodriguez`
- **Rama activa:** `student/jocelyn-enid-rodriguez`

### Remotos

- `origin` (fork propio): https://github.com/Jocelynenid/msai-portfolio.git
- `upstream` (repositorio del curso): https://github.com/rodolfocapdevilla-au/msai-portfolio.git

### Estado de sincronización (5 de diciembre de 2026)

- `HEAD` coincide con `upstream/main` en `5806290` (0 commits de diferencia). Se llegó por fast-forward desde `upstream/main`.
- La rama local está 116 commits por delante de `origin/student/jocelyn-enid-rodriguez`. Son commits del curso que aún no se han enviado al fork; ninguno toca esta carpeta.
- `origin/main` del fork sigue en `6e8e6f0` (desactualizado). Por eso el panel Changes muestra +6,371 / −88 al comparar contra él.
- Árbol de trabajo limpio antes de crear este archivo.

### Herramientas

- Node.js `v26.14.0`, npm `11.21.3` (en PowerShell se usa `npm.cmd`).
- Wrangler: no instalado. Pendiente de decidir si se usa `npx.cmd wrangler` o una instalación.

## Clase 6.1

### Mi dirección en vivo

- **Cloudflare:** https://jocelyn-enid-rodriguez.jocelyn-enid-rodriguez.workers.dev
  - La raíz redirige a la página: https://jocelyn-enid-rodriguez.jocelyn-enid-rodriguez.workers.dev/students/jocelyn-enid-rodriguez/
  - Primer deploy: 5 de diciembre de 2026, plan gratuito, versión `5f20263f-24a6-4ec3-9cee-0be0f5c417df`.
  - Deploy anterior: versión `6f8f504b-c252-4cb6-9110-16a2591b7435` (solo archivos estáticos, con las marcas `data-site`).
  - Deploy actual: 5 de diciembre de 2026, versión `ba57b41e-d011-48ef-9848-c635b5716058`: formulario y Worker de validación de la diapositiva 45, **sin Resend**. Publicado antes del commit porque el Dashboard no permite añadir variables a un Worker "que solo tiene archivos estáticos".

### Lo que ya terminé

- Página principal `index.html` con fotografía, tarjetas de proyecto y CV descargable (`resume.pdf`).
- Página de proyecto avanzada `eduai-impact.html` e imágenes de proyectos.
- Meta description, datos estructurados JSON-LD y área táctil más grande para el enlace del CV.
- Commits propios ya enviados a `origin/student/jocelyn-enid-rodriguez`:
  - `3273a78` — Add Jocelyn Enid Rodriguez page
  - `4aab1e5` — Add project visuals and advanced project page
  - `01b35bd` — Add meta description, JSON-LD, CV download and larger tap target
- Auditoría de solo lectura del repositorio y sincronización con `upstream/main`.
- Creación de este `CONTEXT.md` en la carpeta de estudiante.
- Carpeta privada `finances/` protegida con `.gitignore` (ver "Carpeta privada" más abajo).
- Carpeta preparada para Cloudflare como el Worker `jocelyn-enid-rodriguez` (ver "Cloudflare" más abajo).
- Primer deploy y verificación de archivos excluidos en la dirección en vivo.
- Línea "Write to me, or ask my assistant ›" bajo mi nombre, solo en el sitio de la clase (diapositiva 31; ver "Sitio de la clase y dirección en vivo"). Verificada localmente y en vivo.
- Commit `a023d52` — Add Cloudflare deployment and portfolio assistant link (autor y committer con la dirección noreply de GitHub). Enviado a `origin/student/jocelyn-enid-rodriguez`.
- **Pull Request #185:** https://github.com/rodolfocapdevilla-au/msai-portfolio/pull/185
  - Hacia `rodolfocapdevilla-au:main` desde `Jocelynenid:student/jocelyn-enid-rodriguez`.
  - Abierto, sin fusionar: 1 commit, 5 archivos (+257 / −0), sin conflictos (`mergeable_state: clean`), verificado el 5 de diciembre de 2026.
  - No hacer merge ni cerrarlo: lo revisa el profesor.

### El paso que sigue

Orden oficial del profesor:

1. ~~Preparación para Cloudflare (diapositiva 23).~~ Hecho el 5 de diciembre de 2026.
2. ~~Primer deploy del Worker `jocelyn-enid-rodriguez` (diapositiva 27).~~ Hecho el 5 de diciembre de 2026.
3. ~~Verificación de archivos excluidos en la dirección publicada.~~ Hecho el 5 de diciembre de 2026: `CONTEXT.md`, `finances/nota.md`, `knowledge/`, `wrangler.jsonc`, `build.mjs`, `.gitignore` y `_redirects` dan 404.
4. ~~Línea de contacto solo en el sitio de la clase (diapositiva 31).~~ Hecho el 5 de diciembre de 2026: commit `a023d52`, PR #185 abierto y deploy `6f8f504b`. Aparecerá en el sitio de la clase cuando el profesor fusione el PR.
5. ~~Formulario de contacto (diapositiva 44).~~ Diseño aprobado el 5 de diciembre de 2026: Name, Email, Message y botón "Send message", en `<section data-site="live" hidden id="contact">`; dos columnas en escritorio y una en móvil (700 px o menos). Sin commit ni deploy todavía.
6. ~~Validación del formulario en el navegador y en un Cloudflare Worker (diapositiva 45).~~ Pruebas aprobadas el 5 de diciembre de 2026. Sin commit ni deploy: se harán al terminar la diapositiva 46.
7. ~~Envío con Resend (diapositiva 46).~~ Completado el 5 de diciembre de 2026: prueba real exitosa, commit, push al PR #185 y deploy sincronizado.
8. **Siguiente:** diapositiva 54 (pendiente de instrucciones).

## Carpeta privada

- `finances/` guarda notas privadas que **nunca** se suben al repositorio. Solo contiene `nota.md`, vacía, sin información financiera real.
- `students/jocelyn-enid-rodriguez/.gitignore` contiene la regla `/finances/`. La barra inicial la limita a esta carpeta de estudiante.
- Verificación (5 de diciembre de 2026):
  - `git check-ignore -v students/jocelyn-enid-rodriguez/finances/nota.md` → la ignora la regla de la línea 2 de `.gitignore` (`/finances/`).
  - `git ls-files students/jocelyn-enid-rodriguez/finances` → sin resultados: ningún archivo de `finances/` está bajo control de versiones.
  - `git status` no muestra `finances/`.

## Cloudflare

- **Worker:** `jocelyn-enid-rodriguez`. Sirve los archivos estáticos de `dist/`; desde la diapositiva 45 también ejecuta `worker.js` en `/api/contact` (ver "Formulario de contacto"). Sin secretos.
- **Mecanismo:** lista blanca. `build.mjs` copia a `dist/` únicamente los archivos nombrados en ella; `wrangler.jsonc` publica solo `dist/` y ejecuta `node build.mjs` antes de cada deploy.
- **Se publica:** `index.html`, `eduai-impact.html`, `photo.jpg`, `resume.pdf`, las cuatro imágenes de proyectos y una copia de `assets/style.css` y `assets/feedback.js` del sitio de la clase.
- **Nunca se publica:** `finances/`, `knowledge/`, `CONTEXT.md`, notas `.md`, reportes, `CLAUDE.md`, `.gitignore`, `wrangler.jsonc`, `build.mjs`. Cualquier archivo nuevo queda fuera hasta que se añada a la lista.
- **Mismo aspecto:** `dist/` repite la estructura del sitio de la clase (`/assets/` y `/students/jocelyn-enid-rodriguez/`). Así las rutas `../../assets/...` funcionan sin editar el HTML y `feedback.js` muestra el botón Feedback. La raíz `/` redirige a la página (`_redirects`).
- **Diferencia conocida:** el enlace "All students" (`../../`) lleva a la raíz del Worker, que vuelve a esta página, no al índice de la clase.
- **Verificación local (5 de diciembre de 2026):** `node build.mjs` generó 11 archivos. En un servidor local con las mismas rutas se vieron el estilo, las 5 imágenes, el CV, `eduai-impact.html` y el botón Feedback, y los archivos privados dieron 404. No se hizo deploy.
- `dist/` y `.wrangler/` están en `.gitignore`: se regeneran y no van al repositorio.

- **Wrangler:** se usa sin instalación global con `npx.cmd --yes wrangler@4.171.0` (paquete oficial de `cloudflare/workers-sdk`).
- **Sesión de Wrangler:** OAuth con permisos limitados: `account:read`, `user:read`, `workers:write`, `workers_scripts:write`, `workers_kv:write` (más `offline_access`, que añade Wrangler). Sin `billing:write` ni otros servicios.
- **Verificación en vivo (5 de diciembre de 2026):** página, `eduai-impact`, CV, foto, `style.css` y `feedback.js` responden 200; estilo, 5 imágenes y botón Feedback visibles en el navegador.
- `eduai-impact.html` redirige (307) a `/students/jocelyn-enid-rodriguez/eduai-impact`: Cloudflare quita la extensión `.html`. La página carga igual.

## Sitio de la clase y dirección en vivo

La misma página tiene dos versiones:

- **Sitio de la clase (GitHub Pages):** sirve `index.html` tal como está en el repositorio.
- **Dirección en vivo (Cloudflare):** sirve la copia que `build.mjs` transforma en `dist/`.

Marcas en el HTML:

| Marca | Sitio de la clase | Dirección en vivo | Uso |
|---|---|---|---|
| `data-site="class"` | Visible | `build.mjs` lo elimina | Línea "Write to me, or ask my assistant ›" |
| `data-site="live" hidden` | Escondido | `build.mjs` quita `hidden` | **Regla permanente:** todo formulario de contacto o cuadro de chat |

- Un elemento marcado no puede contener otro de su mismo tipo; si hace falta, usar una etiqueta distinta (p. ej. `<section>` con `<div>` dentro).
- Si el formulario o el chat usan una clase con `display` propio, comprobar que `hidden` lo siga escondiendo en el sitio de la clase.
- `build.mjs` se detiene con error si en `dist/` queda algún `data-site="class"` o algún `data-site="live"` con `hidden`.
- **Verificación local (5 de diciembre de 2026):**
  - Sitio de la clase (raíz del repositorio en un servidor local): la línea aparece bajo el nombre, enlaza a la dirección en vivo; estilo y botón Feedback intactos.
  - Dirección en vivo (`dist/` en un servidor local): la línea no existe en el HTML; estilo y botón Feedback intactos.
  - Pruebas de las reglas con HTML de ejemplo: 5 de 5 correctas (línea solo-clase eliminada, formulario y chat visibles en vivo, `<input type="hidden">` intacto, elementos sin marca sin cambios).
  - Revisión de lo que iría a GitHub: solo `index.html`, `.gitignore`, `CONTEXT.md`, `build.mjs` y `wrangler.jsonc`; sin `finances/`, `dist/`, `.wrangler/`, credenciales, correo ni ID de cuenta. La sesión de Wrangler vive fuera del repositorio.

## Formulario de contacto

- **Diseño (diapositiva 44, aprobado):** `<section data-site="live" hidden id="contact">` con Name, Email, Message y "Send message"; estilos propios en `index.html` con las variables de la clase.
- **Validación (diapositiva 45, completada y aprobada; sin commit ni deploy hasta terminar la 46):**
  - `contact-rules.js`: reglas únicas para navegador y servidor. Name obligatorio, máx. 100, una sola línea; Email obligatorio, formato `algo@algo.algo`, máx. 200; Message obligatorio, máx. 5,000. Se recortan los espacios: un campo con solo espacios cuenta como vacío.
  - `contact.js`: validación en el navegador con mensajes en inglés junto a cada campo (`aria-invalid`, `aria-describedby`, estado con `role="status"`); envía por `fetch` con POST y JSON.
  - `worker.js`: vuelve a validar en `POST /api/contact`. Respuestas: 200 válido, 422 errores de campo, 400 honeypot o JSON roto, 403 otro sitio (`Origin`), 405 método distinto de POST, 413 más de 32 KB, 415 tipo de contenido no admitido. Sin JavaScript, responde una página HTML con textos fijos.
  - Honeypot `website`: fuera de la pantalla, `aria-hidden="true"`, `tabindex="-1"`, `autocomplete="off"`.
  - Privacidad: no se guarda, no se registra (`console.log`) ni se reenvía nada; las respuestas llevan `Cache-Control: no-store`. Aún **no** se envían correos (Resend en un paso posterior).
  - `wrangler.jsonc`: `main: ./worker.js`, `assets.binding: ASSETS`, `run_worker_first: ["/api/*"]`. `build.mjs` publica `contact.js` y `contact-rules.js`; `worker.js` está prohibido como archivo estático.
  - `.gitignore` excluye `.dev.vars*` y `.env*` para la futura clave de Resend.
- **Pruebas locales con `wrangler dev` (5 de diciembre de 2026):**
  - Servidor (curl, sin navegador): 26 de 26 correctas: válido, vacíos, solo espacios, campos ausentes, correos incorrectos, límites exactos y excedidos (100/101, 200/201, 5,000/5,001), salto de línea en el nombre, honeypot, tipos raros, JSON roto, formulario sin JS, GET, `Origin` ajeno, más de 32 KB, tipo no admitido y una respuesta HTML que no repite lo escrito.
  - Navegador: vacío, solo espacios, correo incompleto, envío válido (POST 200, URL sin datos, formulario vaciado), honeypot completado, y envío saltándose `maxlength` y el script (el Worker lo rechaza).
  - Honeypot fuera del árbol de accesibilidad y del recorrido con Tab.
  - Sitio de la clase: formulario escondido, script inactivo, sin errores en la consola.
  - `worker.js`, `wrangler.jsonc`, `CONTEXT.md` y `finances/` dan 404; el registro de `wrangler dev` no contiene datos de las pruebas.

- **Prueba real (5 de diciembre de 2026, hecha por Jocelyn):** el correo llegó a Gmail (`CONTACT_TO`) y "Responder" apunta al correo de Yahoo escrito en el formulario (Reply-To). Evidencias `contact.png` y `contact-reply.png` guardadas **fuera del repositorio** (no se publican; `.gitignore` excluye `contact*.png` y `/evidencias/` por precaución).
- **Envío con Resend (diapositiva 46, completado):**
  - `worker.js`: si la validación pasa, llama a `POST https://api.resend.com/emails` con `Authorization: Bearer env.RESEND_API_KEY`. Remitente `Jocelyn Portfolio <onboarding@resend.dev>`, único destinatario `env.CONTACT_TO`, `reply_to` = correo del visitante, asunto `Portfolio message from <nombre>`, **solo `text`** (sin HTML). Tiempo máximo de 10 s.
  - Cualquier fallo (secretos ausentes, Resend rechaza o no responde, honeypot) responde "Something went wrong. Please try again." Solo se registra una línea técnica sin datos personales (p. ej. `Resend responded 401`).
  - `contact.js`: con éxito, el formulario se reemplaza por "Thank you! Your message has been sent. I will get back to you soon." (`role="status"`, recibe el foco). Con error de campo (422) muestra los errores; con cualquier otro error muestra el mensaje genérico y conserva el texto.
  - Con `onboarding@resend.dev`, Resend solo entrega al correo de la cuenta de Resend: `CONTACT_TO` debe ser ese correo.
- **Secretos en Cloudflare (verificados solo por nombre y tipo, nunca por valor):**
  - Primer intento: `RESEND_API_KEY` quedó como texto plano (versión `f44ba63c`). Corregido por Jocelyn: borró esa clave en Resend, eliminó la variable y creó una clave nueva (Sending access) como **Secret**.
  - Estado actual: `RESEND_API_KEY` y `CONTACT_TO` son `secret_text` en `wrangler secret list` y en los bindings de la versión `badf9531`; siguen presentes después del `wrangler deploy`. No hay variables de texto plano.
- **Deploy de la diapositiva 46 (5 de diciembre de 2026):** versión `badf9531-431b-4e66-bdb4-480163999b38`. Verificación en producción **sin enviar correos**: rechazos correctos (vacío, espacios, correo incorrecto, 101 y 5,001 caracteres, salto de línea, honeypot → mensaje genérico, GET 405, otro sitio 403, tipo no admitido 415, más de 32 KB 413); formulario visible con errores de campo; sin errores en la consola; archivos privados 404; ningún secreto en los archivos públicos. Después se quitó de `index.html` el comentario HTML que mencionaba Resend.
- **Pruebas simuladas (sin credenciales reales):**
  - Worker con un Resend falso: 20 de 20 correctas (remitente, único destinatario, Reply-To, solo texto, asunto, cabecera Bearer, valores recortados, fallos 401/500/sin red/sin secretos → mensaje genérico, sin llamar a Resend en datos inválidos, honeypot, otro sitio ni GET; ninguna respuesta ni registro contiene la clave, el destinatario o datos del visitante).
  - Navegador con `wrangler dev` sin secretos: vacío → errores de campo; envío válido → "Something went wrong. Please try again." con el texto conservado; éxito simulado → agradecimiento en lugar del formulario.
  - Validaciones de la diapositiva 45 sin cambios.
  - Sin claves en el código, en `wrangler.jsonc` ni en `dist/`; sin `.dev.vars` ni `.env`.

## GitHub

- **Autenticación:** verificada. Git Credential Manager tiene guardada la cuenta `Jocelynenid`.
- **Correo de autor en este repositorio:** `git config --local user.email` = dirección noreply de GitHub (`361312745+Jocelynenid@users.noreply.github.com`). La configuración global no se cambió.
- **Verificación en vivo tras el deploy `6f8f504b` (5 de diciembre de 2026):** página, `eduai-impact`, CV, foto, `style.css` y `feedback.js` responden 200; la línea "Write to me…" y las marcas `data-site` no aparecen; los archivos privados siguen dando 404.

## Pendientes

- **PR #185:** esperando revisión y merge del profesor.
- **Formulario, validación y Resend (diapositivas 44 a 46):** subidos a GitHub en el PR #185 (rama `student/jocelyn-enid-rodriguez`) el 5 de diciembre de 2026, junto con este registro. El deploy se sincronizó con esos mismos archivos.
- **Siguiente:** diapositiva 54 (pendiente de instrucciones).

// Worker de Cloudflare: recibe el formulario de contacto en POST /api/contact,
// lo valida en el servidor y, si es válido, lo envía por correo con Resend.
// Todo lo demás lo sirven los archivos de dist/.
//
// Secretos (solo en Cloudflare, nunca en este archivo):
//   env.RESEND_API_KEY  clave de Resend con permiso "Sending access"
//   env.CONTACT_TO      único destinatario (el correo de la cuenta de Resend)
//
// Privacidad: no guarda ni registra los datos del visitante; solo los reenvía
// a CONTACT_TO. Si Resend falla, se registra únicamente el código de estado.
// Este archivo NO se publica como archivo estático: Cloudflare lo ejecuta.

import { validateContact } from './contact-rules.js';

const MAX_BODY = 32 * 1024; // 32 KB: de sobra para 5,000 caracteres de mensaje.
const RESEND_URL = 'https://api.resend.com/emails';
const FROM = 'Jocelyn Portfolio <onboarding@resend.dev>';
const GENERIC_ERROR = 'Something went wrong. Please try again.';

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    if (url.pathname === '/api/contact') return handleContact(request, url, env);
    return env.ASSETS.fetch(request);
  },
};

async function handleContact(request, url, env) {
  const wantsJson = (request.headers.get('Accept') || '').includes('application/json');
  const reply = (status, body, extraHeaders = {}) =>
    wantsJson ? json(status, body, extraHeaders) : html(status, body, url, extraHeaders);

  if (request.method !== 'POST') {
    return reply(405, { ok: false, error: 'Please use the contact form to send a message.' }, { Allow: 'POST' });
  }

  // Solo se aceptan envíos desde esta misma página, no desde otros sitios.
  const origin = request.headers.get('Origin');
  if (origin && origin !== url.origin) {
    return reply(403, { ok: false, error: 'This form can only be sent from this website.' });
  }

  const declared = Number(request.headers.get('Content-Length') || 0);
  if (declared > MAX_BODY) return reply(413, { ok: false, error: 'Your message is too large to send.' });

  const raw = await request.text();
  if (raw.length > MAX_BODY) return reply(413, { ok: false, error: 'Your message is too large to send.' });

  const type = (request.headers.get('Content-Type') || '').split(';')[0].trim().toLowerCase();
  let data;
  if (type === 'application/json') {
    try {
      data = JSON.parse(raw);
    } catch {
      return reply(400, { ok: false, error: 'We could not read your message. Please try again.' });
    }
    if (!data || typeof data !== 'object' || Array.isArray(data)) {
      return reply(400, { ok: false, error: 'We could not read your message. Please try again.' });
    }
  } else if (type === 'application/x-www-form-urlencoded') {
    data = Object.fromEntries(new URLSearchParams(raw));
  } else {
    return reply(415, { ok: false, error: 'We could not read your message. Please try again.' });
  }

  const result = validateContact(data);

  // Honeypot completado: casi seguro un robot. Se rechaza sin dar pistas.
  if (result.isSpam) return reply(400, { ok: false, error: GENERIC_ERROR });

  if (!result.ok) {
    return reply(422, { ok: false, error: 'Please correct the highlighted fields.', errors: result.errors });
  }

  // Válido: se envía por correo. No se guarda nada.
  const sent = await sendWithResend(result.values, env);
  if (!sent) return reply(502, { ok: false, error: GENERIC_ERROR });

  return reply(200, { ok: true, message: 'Thank you! Your message has been sent.' });
}

// Envía un correo de texto simple a CONTACT_TO, con el visitante como Reply-To.
// Devuelve true solo si Resend confirma el envío.
async function sendWithResend(values, env) {
  if (!env.RESEND_API_KEY || !env.CONTACT_TO) {
    console.error('Contact form: missing RESEND_API_KEY or CONTACT_TO');
    return false;
  }

  const text = [
    'New message from your portfolio contact form',
    '',
    `Name: ${values.name}`,
    `Email: ${values.email}`,
    '',
    'Message:',
    values.message,
  ].join('\n');

  try {
    const response = await fetch(RESEND_URL, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${env.RESEND_API_KEY}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        from: FROM,
        to: [env.CONTACT_TO],
        reply_to: values.email,
        subject: `Portfolio message from ${values.name}`,
        text,
      }),
      signal: AbortSignal.timeout(10000), // no dejar al visitante esperando más de 10 s
    });
    if (!response.ok) console.error(`Contact form: Resend responded ${response.status}`);
    return response.ok;
  } catch {
    console.error('Contact form: could not reach Resend');
    return false;
  }
}

const SECURITY_HEADERS = {
  'Cache-Control': 'no-store',
  'X-Content-Type-Options': 'nosniff',
  'Referrer-Policy': 'same-origin',
};

function json(status, body, extraHeaders) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { 'Content-Type': 'application/json; charset=utf-8', ...SECURITY_HEADERS, ...extraHeaders },
  });
}

// Respuesta para quien envía el formulario sin JavaScript. Solo muestra textos fijos:
// nunca repite lo que escribió el visitante.
function html(status, body, url, extraHeaders) {
  const lines = body.ok ? [body.message] : [body.error, ...Object.values(body.errors || {})];
  const items = lines.map((line) => `<p>${escapeHtml(line)}</p>`).join('');
  const page = `<!doctype html><html lang="en"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1"><title>Contact</title>
<link rel="stylesheet" href="/assets/style.css"></head>
<body><main class="wrap"><h1>${body.ok ? 'Message received' : 'Message not sent'}</h1>${items}
<p><a href="${url.origin}/students/jocelyn-enid-rodriguez/#contact">Back to the contact form</a></p></main></body></html>`;
  return new Response(page, {
    status,
    headers: { 'Content-Type': 'text/html; charset=utf-8', ...SECURITY_HEADERS, ...extraHeaders },
  });
}

function escapeHtml(text) {
  return String(text).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
}

// Worker for Anastacia Barragan's page.
//
// The page itself and its own files (photo, CV, pictures) are served straight
// from this folder by Cloudflare's assets feature, so this code never sees them.
//
// This Worker does two things:
//
// 1. The page loads two shared files from the class site:
//      ../../assets/style.css and ../../assets/feedback.js
//    On this site those requests arrive as /assets/style.css and /assets/feedback.js.
//    When they are asked for, fetch them from the class site.
//
// 2. POST /contact receives the contact form. It refuses the message if a box is empty,
//    if the name is over 100 characters, the email over 200 or the message over 5,000,
//    if the email does not look like an email address, or if the hidden "website" box is
//    filled in (only robots do that). A message that passes is emailed with Resend:
//      - from onboarding@resend.dev
//      - to the address saved in Cloudflare as CONTACT_TO, and only that address
//        (nothing typed in the form can change who receives it)
//      - Reply-To is the visitor's email
//      - plain text only
//    The Resend key is saved in Cloudflare as RESEND_API_KEY. If anything goes wrong,
//    the visitor sees "Something went wrong. Please try again."
//
// Everything else is 404.

const CLASS_ASSETS = "https://rodolfocapdevilla-au.github.io/msai-portfolio/assets/";
const SHARED_FILES = new Set(["style.css", "feedback.js"]);

const FIELDS = [
  { key: "name", label: "Name", max: 100 },
  { key: "email", label: "Email", max: 200 },
  { key: "message", label: "Message", max: 5000 },
];
const HONEYPOT = "website"; // the hidden box people never see
const MAX_BODY_BYTES = 128 * 1024; // far more than a legal message can need

const RESEND_URL = "https://api.resend.com/emails";
const EMAIL_FROM = "onboarding@resend.dev";
const SOMETHING_WRONG = "Something went wrong. Please try again.";

function text(status, body, extraHeaders) {
  return new Response(body, {
    status,
    headers: { "content-type": "text/plain; charset=utf-8", ...extraHeaders },
  });
}

function notFound() {
  return text(404, "Not found");
}

function escapeHtml(value) {
  return String(value).replace(/[&<>"']/g, (c) => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;",
  })[c]);
}

// Answer the contact form: JSON for the page's own script (or other programs),
// a small web page for a plain form post.
function contactReply(request, status, heading, lines, extraHeaders) {
  const headers = { "cache-control": "no-store", ...extraHeaders };
  const wantsJson =
    (request.headers.get("accept") || "").includes("application/json") ||
    (request.headers.get("content-type") || "").includes("application/json");
  if (wantsJson) {
    return new Response(JSON.stringify({ ok: status === 200, message: heading, details: lines }), {
      status,
      headers: { ...headers, "content-type": "application/json; charset=utf-8" },
    });
  }
  const items = lines.map((line) => `<li>${escapeHtml(line)}</li>`).join("");
  const html = `<!doctype html>
<html lang="en"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${escapeHtml(heading)}</title>
<style>body{font-family:system-ui,sans-serif;max-width:36rem;margin:3rem auto;padding:0 1rem;line-height:1.5}</style>
</head><body>
<h1>${escapeHtml(heading)}</h1>
${items ? `<ul>${items}</ul>` : ""}
<p><a href="/">&larr; Back to the page</a></p>
</body></html>`;
  return new Response(html, {
    status,
    headers: { ...headers, "content-type": "text/html; charset=utf-8" },
  });
}

// Read the body, but give up if it grows past MAX_BODY_BYTES.
async function readBody(request) {
  const declared = Number(request.headers.get("content-length"));
  if (declared > MAX_BODY_BYTES) return { tooBig: true };
  if (!request.body) return { text: "" };

  const reader = request.body.getReader();
  const chunks = [];
  let total = 0;
  for (;;) {
    const { done, value } = await reader.read();
    if (done) break;
    total += value.byteLength;
    if (total > MAX_BODY_BYTES) {
      await reader.cancel();
      return { tooBig: true };
    }
    chunks.push(value);
  }
  const bytes = new Uint8Array(total);
  let offset = 0;
  for (const chunk of chunks) {
    bytes.set(chunk, offset);
    offset += chunk.byteLength;
  }
  return { text: new TextDecoder().decode(bytes) };
}

// Turn the request body into { name, email, message, website }, or null if unreadable.
// Only these four boxes are ever read, so nothing else in the request can matter.
function parseFields(contentType, body) {
  if (contentType.includes("application/x-www-form-urlencoded")) {
    const params = new URLSearchParams(body);
    const fields = {};
    for (const key of [...FIELDS.map((f) => f.key), HONEYPOT]) {
      if (params.has(key)) fields[key] = params.get(key);
    }
    return fields;
  }
  if (contentType.includes("application/json")) {
    try {
      const data = JSON.parse(body);
      return data && typeof data === "object" && !Array.isArray(data) ? data : null;
    } catch (error) {
      return null;
    }
  }
  return undefined; // unsupported kind of request
}

// Count characters the way a person does (an emoji is one character).
function characterCount(value) {
  return Array.from(value).length;
}

// One address only: no spaces, commas, semicolons or angle brackets, so nothing extra
// can be tucked into the Reply-To line.
const EMAIL_SHAPE = /^[^\s@<>,;"]+@[^\s@<>,;"]+\.[^\s@<>,;"]+$/;

// Returns { robot } or { problems } or { clean: { name, email, message } }.
function checkFields(fields) {
  // A filled-in hidden box means a robot.
  const trap = fields[HONEYPOT];
  if (trap !== undefined && trap !== null && trap !== "") {
    return { robot: true };
  }

  const problems = [];
  const clean = {};
  for (const { key, label, max } of FIELDS) {
    const value = fields[key];
    const trimmed = typeof value === "string" ? value.trim() : "";
    if (trimmed === "") {
      problems.push(`${label} is empty.`);
    } else if (characterCount(trimmed) > max) {
      problems.push(`${label} is too long: the limit is ${max.toLocaleString("en-US")} characters.`);
    } else {
      clean[key] = trimmed;
    }
  }
  if (clean.email && !EMAIL_SHAPE.test(clean.email)) {
    problems.push("Email does not look like an email address.");
  }
  return problems.length > 0 ? { problems } : { clean };
}

// A single line for the subject: no line breaks, not too long.
function oneLine(value, max) {
  return Array.from(value.replace(/\s+/g, " ").trim()).slice(0, max).join("");
}

// An error whose message was written by this file, so it is safe to put in the log.
class SendError extends Error {}

// Send the message with Resend. Throws if anything goes wrong.
async function sendEmail(env, { name, email, message }) {
  const apiKey = env && env.RESEND_API_KEY;
  const owner = env && typeof env.CONTACT_TO === "string" ? env.CONTACT_TO.trim() : "";
  if (!apiKey || !owner) {
    throw new SendError("RESEND_API_KEY or CONTACT_TO is not set");
  }

  const payload = {
    from: EMAIL_FROM,
    to: [owner], // only ever the saved address, never anything from the form
    reply_to: email,
    subject: `New message from ${oneLine(name, 60)}`,
    text: `New message from your website contact form\n\nName: ${name}\nEmail: ${email}\n\n${message}\n`,
  };

  const response = await fetch(RESEND_URL, {
    method: "POST",
    headers: {
      authorization: `Bearer ${apiKey}`,
      "content-type": "application/json",
    },
    body: JSON.stringify(payload),
    signal: AbortSignal.timeout(10000),
  });
  if (!response.ok) {
    throw new SendError(`Resend answered with status ${response.status}`);
  }
}

async function handleContact(request, env) {
  if (request.method !== "POST") {
    return contactReply(request, 405, "This address only accepts the contact form.", [], { allow: "POST" });
  }

  const body = await readBody(request);
  if (body.tooBig) {
    return contactReply(request, 413, "Message refused.", ["The request is too large."]);
  }

  const contentType = (request.headers.get("content-type") || "").toLowerCase();
  const fields = parseFields(contentType, body.text);
  if (fields === undefined) {
    return contactReply(request, 415, "Message refused.", ["The form was sent in a format this page does not accept."]);
  }
  if (fields === null) {
    return contactReply(request, 400, "Message refused.", ["The form could not be read."]);
  }

  const result = checkFields(fields);
  if (result.robot) {
    // Say nothing about why, so robots learn nothing.
    return contactReply(request, 400, "Message refused.", []);
  }
  if (result.problems) {
    return contactReply(request, 400, "Message refused.", result.problems);
  }

  try {
    await sendEmail(env, result.clean);
  } catch (error) {
    // Log only what is safe: our own wording, or just the kind of error (never the key,
    // the address or the message). The visitor is told nothing more.
    console.error(
      "Contact email failed:",
      error instanceof SendError ? error.message : (error && error.name) || "unknown error"
    );
    return contactReply(request, 502, SOMETHING_WRONG, []);
  }

  return contactReply(request, 200, "Thank you!", ["Your message has been sent."]);
}

export default {
  async fetch(request, env) {
    const { pathname } = new URL(request.url);

    if (pathname === "/contact") {
      return handleContact(request, env);
    }

    if (request.method !== "GET" && request.method !== "HEAD") {
      return notFound();
    }

    const match = pathname.match(/^\/assets\/([^/]+)$/);
    if (!match || !SHARED_FILES.has(match[1])) {
      return notFound();
    }

    let upstream;
    try {
      upstream = await fetch(CLASS_ASSETS + match[1], { method: request.method });
    } catch (error) {
      return text(502, "Could not reach the class site");
    }

    if (!upstream.ok) {
      return notFound();
    }

    const headers = new Headers();
    headers.set(
      "content-type",
      upstream.headers.get("content-type") || "application/octet-stream"
    );
    headers.set("cache-control", "public, max-age=300");
    return new Response(request.method === "HEAD" ? null : upstream.body, {
      status: 200,
      headers,
    });
  },
};

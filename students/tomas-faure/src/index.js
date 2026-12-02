// Files my page asks for from the class site (../../assets/ becomes /assets/ here).
const CLASS_ASSETS = "https://rodolfocapdevilla-au.github.io/msai-portfolio/assets/";
const ALLOWED = ["style.css", "feedback.js"];

export default {
  async fetch(request, env) {
    const url = new URL(request.url);

    if (url.pathname === "/api/contact") {
      if (request.method !== "POST") {
        return new Response("Method not allowed", { status: 405, headers: { Allow: "POST" } });
      }
      return handleContact(request, env);
    }

    if (request.method === "GET" || request.method === "HEAD") {
      for (const name of ALLOWED) {
        if (url.pathname === "/assets/" + name) {
          return fetch(CLASS_ASSETS + name);
        }
      }
    }

    // Everything else is not available for now.
    return new Response("Not found", { status: 404 });
  },
};

const WRONG = "Something went wrong. Please try again";

async function handleContact(request, env) {
  // All three secrets must be set on the Worker.
  if (!env.TURNSTILE_SECRET || !env.RESEND_API_KEY || !env.CONTACT_TO) return text(WRONG, 503);

  let form;
  try {
    form = await request.formData();
  } catch {
    return text(WRONG, 400);
  }

  // 1. Check the Turnstile token with Cloudflare. Refuse if it fails.
  const token = String(form.get("cf-turnstile-response") || "");
  if (!token) return text(WRONG, 403);

  let verdict;
  try {
    const check = await fetch("https://challenges.cloudflare.com/turnstile/v0/siteverify", {
      method: "POST",
      body: new URLSearchParams({
        secret: env.TURNSTILE_SECRET,
        response: token,
        remoteip: request.headers.get("CF-Connecting-IP") || "",
      }),
    });
    verdict = await check.json();
  } catch {
    return text(WRONG, 502);
  }
  if (!verdict.success) return text(WRONG, 403);

  // 2. Refuse if the hidden box was filled in (only a robot does that).
  if (String(form.get("website") || "").trim() !== "") return text(WRONG, 400);

  // 3. Refuse if any of the three boxes is empty.
  const name = String(form.get("name") || "").trim();
  const email = String(form.get("email") || "").trim();
  const message = String(form.get("message") || "").trim();
  if (!name || !email || !message) return text(WRONG, 400);

  // 4. Refuse if a box is too long.
  if (name.length > 100 || email.length > 200 || message.length > 5000) return text(WRONG, 400);

  // 5. Send the email with Resend: plain text, only to env.CONTACT_TO,
  //    and Reply-To is the visitor's email.
  try {
    const sent = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        Authorization: "Bearer " + env.RESEND_API_KEY,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        from: "onboarding@resend.dev",
        to: [env.CONTACT_TO],
        reply_to: email,
        subject: "New message from " + name.replace(/[\r\n]+/g, " "),
        text: "From: " + name + " <" + email + ">\n\n" + message,
      }),
    });
    if (!sent.ok) return text(WRONG, 502);
  } catch {
    return text(WRONG, 502);
  }

  return text("OK", 200);
}

function text(body, status) {
  return new Response(body, { status, headers: { "Content-Type": "text/plain; charset=utf-8" } });
}

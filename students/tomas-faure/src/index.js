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

async function handleContact(request, env) {
  // The three secrets must be set on the Worker.
  if (!env.RESEND_API_KEY || !env.TURNSTILE_SECRET || !env.CONTACT_TO) {
    return text("The contact form is not set up yet.", 503);
  }

  const form = await request.formData();

  // Honeypot: a person never sees this box. If it is filled, it is a robot.
  // Answer as if it worked, so the robot does not learn it was caught.
  if (String(form.get("website") || "").trim() !== "") {
    return new Response(null, { status: 303, headers: { Location: "/?sent=1#contact" } });
  }
  const name = String(form.get("name") || "").trim();
  const email = String(form.get("email") || "").trim();
  const message = String(form.get("message") || "").trim();
  const token = String(form.get("cf-turnstile-response") || "");

  if (!name || !email || !message) return text("Please fill in name, email and message.", 400);
  if (name.length > 100 || email.length > 200 || message.length > 5000) {
    return text("One of the boxes is too long.", 400);
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return text("That email does not look right.", 400);
  if (!token) return text("Please complete the check and try again.", 400);

  // 1. Ask Turnstile if this is a person.
  const check = await fetch("https://challenges.cloudflare.com/turnstile/v0/siteverify", {
    method: "POST",
    body: new URLSearchParams({
      secret: env.TURNSTILE_SECRET,
      response: token,
      remoteip: request.headers.get("CF-Connecting-IP") || "",
    }),
  });
  const verdict = await check.json();
  if (!verdict.success) return text("The check failed. Please try again.", 400);

  // 2. Send the email with Resend.
  const sent = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: {
      Authorization: "Bearer " + env.RESEND_API_KEY,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      from: "Contact form <onboarding@resend.dev>",
      to: [env.CONTACT_TO],
      reply_to: email,
      subject: "New message from " + name.replace(/[\r\n]+/g, " "),
      text: "From: " + name + " <" + email + ">\n\n" + message,
    }),
  });
  if (!sent.ok) return text("Sorry, the message could not be sent. Please try again later.", 502);

  // 3. Go back to the page and show a thank-you note.
  return new Response(null, { status: 303, headers: { Location: "/?sent=1#contact" } });
}

function text(body, status) {
  return new Response(body, { status, headers: { "Content-Type": "text/plain; charset=utf-8" } });
}

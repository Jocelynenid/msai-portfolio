// Runs only when no file in my folder matches the request.
// - /assets/style.css and /assets/feedback.js come from the class site
//   (my page links ../../assets/..., which arrive here as /assets/...).
// - POST /api/contact sends my contact form to me by email with Resend.
// - Everything else is 404.

const CLASS_ASSETS = "https://rodolfocapdevilla-au.github.io/msai-portfolio/assets/";
const SHARED_FILES = new Set(["style.css", "feedback.js"]);

const LIMITS = { name: 100, email: 200, message: 3000 };
const EMAIL_RE = /^[^\s@<>,;"]+@[^\s@<>,;"]+\.[^\s@<>,;"]+$/;

export default {
  async fetch(request, env) {
    const url = new URL(request.url);

    if (url.pathname === "/api/contact" && request.method === "POST") {
      return handleContact(request, env, url);
    }

    const match = url.pathname.match(/^\/assets\/([^/]+)$/);
    const isRead = request.method === "GET" || request.method === "HEAD";
    if (match && SHARED_FILES.has(match[1]) && isRead) {
      const upstream = await fetch(CLASS_ASSETS + match[1], { method: request.method });
      return new Response(upstream.body, { status: upstream.status, headers: upstream.headers });
    }

    return new Response("Not found", {
      status: 404,
      headers: { "content-type": "text/plain; charset=utf-8" },
    });
  },
};

async function handleContact(request, env, url) {
  const wantsJson = (request.headers.get("accept") || "").includes("application/json");
  const reply = (ok) =>
    wantsJson
      ? new Response(JSON.stringify({ ok }), {
          status: ok ? 200 : 400,
          headers: { "content-type": "application/json; charset=utf-8", "cache-control": "no-store" },
        })
      : // Without JavaScript, the visitor goes back to my page, to the right message.
        Response.redirect(new URL(ok ? "/#contact-thanks" : "/#contact-error", url).toString(), 303);

  try {
    // Only accept posts that come from my own page.
    const origin = request.headers.get("origin");
    if (origin && origin !== url.origin) return reply(false);

    const form = await request.formData();
    const field = (k) => String(form.get(k) || "").trim();
    const name = field("name");
    const email = field("email");
    const message = field("message");

    // Hidden "website" box: people never see it, spam robots fill it in. Pretend it worked.
    if (field("website")) return reply(true);

    if (!name || !email || !message) return reply(false);
    if (name.length > LIMITS.name || email.length > LIMITS.email || message.length > LIMITS.message) return reply(false);
    if (!EMAIL_RE.test(email)) return reply(false);
    if (!env.RESEND_API_KEY || !env.CONTACT_TO) return reply(false);

    const oneLine = (s) => s.replace(/[\r\n]+/g, " ");
    const res = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        authorization: `Bearer ${env.RESEND_API_KEY}`,
        "content-type": "application/json",
      },
      body: JSON.stringify({
        from: "onboarding@resend.dev",
        to: [env.CONTACT_TO], // always my own address, never one typed into the form
        reply_to: email,
        subject: `New message from my page: ${oneLine(name)}`,
        text: `Name: ${oneLine(name)}\nEmail: ${email}\n\nMessage:\n${message}\n`,
      }),
    });
    return reply(res.ok);
  } catch {
    return reply(false);
  }
}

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
  if (!env.TURNSTILE_SECRET) return text("The contact form is not set up yet.", 503);

  let form;
  try {
    form = await request.formData();
  } catch {
    return text("That form could not be read.", 400);
  }

  // 1. Check the Turnstile token with Cloudflare. Refuse if it fails.
  const token = String(form.get("cf-turnstile-response") || "");
  if (!token) return text("Please complete the check and try again.", 403);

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
    return text("The check could not be completed. Please try again.", 502);
  }
  if (!verdict.success) return text("The check failed. Please try again.", 403);

  // 2. Refuse if the hidden box was filled in (only a robot does that).
  if (String(form.get("website") || "").trim() !== "") {
    return text("Message refused.", 400);
  }

  // 3. Refuse if any of the three boxes is empty.
  const name = String(form.get("name") || "").trim();
  const email = String(form.get("email") || "").trim();
  const message = String(form.get("message") || "").trim();
  if (!name || !email || !message) {
    return text("Please fill in name, email and message.", 400);
  }

  // 4. Refuse if a box is too long.
  if (name.length > 100) return text("The name is too long (100 characters at most).", 400);
  if (email.length > 200) return text("The email is too long (200 characters at most).", 400);
  if (message.length > 5000) return text("The message is too long (5,000 characters at most).", 400);

  // All checks passed. No email is sent yet.
  return text("OK: all checks passed. (No email is sent yet.)", 200);
}

function text(body, status) {
  return new Response(body, { status, headers: { "Content-Type": "text/plain; charset=utf-8" } });
}

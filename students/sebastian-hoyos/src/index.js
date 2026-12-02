// This code runs only when a request does not match a file in my folder.
// My page loads ../../assets/style.css and ../../assets/feedback.js.
// On my workers.dev address the browser asks for /assets/style.css and
// /assets/feedback.js, so I fetch those two from the class site.

const CLASS_ASSETS = "https://rodolfocapdevilla-au.github.io/msai-portfolio/assets/";
const SHARED_FILES = ["style.css", "feedback.js"];

const TURNSTILE_VERIFY_URL = "https://challenges.cloudflare.com/turnstile/v0/siteverify";
const RESEND_URL = "https://api.resend.com/emails";
const FROM_ADDRESS = "onboarding@resend.dev";
const SOMETHING_WRONG = "Something went wrong. Please try again";
const MAX_NAME = 100;
const MAX_EMAIL = 200;
const MAX_MESSAGE = 5000;

export default {
  async fetch(request, env) {
    const url = new URL(request.url);

    if (url.pathname === "/api/contact") {
      try {
        return await handleContact(request, env);
      } catch {
        // Anything unexpected: the visitor only sees the short message.
        return reply(SOMETHING_WRONG, 500);
      }
    }

    const file = url.pathname.replace(/^\/assets\//, "");
    if (url.pathname.startsWith("/assets/") && SHARED_FILES.includes(file)) {
      const response = await fetch(CLASS_ASSETS + file);
      return new Response(response.body, response);
    }

    return new Response("Not found", { status: 404 });
  },
};

// The contact form. Checks run in this order, and the first one that fails refuses:
// 1. Turnstile token, 2. honeypot, 3. empty boxes, 4. lengths.
// Only after all four pass is the email sent with Resend.
async function handleContact(request, env) {
  if (request.method !== "POST") {
    return reply("Please use the contact form.", 405, { Allow: "POST" });
  }

  let form;
  try {
    form = await request.formData();
  } catch {
    return reply("The form could not be read.", 400);
  }

  // 1. Turnstile: ask Cloudflare whether this was a real person.
  const token = text(form.get("cf-turnstile-response"));
  const human = await turnstileOk(token, request, env);
  if (!human) {
    return reply("We could not confirm you are a person. Please try again.", 403);
  }

  // 2. Honeypot: a real person never fills in the hidden "website" box.
  if (text(form.get("website")) !== "") {
    return reply("Your message was refused.", 400);
  }

  // 3. All three boxes must be filled in.
  const name = text(form.get("name"));
  const email = text(form.get("email"));
  const message = text(form.get("message"));
  if (name === "" || email === "" || message === "") {
    return reply("Please fill in your name, email and message.", 400);
  }

  // 4. Lengths.
  if (name.length > MAX_NAME) {
    return reply(`Your name must be ${MAX_NAME} characters or fewer.`, 400);
  }
  if (email.length > MAX_EMAIL) {
    return reply(`Your email must be ${MAX_EMAIL} characters or fewer.`, 400);
  }
  if (message.length > MAX_MESSAGE) {
    return reply(`Your message must be ${MAX_MESSAGE} characters or fewer.`, 400);
  }

  // All checks passed: send the email.
  const sent = await sendEmail(env, { name, email, message });
  if (!sent) {
    return reply(SOMETHING_WRONG, 502);
  }
  return reply("Thank you. Your message was sent.", 200);
}

// Sends one plain-text email with Resend.
// It always goes to env.CONTACT_TO, never to an address typed into the form.
// The visitor's email is only used as Reply-To, so "Reply" in my inbox answers them.
async function sendEmail(env, { name, email, message }) {
  if (!env.RESEND_API_KEY || !env.CONTACT_TO) return false;

  const oneLineName = name.replace(/\s+/g, " ");
  try {
    const res = await fetch(RESEND_URL, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${env.RESEND_API_KEY}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        from: FROM_ADDRESS,
        to: [env.CONTACT_TO],
        reply_to: email,
        subject: `New message from ${oneLineName} (my page)`,
        text: `Name: ${name}\nEmail: ${email}\n\nMessage:\n${message}\n`,
      }),
    });
    return res.ok;
  } catch {
    return false;
  }
}

async function turnstileOk(token, request, env) {
  // No secret or no token means we cannot confirm a person, so refuse.
  // Logs say only WHICH one is missing, never a value.
  if (!env.TURNSTILE_SECRET) {
    console.log("turnstile refused: missing secret");
    return false;
  }
  if (token === "") {
    console.log("turnstile refused: missing token");
    return false;
  }

  const body = new FormData();
  body.append("secret", env.TURNSTILE_SECRET);
  body.append("response", token);
  const ip = request.headers.get("CF-Connecting-IP");
  if (ip) body.append("remoteip", ip);

  try {
    const res = await fetch(TURNSTILE_VERIFY_URL, { method: "POST", body });
    const data = await res.json();
    if (data.success !== true) {
      // Only Cloudflare's error-codes list. Never the secret or the token.
      console.log("turnstile refused: error-codes " + JSON.stringify(data["error-codes"] || []));
    }
    return data.success === true;
  } catch {
    console.log("turnstile refused: could not reach Cloudflare");
    return false;
  }
}

function text(value) {
  return typeof value === "string" ? value.trim() : "";
}

function reply(message, status, headers = {}) {
  return new Response(message, {
    status,
    headers: { "Content-Type": "text/plain; charset=utf-8", ...headers },
  });
}

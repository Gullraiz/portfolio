import { EmailMessage } from "cloudflare:email";

function sanitizeHeader(str) {
  return String(str || "").replace(/[\r\n]+/g, " ").trim();
}

function buildMimeMessage({ from, to, replyTo, subject, text }) {
  const date = new Date().toUTCString();
  const msgId = `<${Date.now()}.${Math.random().toString(36).slice(2)}@gullraiz.com>`;
  return [
    `From: ${from}`,
    `To: ${to}`,
    `Reply-To: ${replyTo}`,
    `Subject: ${subject}`,
    `Date: ${date}`,
    `Message-ID: ${msgId}`,
    `MIME-Version: 1.0`,
    `Content-Type: text/plain; charset="UTF-8"`,
    `Content-Transfer-Encoding: 8bit`,
    ``,
    text
  ].join("\r\n");
}

export async function onRequestPost(context) {
  const { request, env } = context;
  const headers = {
    "Content-Type": "application/json",
    "Cache-Control": "no-store"
  };

  try {
    const data = await request.json();
    const name = sanitizeHeader(data.name);
    const email = sanitizeHeader(data.email);
    const company = sanitizeHeader(data.company);
    const message = String(data.message || "").trim();

    if (!name || !email || !company) {
      return new Response(
        JSON.stringify({ ok: false, error: "Name, Work Email, and Company are required." }),
        { status: 400, headers }
      );
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      return new Response(
        JSON.stringify({ ok: false, error: "Please enter a valid email address." }),
        { status: 400, headers }
      );
    }

    const fromAddr = "contact@gullraiz.com";
    const toAddr = "gullraiz1001@gmail.com";
    const subject = `[gullraiz.com Inquiry] ${name} - ${company}`;
    const bodyText = [
      `New Portfolio Inquiry from gullraiz.com`,
      `========================================`,
      `Name:    ${name}`,
      `Email:   ${email}`,
      `Company: ${company}`,
      ``,
      `Project Details:`,
      message || "(No additional message provided)",
      ``,
      `----------------------------------------`,
      `Reply directly to this email to reach ${name} (${email}).`
    ].join("\n");

    if (env.EMAIL && typeof env.EMAIL.send === "function") {
      const rawMime = buildMimeMessage({
        from: `Gullraiz.com Portfolio <${fromAddr}>`,
        to: toAddr,
        replyTo: `${name} <${email}>`,
        subject,
        text: bodyText
      });
      const msg = new EmailMessage(fromAddr, toAddr, rawMime);
      await env.EMAIL.send(msg);
      return new Response(JSON.stringify({ ok: true, via: "cloudflare-email" }), { status: 200, headers });
    }

    return new Response(
      JSON.stringify({ ok: false, error: "Email binding not configured on server." }),
      { status: 500, headers }
    );
  } catch (err) {
    return new Response(
      JSON.stringify({ ok: false, error: err?.message || "Failed to send inquiry." }),
      { status: 500, headers }
    );
  }
}

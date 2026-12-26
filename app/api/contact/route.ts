import { NextResponse } from "next/server";

export const runtime = "nodejs";

const esc = (s: string) => s.replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]!);

/** Contact form -> email to Ronen through Resend (RESEND_API_KEY, CONTACT_TO in the environment). */
export async function POST(req: Request) {
  const key = process.env.RESEND_API_KEY;
  const to = process.env.CONTACT_TO;
  if (!key || !to) return NextResponse.json({ error: "not-configured" }, { status: 500 });

  let body: Record<string, unknown>;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "bad-request" }, { status: 400 });
  }

  // Honeypot: real visitors never fill this hidden field, bots do.
  if (typeof body.company === "string" && body.company) return NextResponse.json({ ok: true });

  const clean = (v: unknown, max: number) => (typeof v === "string" ? v.trim().slice(0, max) : "");
  const name = clean(body.name, 120);
  const email = clean(body.email, 200);
  const topic = clean(body.topic, 40);
  const message = clean(body.message, 4000);

  if (!message || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return NextResponse.json({ error: "invalid" }, { status: 400 });
  }

  const res = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
    body: JSON.stringify({
      from: process.env.CONTACT_FROM || "Portfolio <onboarding@resend.dev>",
      to: [to],
      reply_to: email,
      subject: `Portfolio: ${topic || "message"} from ${name || email}`.replace(/[\r\n]+/g, " "),
      html: `<p><b>${esc(name || "(no name)")}</b> &lt;${esc(email)}&gt; · ${esc(topic)}</p><p style="white-space:pre-wrap">${esc(message)}</p>`,
      text: `${name} <${email}> · ${topic}\n\n${message}`,
    }),
  });

  if (!res.ok) return NextResponse.json({ error: "send-failed" }, { status: 502 });
  return NextResponse.json({ ok: true });
}

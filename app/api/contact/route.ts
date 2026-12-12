import { NextResponse } from "next/server";

/**
 * Receives the "Build with Orova" form and forwards it as JSON to CONTACT_WEBHOOK_URL
 * (a Slack/Discord webhook, Zapier, Formspree, your CRM...). Without that variable the
 * form reports a failure instead of silently dropping messages.
 */
export async function POST(req: Request) {
  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }
  const { name, email, message } = (body ?? {}) as Record<string, unknown>;
  const ok = [name, email, message].every((v) => typeof v === "string" && v.trim() && v.length <= 5000);
  if (!ok || !/^\S+@\S+\.\S+$/.test(email as string)) {
    return NextResponse.json({ error: "Name, email and message are required" }, { status: 400 });
  }

  const hook = process.env.CONTACT_WEBHOOK_URL;
  if (!hook) {
    return NextResponse.json({ error: "Contact form is not configured" }, { status: 503 });
  }

  const res = await fetch(hook, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      name,
      email,
      message,
      text: `New Orova developer enquiry from ${name} <${email}>:\n${message}`,
    }),
  });
  if (!res.ok) return NextResponse.json({ error: "Could not deliver message" }, { status: 502 });
  return NextResponse.json({ ok: true });
}

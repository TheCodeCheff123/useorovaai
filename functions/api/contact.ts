/**
 * Cloudflare Pages Function for POST /api/contact.
 *
 * Receives the "Build with Orova" form and forwards it as JSON to CONTACT_WEBHOOK_URL
 * (a Slack/Discord webhook, Zapier, Formspree, your CRM...). Without that secret the
 * form reports a failure instead of silently dropping messages.
 *
 * Set the secret in Cloudflare: your Pages project → Settings → Variables and Secrets.
 */

type Env = { CONTACT_WEBHOOK_URL?: string };
type Context = { request: Request; env: Env };

const json = (data: unknown, status = 200) =>
  new Response(JSON.stringify(data), { status, headers: { "Content-Type": "application/json" } });

export async function onRequestPost({ request, env }: Context): Promise<Response> {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return json({ error: "Invalid JSON" }, 400);
  }
  const { name, email, message } = (body ?? {}) as Record<string, unknown>;
  const ok = [name, email, message].every((v) => typeof v === "string" && v.trim() && v.length <= 5000);
  if (!ok || !/^\S+@\S+\.\S+$/.test(email as string)) {
    return json({ error: "Name, email and message are required" }, 400);
  }

  const hook = env.CONTACT_WEBHOOK_URL;
  if (!hook) return json({ error: "Contact form is not configured" }, 503);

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
  if (!res.ok) return json({ error: "Could not deliver message" }, 502);
  return json({ ok: true });
}

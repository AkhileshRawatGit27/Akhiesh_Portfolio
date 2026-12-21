import { profile } from "@/lib/profile";
const clients = new Map<string, { start: number; count: number }>();
function error(message: string, status: number) {
  return Response.json({ error: message }, { status });
}
export async function POST(req: Request) {
  const origin = req.headers.get("origin");
  if (
    origin &&
    (!URL.canParse(origin) || new URL(origin).host !== req.headers.get("host"))
  )
    return error("Invalid origin.", 403);
  if (!req.headers.get("content-type")?.startsWith("application/json"))
    return error("JSON required.", 415);
  if (Number(req.headers.get("content-length")) > 24000)
    return error("Message too large.", 413);
  const body = await req.json().catch(() => null);
  if (
    !body ||
    body.website ||
    !Object.entries({
      name: 80,
      email: 254,
      subject: 140,
      message: 4000,
    }).every(
      ([k, n]) =>
        typeof body[k] === "string" && body[k].trim() && body[k].length <= n,
    ) ||
    !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(body.email) ||
    /[\r\n]/.test(body.name + body.subject + body.email)
  )
    return error("Check your name, email, subject and message.", 400);
  const { RESEND_API_KEY, CONTACT_FROM } = process.env;
  if (!RESEND_API_KEY || !CONTACT_FROM)
    return Response.json({ fallback: true });
  const now = Date.now(),
    ip =
      req.headers.get("x-real-ip") ||
      req.headers.get("x-forwarded-for")?.split(",")[0] ||
      "local";
  for (const [key, v] of clients)
    if (now - v.start > 60000) clients.delete(key);
  const bucket = clients.get(ip) ?? { start: now, count: 0 };
  if (++bucket.count > 3 || clients.size > 10000)
    return error("Too many messages. Wait a minute and try again.", 429);
  clients.set(ip, bucket);
  try {
    const response = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        Authorization: "Bearer " + RESEND_API_KEY,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        from: CONTACT_FROM,
        to: [profile.email],
        reply_to: body.email,
        subject: body.subject,
        text: body.name + " <" + body.email + ">\n\n" + body.message,
      }),
      signal: AbortSignal.timeout(10000),
    });
    if (response.ok && (await response.json()).id)
      return Response.json({ accepted: true });
  } catch {}
  return error(
    "Delivery could not be confirmed. Please use your email app.",
    502,
  );
}

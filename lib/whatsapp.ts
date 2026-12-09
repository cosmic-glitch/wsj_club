/**
 * The club's WhatsApp group invite URL, read from the server-only env var
 * `WHATSAPP_INVITE_URL`. Never exposed in client bundles or static HTML;
 * logged-in members reach it via `/api/whatsapp`.
 */
export function getWhatsAppInviteUrl(): string | null {
  const raw = (process.env.WHATSAPP_INVITE_URL ?? "").trim();
  if (!raw) return null;
  try {
    const parsed = new URL(raw);
    if (parsed.protocol !== "https:") return null;
    const host = parsed.hostname.toLowerCase();
    if (host !== "whatsapp.com" && !host.endsWith(".whatsapp.com")) return null;
    return parsed.toString();
  } catch {
    return null;
  }
}

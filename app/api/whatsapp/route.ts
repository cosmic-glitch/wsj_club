import { currentUser } from "@/lib/auth";
import { getWhatsAppInviteUrl } from "@/lib/whatsapp";

/**
 * Login-gated redirect to the club's WhatsApp group invite link.
 *
 * Keeps `WHATSAPP_INVITE_URL` off the public site while letting any active
 * member (student, parent, or owner) join with one click.
 */
export async function GET() {
  const user = await currentUser();
  if (!user) {
    return new Response(null, {
      status: 302,
      headers: {
        Location: "/",
        "Cache-Control": "no-store",
      },
    });
  }

  const inviteUrl = getWhatsAppInviteUrl();
  if (!inviteUrl) {
    return new Response("WhatsApp group invite is not configured.", {
      status: 404,
      headers: { "Cache-Control": "no-store" },
    });
  }

  return new Response(null, {
    status: 302,
    headers: {
      Location: inviteUrl,
      "Cache-Control": "no-store",
    },
  });
}

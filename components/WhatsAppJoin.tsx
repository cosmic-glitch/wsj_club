"use client";

import { useAuth } from "./AuthProvider";

/**
 * Permanent WhatsApp notification prompt beside (or, on a narrow screen,
 * under) the home page's intro line — a flex item in HomeBlurb's wrapping row, shown to every logged-in member (student or parent)
 * when `WHATSAPP_INVITE_URL` is configured.
 */
export function WhatsAppBanner() {
  const { user, hasWhatsApp, ready } = useAuth();
  if (!ready || !user || !hasWhatsApp) return null;

  return (
    <p className="text-stone-600">
      Get notified on new articles.{" "}
      <a
        href="/api/whatsapp"
        target="_blank"
        rel="noopener noreferrer"
        className="whitespace-nowrap bg-[linear-gradient(transparent_55%,#ffe600_55%)] px-0.5 font-mono text-[10.5px] font-bold uppercase tracking-[.08em] text-[#0a0a0a] no-underline transition hover:bg-[#ffe600]"
      >
        Join WhatsApp →
      </a>
    </p>
  );
}

/**
 * Auth-aware tail for the "Daily announcements" card on /guide.
 */
export function WhatsAppGuideNote() {
  const { user, hasWhatsApp, ready } = useAuth();
  if (!ready || !hasWhatsApp) return null;
  if (user) {
    return (
      <>
        {" "}
        <a
          href="/api/whatsapp"
          target="_blank"
          rel="noopener noreferrer"
          className="whitespace-nowrap font-mono text-[11px] font-bold uppercase tracking-[.08em] text-[#0a0a0a] underline decoration-2 underline-offset-4 hover:bg-[#ffe600]"
        >
          Join WhatsApp group →
        </a>
      </>
    );
  }
  return <> Join or log in (top right) for the invite link.</>;
}

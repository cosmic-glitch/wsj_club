"use client";

import { useSyncExternalStore } from "react";
import { useAuth } from "./AuthProvider";

const DISMISS_PREFIX = "rc-whatsapp-dismissed:";
const listeners = new Set<() => void>();
const dismissedMemory = new Set<string>();

function dismissKey(user: string): string {
  return `${DISMISS_PREFIX}${user}`;
}

function subscribe(cb: () => void) {
  listeners.add(cb);
  const onStorage = (e: StorageEvent) => {
    if (!e.key || e.key.startsWith(DISMISS_PREFIX)) cb();
  };
  window.addEventListener("storage", onStorage);
  return () => {
    listeners.delete(cb);
    window.removeEventListener("storage", onStorage);
  };
}

function isDismissedFor(user: string | null): boolean {
  if (!user) return true;
  if (dismissedMemory.has(user)) return true;
  try {
    return localStorage.getItem(dismissKey(user)) === "1";
  } catch {
    return false;
  }
}

function getDismissedServerSnapshot(): boolean {
  return true;
}

function setDismissedFor(user: string) {
  dismissedMemory.add(user);
  try {
    localStorage.setItem(dismissKey(user), "1");
  } catch {
    // Private mode etc. — dismissedMemory still hides it for this visit.
  }
  for (const cb of listeners) cb();
}

/**
 * Dismissible inline prompt flowing inside the home page's unboxed intro blurb
 * (HomeBlurb), shown to every logged-in member (student or parent) when
 * `WHATSAPP_INVITE_URL` is configured. Dismissal is scoped per username so
 * family members sharing a browser each see it until they dismiss it themselves.
 */
export function WhatsAppBanner() {
  const { user, hasWhatsApp, ready } = useAuth();
  const dismissed = useSyncExternalStore(
    subscribe,
    () => isDismissedFor(user),
    getDismissedServerSnapshot,
  );

  if (!ready || !user || !hasWhatsApp || dismissed) return null;

  return (
    <>
      <span aria-hidden="true" className="mx-1.5 text-stone-300">
        ·
      </span>
      <span className="text-stone-600">
        Want a ping when new articles publish?
      </span>{" "}
      <a
        href="/api/whatsapp"
        target="_blank"
        rel="noopener noreferrer"
        className="whitespace-nowrap bg-[linear-gradient(transparent_55%,#ffe600_55%)] px-0.5 font-mono text-[10.5px] font-bold uppercase tracking-[.08em] text-[#0a0a0a] no-underline transition hover:bg-[#ffe600]"
      >
        Join WhatsApp →
      </a>
      <button
        type="button"
        onClick={() => setDismissedFor(user)}
        aria-label="Dismiss WhatsApp invite"
        className="ml-0.5 cursor-pointer px-1 font-mono text-[11px] font-bold text-stone-400 transition hover:text-[#0a0a0a]"
      >
        ✕
      </button>
    </>
  );
}

/**
 * Permanent inline link for logged-in members (used inside the home page's
 * expanded deck so anyone who dismissed the banner can still find it).
 */
export function WhatsAppInlineLink({ className = "" }: { className?: string }) {
  const { user, hasWhatsApp } = useAuth();
  if (!user || !hasWhatsApp) return null;
  return (
    <a
      href="/api/whatsapp"
      target="_blank"
      rel="noopener noreferrer"
      className={`whitespace-nowrap font-mono text-[11.5px] font-bold uppercase tracking-[.08em] underline decoration-2 underline-offset-4 hover:bg-[#ffe600] ${className}`}
    >
      WhatsApp group →
    </a>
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

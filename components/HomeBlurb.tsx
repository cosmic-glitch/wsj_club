"use client";

import { useState } from "react";
import Link from "next/link";
import { WhatsAppBanner } from "./WhatsAppJoin";

/**
 * Unboxed editorial intro blurb directly beneath the home page masthead:
 * one direct reading line with an inline "More ▾" toggle, then the
 * non-dismissible WhatsApp notification line for logged-in members. The two
 * sit in one wrapping flex row: each keeps its natural width, so they share a
 * line wherever both fit and the WhatsApp line drops below only where they
 * don't (an item wider than the screen shrinks and wraps its own text).
 */
export default function HomeBlurb() {
  const [open, setOpen] = useState(false);

  return (
    <div className="mt-2 animate-brutal-stamp-delayed font-sans text-[13px] leading-snug text-stone-600 motion-reduce:animate-none min-[681px]:mt-2.5 min-[681px]:text-[13.5px]">
      <div className="flex flex-wrap items-baseline gap-x-4 gap-y-0.5">
        <p>
          <span>One good article a day, at your level.</span>{" "}
          <button
            type="button"
            aria-expanded={open}
            onClick={() => setOpen((v) => !v)}
            className="cursor-pointer whitespace-nowrap font-mono text-[10.5px] font-bold uppercase tracking-[.08em] text-stone-500 underline decoration-stone-300 underline-offset-4 transition hover:bg-[#ffe600] hover:text-[#0a0a0a]"
          >
            {open ? "Less ▴" : "More ▾"}
          </button>
        </p>

        <WhatsAppBanner />
      </div>

      {open && (
        <p className="mt-2 border-l-[3px] border-[#0a0a0a] pl-3 text-[13.5px] leading-relaxed text-stone-700">
          One hand-picked article a day for high schoolers, middle schoolers,
          and elementary schoolers. Earn bronze 🥉 for reading the article,
          silver 🥈 for finishing the handout, and gold 🥇 for explaining it to
          the AI tutor.{" "}
          <Link
            href="/guide"
            className="ml-1 whitespace-nowrap font-mono text-[11px] font-bold uppercase tracking-[.08em] text-[#0a0a0a] underline decoration-2 underline-offset-4 hover:bg-[#ffe600]"
          >
            How it works →
          </Link>
        </p>
      )}
    </div>
  );
}

"use client";

import { useMedals } from "./Medals";
import { MEDAL_ICON, MEDAL_LABEL, MEDALS } from "@/lib/medals";

/**
 * The viewer's personal medal stamp in the home page masthead (replaces the
 * old 14-day streak ribbon). Shows total medals across all three levels plus
 * the per-rung breakdown (highest rung first, omitting zeros). Renders nothing
 * for logged-out visitors; holds its box while a fresh login's medals load so
 * the header doesn't jump.
 */
export default function MedalStamp() {
  const { loggedIn, state, failed } = useMedals();
  if (!loggedIn || (!state && failed)) return null;

  const counts = state?.streak.counts;
  const total = state?.streak.total ?? 0;
  const rungs = counts
    ? [...MEDALS].reverse().filter((m) => counts[m] > 0)
    : [];

  const breakdown =
    counts && rungs.length > 0 ? (
      <span className="inline-flex flex-wrap items-center justify-end gap-x-2 gap-y-0.5 text-[10.5px] font-bold tracking-[.06em] text-stone-600">
        {rungs.map((m, i) => (
          <span
            key={m}
            title={`${counts[m]} ${m} — ${MEDAL_LABEL[m]}`}
            className="inline-flex items-center gap-1 whitespace-nowrap"
          >
            {i > 0 && (
              <span aria-hidden="true" className="mr-1 text-stone-300">
                ·
              </span>
            )}
            <span aria-hidden="true" className="text-[11px] leading-none">
              {MEDAL_ICON[m]}
            </span>
            <span className="text-[#0a0a0a]">{counts[m]}</span>
            <span className="sr-only"> {m}</span>
          </span>
        ))}
      </span>
    ) : null;

  // Placeholder before /api/medals answers on a brand-new login (returning
  // visitors paint from MedalsProvider's localStorage cache on the very first
  // frame). Mirrors the loaded stamp's typography so mobile/desktop heights match.
  if (!state) {
    return (
      <div
        aria-hidden="true"
        className="mb-2.5 inline-flex shrink-0 items-center gap-x-2.5 border-2 border-stone-200 bg-stone-50 px-2.5 py-1 font-mono text-transparent min-[681px]:mb-3 min-[681px]:flex min-[681px]:flex-col min-[681px]:items-end min-[681px]:gap-1.5 min-[681px]:border-[3px] min-[681px]:px-3.5 min-[681px]:py-2"
      >
        <div className="flex items-baseline gap-1.5 whitespace-nowrap leading-none">
          <span className="text-[13px] font-bold min-[681px]:text-[20px]">00</span>
          <span className="text-[10.5px] font-bold uppercase tracking-[.12em] min-[681px]:text-[11px] min-[681px]:tracking-[.14em]">
            medals
          </span>
        </div>
        <span className="hidden text-[10.5px] font-bold leading-none min-[681px]:inline">
          00
        </span>
      </div>
    );
  }

  return (
    <div className="mb-2.5 inline-flex shrink-0 flex-wrap items-center gap-x-2.5 gap-y-1 border-2 border-[#0a0a0a] bg-stone-50 px-2.5 py-1 font-mono min-[681px]:mb-3 min-[681px]:flex min-[681px]:flex-col min-[681px]:items-end min-[681px]:gap-1.5 min-[681px]:border-[3px] min-[681px]:px-3.5 min-[681px]:py-2 min-[681px]:text-right">
      <div className="flex items-baseline gap-1.5 whitespace-nowrap leading-none">
        <span className="text-[13px] font-bold tracking-[.03em] text-[#0a0a0a] min-[681px]:text-[20px]">
          {total}
        </span>
        <span className="text-[10.5px] font-bold uppercase tracking-[.12em] text-stone-600 min-[681px]:text-[11px] min-[681px]:tracking-[.14em]">
          {total === 1 ? "medal" : "medals"}
        </span>
      </div>
      {breakdown && (
        <>
          <span
            aria-hidden="true"
            className="text-stone-300 min-[681px]:hidden"
          >
            |
          </span>
          {breakdown}
        </>
      )}
    </div>
  );
}

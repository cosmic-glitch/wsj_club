"use client";

import { useMedals } from "./Medals";
import { MEDAL_ICON, MEDAL_LABEL, MEDALS } from "@/lib/medals";

/**
 * The viewer's personal medal tally in the home page masthead — unboxed so it
 * blends into the header row on both phones and desktop. Shows total medals
 * across all three levels plus the per-rung breakdown (highest rung first,
 * omitting zeros). Renders nothing for logged-out visitors.
 */
export default function MedalStamp() {
  const { loggedIn, state, failed } = useMedals();
  if (!loggedIn || (!state && failed)) return null;

  const counts = state?.streak.counts;
  const total = state?.streak.total ?? 0;
  const rungs = counts
    ? [...MEDALS].reverse().filter((m) => counts[m] > 0)
    : [];
  const multipleRungs = rungs.length > 1;
  const label = total === 1 ? "medal" : "medals";

  const breakdown =
    counts && rungs.length > 0 ? (
      <span className="inline-flex flex-wrap items-center justify-end gap-x-1.5 gap-y-0.5 text-[10px] font-bold tracking-[.05em] text-stone-600 min-[681px]:gap-x-2 min-[681px]:text-[11px]">
        {rungs.map((m, i) => (
          <span
            key={m}
            title={`${counts[m]} ${m} — ${MEDAL_LABEL[m]}`}
            className="inline-flex items-center gap-0.5 whitespace-nowrap min-[681px]:gap-1"
          >
            {i > 0 && (
              <span aria-hidden="true" className="mr-0.5 text-stone-300 min-[681px]:mr-1">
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

  // Invisible placeholder before /api/medals answers on a brand-new login
  // (returning visitors paint from MedalsProvider's localStorage cache on the
  // first frame). Because the stamp sits inline beside READING CLUB, the header
  // height never shifts.
  if (!state) {
    return (
      <div
        aria-hidden="true"
        className="mb-1.5 shrink-0 font-mono text-right leading-tight text-transparent min-[681px]:mb-2.5"
      >
        <div className="text-[12px] font-bold min-[681px]:text-[22px]">00</div>
        <div className="mt-0.5 text-[9px] font-bold uppercase tracking-[.12em] min-[681px]:mt-1 min-[681px]:text-[11px]">
          medals
        </div>
      </div>
    );
  }

  return (
    <div className="mb-1.5 shrink-0 font-mono text-right leading-tight min-[681px]:mb-2.5">
      {/* Mobile (< 681px): when the member has only one medal type (e.g. 31 gold),
          lead with "🥇 31" over "MEDALS" instead of repeating 31 twice; when
          they hold multiple types, show "20 MEDALS" over the breakdown. */}
      <div className="min-[681px]:hidden">
        {multipleRungs || !breakdown ? (
          <>
            <div className="flex items-baseline justify-end gap-1 whitespace-nowrap leading-none">
              <span className="text-[13px] font-bold text-[#0a0a0a]">{total}</span>
              <span className="text-[9.5px] font-bold uppercase tracking-[.1em] text-stone-500">
                {label}
              </span>
            </div>
            {breakdown && <div className="mt-0.5">{breakdown}</div>}
          </>
        ) : (
          <>
            <div className="text-[13px] font-bold leading-none">{breakdown}</div>
            <div className="mt-0.5 text-[9px] font-bold uppercase tracking-[.12em] text-stone-500">
              {label}
            </div>
          </>
        )}
      </div>

      {/* Desktop (>= 681px): bold total + uppercase label over per-rung breakdown. */}
      <div className="hidden min-[681px]:block">
        <div className="flex items-baseline justify-end gap-1.5 whitespace-nowrap leading-none">
          <span className="text-[22px] font-bold tracking-[.02em] text-[#0a0a0a]">
            {total}
          </span>
          <span className="text-[11px] font-bold uppercase tracking-[.14em] text-stone-500">
            {label}
          </span>
        </div>
        {breakdown && <div className="mt-1">{breakdown}</div>}
      </div>
    </div>
  );
}

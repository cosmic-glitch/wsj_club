"use client";

import { useState } from "react";
import {
  ANON,
  type Analytics,
  type PersonActivity,
  type ReadingActivity,
  type StudentDay,
  type StudentRow,
  type TrackReadings,
} from "@/lib/analytics";
import type { AccessPlace } from "@/lib/access";
import { TRACK_LABEL } from "@/lib/track";

/**
 * The Activity page's body (app/(site)/admin/analytics): the by-student table,
 * combined across both tracks, then one by-reading funnel table per track
 * (High School, then Middle School, then Elementary) — each row expands in place to its detail (that
 * student's per-reading timeline / who did which step and when). All numbers
 * arrive
 * pre-aggregated from lib/analytics.ts; this component only lays them out.
 * Client only for the expand/collapse and column-sort state — nothing is
 * fetched here.
 *
 * Logged-out visitors arrive as one pseudo-person (`ANON`, owner's view
 * only) and are laid out like any row, labelled "Logged out". `parentNames`
 * (owner only) adds the Parent column to the student table, since the
 * owner's view collapses every classroom into one list. `places` (owner only,
 * from rc_access) adds the Last location column and a "Seen from" line in
 * the expanded row.
 */

const th =
  "border-b-[3px] border-[#0a0a0a] px-3 py-2 text-left font-mono text-[11px] font-bold uppercase tracking-[.1em] text-[#0a0a0a] whitespace-nowrap";
const td = "border-b border-stone-300 px-3 py-2 align-top text-sm";
const muted = "text-stone-400";
const chip =
  "font-mono text-[11px] font-bold uppercase tracking-[.08em] text-stone-500";

/** "2026-07-08" → "Jul 8" (the index rows' date tag). */
function dateTag(date: string): string {
  const [y, m, d] = date.split("-").map(Number);
  return new Date(Date.UTC(y, m - 1, d)).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    timeZone: "UTC",
  });
}

/** Club-local "Sep 7, 9:14 AM". Explicit zone so server and client agree. */
function when(iso: string | null): string {
  if (!iso) return "—";
  return new Date(iso).toLocaleString("en-US", {
    timeZone: "America/Los_Angeles",
    month: "short",
    day: "numeric",
    hour: "numeric",
    minute: "2-digit",
  });
}

/** Seconds → "45s" / "12m" / "1h 05m"; zero → a muted dash. */
function dur(seconds: number | null): React.ReactNode {
  if (!seconds) return <span className={muted}>—</span>;
  if (seconds < 60) return `${seconds}s`;
  const m = Math.round(seconds / 60);
  if (m < 60) return `${m}m`;
  return `${Math.floor(m / 60)}h ${String(m % 60).padStart(2, "0")}m`;
}

function Count({ n }: { n: number }) {
  return n ? <span className="text-[#0a0a0a]">{n}</span> : <span className={muted}>—</span>;
}

function Check({ on }: { on: boolean }) {
  return on ? (
    <span className="font-mono text-[11px] font-bold uppercase tracking-[.08em] text-emerald-700">
      Done
    </span>
  ) : (
    <span className={muted}>—</span>
  );
}

/** A row's name cell: the member's username, or the logged-out label. */
function Who({ username, role }: { username: string; role?: "student" | "parent" | "anon" }) {
  if (username === ANON || role === "anon") {
    return <span className="font-bold text-stone-500">Logged out</span>;
  }
  return (
    <>
      <span className="font-bold text-[#0a0a0a]">{username}</span>
      {role === "parent" && <span className={`${chip} ml-2`}>parent</span>}
    </>
  );
}

function Toggle({ open }: { open: boolean }) {
  return (
    <span
      aria-hidden
      className="inline-block w-4 font-mono text-[13px] font-bold text-[#0a0a0a]"
    >
      {open ? "−" : "+"}
    </span>
  );
}

function Empty({ children }: { children: React.ReactNode }) {
  return (
    <p className="mt-3 border-[3px] border-dashed border-[#0a0a0a] bg-white p-8 text-center font-mono text-sm font-bold uppercase tracking-[.08em] text-stone-500">
      {children}
    </p>
  );
}

function Section({
  title,
  note,
  children,
}: {
  title: string;
  note: string;
  children: React.ReactNode;
}) {
  return (
    <section className="mt-10">
      <h2 className="font-display text-2xl font-normal uppercase text-[#0a0a0a]">
        {title}
      </h2>
      <p className="mt-1 font-sans text-[13px] text-stone-500">{note}</p>
      {children}
    </section>
  );
}

/* ---------------------------------------------------------------- sorting */

type Sort<K extends string> = { key: K; dir: "desc" | "asc" } | null;

/** A header click: largest first → smallest first → back to the default order. */
function nextSort<K extends string>(cur: Sort<K>, key: K): Sort<K> {
  if (cur?.key !== key) return { key, dir: "desc" };
  return cur.dir === "desc" ? { key, dir: "asc" } : null;
}

/** Sorted copy; ties keep the default order. `pinLast` rows stay at the end. */
function sortRows<T, K extends string>(
  rows: T[],
  sort: Sort<K>,
  values: Record<K, (row: T) => number>,
  pinLast: (row: T) => boolean = () => false
): T[] {
  if (!sort) return rows;
  const value = values[sort.key];
  const sign = sort.dir === "desc" ? -1 : 1;
  return [...rows].sort(
    (a, b) => Number(pinLast(a)) - Number(pinLast(b)) || sign * (value(a) - value(b))
  );
}

/** A sortable column header. The arrow sits in the cell's own padding, so it adds no width. */
function SortTh<K extends string>({
  k,
  sort,
  onSort,
  children,
}: {
  k: K;
  sort: Sort<K>;
  onSort: (s: Sort<K>) => void;
  children: React.ReactNode;
}) {
  const dir = sort?.key === k ? sort.dir : null;
  return (
    <th
      className={`${th} ${dir ? "bg-[#ffe600]" : ""}`}
      aria-sort={dir === "desc" ? "descending" : dir === "asc" ? "ascending" : undefined}
    >
      <button
        type="button"
        onClick={() => onSort(nextSort(sort, k))}
        className="group relative cursor-pointer whitespace-nowrap font-bold uppercase tracking-[.1em]"
      >
        {children}
        <span
          aria-hidden
          className={`absolute left-full top-0 pl-0.5 tracking-normal ${dir ? "" : "text-stone-400 group-hover:text-[#0a0a0a]"}`}
        >
          {dir === "desc" ? "↓" : dir === "asc" ? "↑" : "↕"}
        </span>
      </button>
    </th>
  );
}

type ReadingSortKey = "date" | "article" | "read" | "handout" | "quiz" | "taps";
const READING_SORT: Record<ReadingSortKey, (r: ReadingActivity) => number> = {
  date: (r) => Date.parse(r.date),
  article: (r) => r.articlePeople,
  read: (r) => r.readTotalSeconds,
  handout: (r) => r.handoutPeople,
  quiz: (r) => r.quizPeople,
  taps: (r) => r.glossTaps,
};

type StudentSortKey = "articles" | "handouts" | "quizzes" | "read" | "taps" | "lastActive";
const STUDENT_SORT: Record<StudentSortKey, (s: StudentRow) => number> = {
  articles: (s) => s.articles,
  handouts: (s) => s.handouts,
  quizzes: (s) => s.quizzes,
  read: (s) => s.readSeconds,
  taps: (s) => s.glossTaps,
  lastActive: (s) => (s.lastActive ? Date.parse(s.lastActive) : 0),
};

/* ------------------------------------------------------------- by reading */

function PeopleTable({ r }: { r: ReadingActivity }) {
  return (
    <div className="border-l-[3px] border-[#ffe600] pl-3">
      {r.people.length === 0 ? (
        <p className={`${chip} py-2`}>No activity on this reading.</p>
      ) : (
        <table className="w-full border-collapse">
          <thead>
            <tr>
              <th className={th}>Who</th>
              <th className={th}>Article</th>
              <th className={th}>Read</th>
              <th className={th}>First open</th>
              <th className={th}>Handout</th>
              <th className={th}>AI quiz</th>
              <th className={th}>Taps</th>
            </tr>
          </thead>
          <tbody>
            {r.people.map((p: PersonActivity) => (
              <tr key={p.username} className="last:[&>td]:border-b-0">
                <td className={`${td} whitespace-nowrap`}>
                  <Who username={p.username} />
                </td>
                <td className={td}>
                  <Count n={p.articleOpens} />
                </td>
                <td className={td}>{dur(p.readSeconds)}</td>
                <td className={`${td} whitespace-nowrap text-stone-600`}>
                  {when(p.articleFirst)}
                </td>
                <td className={td}>
                  <Count n={p.handoutOpens} />
                </td>
                <td className={`${td} whitespace-nowrap`}>
                  <Check on={p.quizDone} />
                  {p.quizWhen && (
                    <span className={`${muted} ml-2 text-xs`}>{when(p.quizWhen)}</span>
                  )}
                </td>
                <td className={td}>
                  <Count n={p.glossTaps} />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
      {r.topWords.length > 0 && (
        <p className="py-2 font-sans text-[13px] text-stone-600">
          <span className={chip}>Most tapped: </span>
          {r.topWords.map((w, i) => (
            <span key={w.word}>
              {i > 0 && ", "}
              <b className="text-[#0a0a0a]">{w.word}</b>
              <span className={muted}> ×{w.taps}</span>
            </span>
          ))}
        </p>
      )}
    </div>
  );
}


function ReadingsTable({ tr }: { tr: TrackReadings }) {
  const [open, setOpen] = useState<Set<string>>(new Set());
  const [sort, setSort] = useState<Sort<ReadingSortKey>>(null);
  const toggle = (k: string) =>
    setOpen((s) => {
      const n = new Set(s);
      if (n.has(k)) n.delete(k);
      else n.add(k);
      return n;
    });
  const cols = 8;

  return (
    <Section
      title={`${TRACK_LABEL[tr.track]} readings`}
      note="The funnel per reading: article → handout → AI quiz, as the number of people who took each step (everyone logged out counts as one). Read = total time the article page was visible, everyone together (logged out included). Click a row for who did what, with their opens; logged-out opens get their own row. Click a column heading to sort by it."
    >
      {tr.readings.length === 0 ? (
        <Empty>No readings in this window.</Empty>
      ) : (
        <div className="mt-3 overflow-x-auto border-[3px] border-[#0a0a0a] bg-white">
          <table className="w-full border-collapse">
            <thead>
              <tr>
                <th className={th}></th>
                <SortTh k="date" sort={sort} onSort={setSort}>Date</SortTh>
                <th className={`${th} w-full`}>Reading</th>
                <SortTh k="article" sort={sort} onSort={setSort}>Article</SortTh>
                <SortTh k="read" sort={sort} onSort={setSort}>Read</SortTh>
                <SortTh k="handout" sort={sort} onSort={setSort}>Handout</SortTh>
                <SortTh k="quiz" sort={sort} onSort={setSort}>AI quiz</SortTh>
                <SortTh k="taps" sort={sort} onSort={setSort}>Taps</SortTh>
              </tr>
            </thead>
            <tbody>
              {sortRows(tr.readings, sort, READING_SORT).map((r) => {
                const isOpen = open.has(r.date);
                return (
                  <ReadingRows
                    key={r.date}
                    r={r}
                    isOpen={isOpen}
                    onToggle={() => toggle(r.date)}
                    cols={cols}
                  />
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </Section>
  );
}

function ReadingRows({
  r,
  isOpen,
  onToggle,
  cols,
}: {
  r: ReadingActivity;
  isOpen: boolean;
  onToggle: () => void;
  cols: number;
}) {
  return (
    <>
      <tr
        onClick={onToggle}
        className={`cursor-pointer hover:bg-[#ffe600] ${isOpen ? "bg-stone-100" : ""}`}
      >
        <td className={`${td} pr-0`}>
          <button
            type="button"
            aria-expanded={isOpen}
            aria-label={isOpen ? "Collapse" : "Expand"}
            className="cursor-pointer"
          >
            <Toggle open={isOpen} />
          </button>
        </td>
        <td className={`${td} whitespace-nowrap font-mono text-[11px] font-bold uppercase tracking-[.06em]`}>
          {dateTag(r.date)}
        </td>
        <td className={`${td} font-sans font-bold text-[#0a0a0a]`}>{r.title}</td>
        <td className={td}>
          <Count n={r.articlePeople} />
        </td>
        <td className={`${td} whitespace-nowrap`}>{dur(r.readTotalSeconds)}</td>
        <td className={td}>
          <Count n={r.handoutPeople} />
        </td>
        <td className={td}>
          <Count n={r.quizPeople} />
        </td>
        <td className={td}>
          <Count n={r.glossTaps} />
        </td>
      </tr>
      {isOpen && (
        <tr>
          <td colSpan={cols} className="border-b border-stone-300 bg-stone-50 px-3 py-3">
            <PeopleTable r={r} />
          </td>
        </tr>
      )}
    </>
  );
}

/* ------------------------------------------------------------- by student */

function DaysTable({ days }: { days: StudentDay[] }) {
  if (days.length === 0) {
    return (
      <p className={`${chip} border-l-[3px] border-[#ffe600] py-2 pl-3`}>
        No reading opened in this window.
      </p>
    );
  }
  return (
    <div className="border-l-[3px] border-[#ffe600] pl-3">
      <table className="w-full border-collapse">
        <thead>
          <tr>
            <th className={th}>Date</th>
            <th className={`${th} w-full`}>Reading</th>
            <th className={th}>Article</th>
            <th className={th}>Read</th>
            <th className={th}>Handout</th>
            <th className={th}>AI quiz</th>
            <th className={th}>Taps</th>
          </tr>
        </thead>
        <tbody>
          {days.map((d) => (
            <tr key={`${d.track} ${d.date}`} className="last:[&>td]:border-b-0">
              <td className={`${td} whitespace-nowrap font-mono text-[11px] font-bold uppercase tracking-[.06em]`}>
                {dateTag(d.date)}
              </td>
              <td className={`${td} font-sans text-[#0a0a0a]`}>
                {d.title || d.date}
                {d.track !== "senior" && <span className={`${chip} ml-2`}>{TRACK_LABEL[d.track]}</span>}
              </td>
              <td className={td}>
                <Count n={d.articleOpens} />
              </td>
              <td className={td}>{dur(d.readSeconds)}</td>
              <td className={td}>
                <Count n={d.handoutOpens} />
              </td>
              <td className={td}>
                <Check on={d.quizDone} />
              </td>
              <td className={td}>
                <Count n={d.glossTaps} />
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function StudentsTable({
  data,
  parentNames,
  places,
}: {
  data: Analytics;
  parentNames?: Record<string, string>;
  places?: Record<string, AccessPlace[]>;
}) {
  const [open, setOpen] = useState<Set<string>>(new Set());
  const [sort, setSort] = useState<Sort<StudentSortKey>>(null);
  const toggle = (k: string) =>
    setOpen((s) => {
      const n = new Set(s);
      if (n.has(k)) n.delete(k);
      else n.add(k);
      return n;
    });
  const cols = 8 + (parentNames ? 1 : 0) + (places ? 1 : 0);
  const published = data.tracks
    .map((t) => `${t.readingsInWindow} ${TRACK_LABEL[t.track]}`)
    .join(", ");

  return (
    <Section
      title="By student"
      note={`Everyone with any activity in this window, both tracks (${published} published). Each step counts the readings that person took it on. Read = total time on article pages. Parents follow the students; opens with no login are one "Logged out" row at the end. Click a column heading to sort by it. Click a row for the per-reading timeline, with each non-high-school reading marked by its track.`}
    >
      {data.students.length === 0 ? (
        <Empty>No activity in this window.</Empty>
      ) : (
        <div className="mt-3 overflow-x-auto border-[3px] border-[#0a0a0a] bg-white">
          <table className="w-full border-collapse">
            <thead>
              <tr>
                <th className={th}></th>
                <th className={`${th} w-full`}>Who</th>
                {parentNames && <th className={th}>Parent</th>}
                <SortTh k="articles" sort={sort} onSort={setSort}>Articles</SortTh>
                <SortTh k="handouts" sort={sort} onSort={setSort}>Handouts</SortTh>
                <SortTh k="quizzes" sort={sort} onSort={setSort}>AI quizzes</SortTh>
                <SortTh k="read" sort={sort} onSort={setSort}>Read</SortTh>
                <SortTh k="taps" sort={sort} onSort={setSort}>Taps</SortTh>
                <SortTh k="lastActive" sort={sort} onSort={setSort}>Last active</SortTh>
                {places && <th className={th}>Last location</th>}
              </tr>
            </thead>
            <tbody>
              {sortRows(data.students, sort, STUDENT_SORT, (s) => s.role === "anon").map((s) => {
                const isOpen = open.has(s.username);
                return (
                  <StudentRows
                    key={s.username}
                    s={s}
                    isOpen={isOpen}
                    onToggle={() => toggle(s.username)}
                    parentName={
                      parentNames
                        ? s.role === "student"
                          ? parentNames[s.parentId ?? ""] ?? s.parentId ?? "—"
                          : "—"
                        : undefined
                    }
                    places={places ? places[s.username] ?? [] : undefined}
                    cols={cols}
                  />
                );
              })}
            </tbody>
          </table>
        </div>
      )}
      {data.idleMembers > 0 && (
        <p className={`${chip} mt-2`}>
          {data.idleMembers} {data.idleMembers === 1 ? "member" : "members"} with nothing in
          this window, not listed.
        </p>
      )}
    </Section>
  );
}

function StudentRows({
  s,
  isOpen,
  onToggle,
  parentName,
  places,
  cols,
}: {
  s: StudentRow;
  isOpen: boolean;
  onToggle: () => void;
  parentName?: string;
  places?: AccessPlace[];
  cols: number;
}) {
  return (
    <>
      <tr
        onClick={onToggle}
        className={`cursor-pointer hover:bg-[#ffe600] ${isOpen ? "bg-stone-100" : ""}`}
      >
        <td className={`${td} pr-0`}>
          <button
            type="button"
            aria-expanded={isOpen}
            aria-label={isOpen ? "Collapse" : "Expand"}
            className="cursor-pointer"
          >
            <Toggle open={isOpen} />
          </button>
        </td>
        <td className={`${td} whitespace-nowrap`}>
          <Who username={s.username} role={s.role} />
        </td>
        {parentName !== undefined && (
          <td className={`${td} text-stone-600`}>{parentName}</td>
        )}
        <td className={td}>
          <Count n={s.articles} />
        </td>
        <td className={td}>
          <Count n={s.handouts} />
        </td>
        <td className={td}>
          <Count n={s.quizzes} />
        </td>
        <td className={`${td} whitespace-nowrap`}>{dur(s.readSeconds)}</td>
        <td className={td}>
          <Count n={s.glossTaps} />
        </td>
        <td className={`${td} whitespace-nowrap text-stone-600`}>{when(s.lastActive)}</td>
        {places !== undefined && (
          <td className={`${td} whitespace-nowrap text-stone-600`}>
            {places.length === 0 ? (
              <span className={muted}>—</span>
            ) : (
              <>
                {places[0].label}
                {places.length > 1 && (
                  <span className={`${chip} ml-1.5`}>+{places.length - 1}</span>
                )}
              </>
            )}
          </td>
        )}
      </tr>
      {isOpen && (
        <tr>
          <td colSpan={cols} className="border-b border-stone-300 bg-stone-50 px-3 py-3">
            {places && places.length > 0 && (
              <p className="mb-3 border-l-[3px] border-[#ffe600] pl-3 font-sans text-[13px] text-stone-600">
                <span className={`${chip} mr-2`}>Seen from</span>
                {places.map((p, i) => (
                  <span key={p.label}>
                    {i > 0 && " · "}
                    {p.label} <span className="text-stone-400">(last {when(p.lastAt)})</span>
                  </span>
                ))}
              </p>
            )}
            <DaysTable days={s.days} />
          </td>
        </tr>
      )}
    </>
  );
}

/* ----------------------------------------------------------------- export */

export default function ActivityReport({
  data,
  parentNames,
  places,
}: {
  data: Analytics;
  parentNames?: Record<string, string>;
  places?: Record<string, AccessPlace[]>;
}) {
  return (
    <div>
      <StudentsTable data={data} parentNames={parentNames} places={places} />
      {data.tracks.map((tr) => (
        <ReadingsTable key={tr.track} tr={tr} />
      ))}
    </div>
  );
}

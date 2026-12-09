import type { Metadata } from "next";
import Link from "next/link";
import { WhatsAppGuideNote } from "@/components/WhatsAppJoin";

export const metadata: Metadata = {
  title: "How it works · Daily Reading Club",
  description:
    "One hand-picked article a day. Reading every day matters most: bronze for reading the whole article, silver for the handout too, gold for explaining it all to an AI tutor.",
};

// The new-joiner guide: why the club exists (reading every day matters most;
// explaining out loud, kept honest by the AI, is what makes it stick — the
// three medals), then the daily loop as three numbered step cards (each
// with a slot for a short screen-recording loop), the smaller things worth
// knowing, and a CTA back to today's reading. Static, track-agnostic — the
// other tracks work the same way, so one page serves all three. Per the site
// rule, mono is the label layer only — every sentence here is in the sans.

/** A step's screen-recording loop: recorded against the real site (960x540),
 *  muted + looping like a GIF but a fraction of the size. */
function Clip({ src, label }: { src: string; label: string }) {
  return (
    <video
      src={src}
      autoPlay
      muted
      loop
      playsInline
      preload="metadata"
      aria-label={label}
      className="mt-5 aspect-video w-full border-2 border-[#0a0a0a]"
    />
  );
}

/** One numbered step of the daily loop. Children are the card's body — one or
 *  more paragraphs / blocks in the readable sans. */
function Step({
  n,
  title,
  clip,
  children,
}: {
  n: number;
  title: string;
  clip: { src: string; label: string };
  children: React.ReactNode;
}) {
  return (
    <li className="border-[3px] border-[#0a0a0a] p-5 shadow-[6px_6px_0_#0a0a0a] min-[500px]:p-6">
      <div className="flex items-center gap-3">
        <span className="flex h-9 w-9 shrink-0 items-center justify-center bg-[#0a0a0a] font-mono text-base font-bold text-[#ffe600]">
          {n}
        </span>
        <h2 className="font-display text-[24px] font-normal uppercase leading-none tracking-[.01em] text-[#0a0a0a] min-[500px]:text-[28px]">
          {title}
        </h2>
      </div>
      <div className="mt-3 space-y-3 font-sans text-[15px] leading-relaxed text-stone-700">
        {children}
      </div>
      <Clip src={clip.src} label={clip.label} />
    </li>
  );
}

/** One entry in the "also good to know" grid. */
function Extra({
  title,
  className = "",
  children,
}: {
  title: string;
  className?: string;
  children: React.ReactNode;
}) {
  return (
    <div className={`border-2 border-[#0a0a0a] p-4 ${className}`}>
      <p className="font-mono text-[11px] font-bold uppercase tracking-[.14em] text-[#0a0a0a]">
        {title}
      </p>
      <p className="mt-1.5 font-sans text-[13.5px] leading-relaxed text-stone-600">
        {children}
      </p>
    </div>
  );
}

export default function GuidePage() {
  return (
    <article>
      {/* Header — the handout pages' mini-masthead recipe, then the pitch:
          what the club is for, and the Feynman idea that drives it. */}
      <header className="border-b-[5px] border-[#0a0a0a] pb-6">
        <h1 className="font-display text-[clamp(38px,9vw,64px)] font-normal uppercase leading-[1.02] tracking-[.01em] text-[#0a0a0a]">
          How it{" "}
          <span className="text-transparent [-webkit-text-stroke:2px_#0a0a0a]">
            works
          </span>
        </h1>
        <div className="mt-4 max-w-2xl space-y-3 font-sans text-[15px] leading-relaxed text-stone-700">
          <p>
            Here is a simple test for whether you actually know something:
            explain it, in your own words, without looking. The Nobel
            Prize-winning physicist Richard Feynman made this his standard:
            if he could not explain an idea simply, he took it to mean he did
            not understand it. Most reading fails the test. You finish an
            article, and a day later you can&rsquo;t say three sentences
            about it.
          </p>
          <p>
            This club is built on Feynman&rsquo;s insight, but what matters
            most is reading every day. So every day you read earns a medal:
            bronze 🥉 for reading the whole article, silver 🥈 for studying
            the handout too, gold 🥇 for explaining it all to an AI tutor for
            5&ndash;10 minutes straight. Gold is the best, because ten
            minutes of explaining cannot be faked, but bronze and silver are
            real progress, and any medal keeps your streak alive. Do it every
            day and your general knowledge, your vocabulary, and your SAT
            verbal score all build quietly in the background.
          </p>
        </div>
      </header>

      {/* The daily loop. */}
      <ol className="mt-10 space-y-8">
        <Step
          n={1}
          title="Read the article"
          clip={{
            src: "/guide/clip-article.mp4",
            label: "Tapping a highlighted word on the article page opens its definition",
          }}
        >
          <p>
            Start from your level&rsquo;s card on the home page and hit{" "}
            <strong>Article</strong>. Read it like you&rsquo;ll have to explain
            it, because you will. Tap any{" "}
            <span className="underline decoration-dotted decoration-2 underline-offset-2">
              dotted-underlined
            </span>{" "}
            word for an instant definition, with audio so you hear how
            it&rsquo;s said.
          </p>
          <p>
            At the bottom, attest that you&rsquo;ve read the whole article,
            every paragraph and every line, and hit{" "}
            <strong>Mark it read</strong>. That&rsquo;s the day&rsquo;s bronze
            medal 🥉, and it keeps your streak alive.
          </p>
        </Step>

        <Step
          n={2}
          title="Study the handout"
          clip={{
            src: "/guide/clip-handout.mp4",
            label: "Scrolling through a day's handout: words to know, then concepts",
          }}
        >
          <p>
            The <strong>Handout</strong>{" "}button opens the day&rsquo;s study
            sheet: the words to know and the concepts behind the story. This is
            the part to actually learn. The AI quiz draws straight from it.
          </p>
          <p>
            At the bottom, attest that you&rsquo;ve read every word and every
            concept and understand what they mean, then hit{" "}
            <strong>Mark it done</strong>. That&rsquo;s the silver medal 🥈,
            and it puts the day&rsquo;s words in your word bank.
          </p>
        </Step>

        <Step
          n={3}
          title="Go for gold: the AI voice quiz"
          clip={{
            src: "/guide/clip-quiz.mp4",
            label: "One voice-quiz turn: the tutor asks, you record an answer, the tutor follows up",
          }}
        >
          <p>
            The gold medal 🥇, and the best of the three. An AI tutor
            interviews you about the article, out loud. Press{" "}
            <strong>Start</strong> to answer, <strong>Stop</strong>{" "}when
            you&rsquo;re done.
          </p>
          <p>
            The first question is always the big one: explain the article,
            covering everything you learned, for 5&ndash;10 minutes. Pauses
            and ums are completely fine. Take your time and think out loud. A
            few scribbled notes from your reading can help, but keep them
            light: heavy note-taking hampers your thinking and turns the
            explanation rote.
          </p>
          <p>
            After that, the tutor asks about the vocabulary words and concepts
            from the handout. At the end you get a score out of 10 and the
            full recording of your session, so you can track your progress
            over time.
          </p>
          <p>
            Interrupted mid-quiz? It saves your place. Just resume later.
          </p>
        </Step>
      </ol>

      {/* The smaller things. */}
      <section className="mt-14">
        <h2 className="font-display text-[26px] font-normal uppercase leading-none tracking-[.01em] text-[#0a0a0a]">
          Also good to know
        </h2>
        <div className="mt-5 grid grid-cols-1 gap-3 min-[500px]:grid-cols-2">
          <Extra title="Medals and streak">
            Bronze 🥉 for the article, silver 🥈 for the handout, gold 🥇 for
            the AI quiz. You have one streak across all three levels: a medal
            on any level&rsquo;s reading keeps it going, and a medal can still
            go up later in the day. Both show on the home page when
            you&rsquo;re logged in.
          </Extra>
          <Extra title="Word bank">
            Every word from every handout you&rsquo;ve finished (silver or
            gold), collected in one place. Yours builds automatically.
          </Extra>
          <Extra title="Three levels">
            High school, middle school and elementary each get their own
            reading every day, all on the{" "}
            <Link href="/" className="font-bold underline">
              home page
            </Link>
            . Same loop, pitched for each school level, and anyone can read
            any level.
          </Extra>
          <Extra title="For parents">
            The <strong>Reports</strong> page shows every attempt and report
            card from your kids, including quizzes still in progress, plus a
            grid of their daily medals.
          </Extra>
          <Extra title="Daily announcements" className="min-[500px]:col-span-2">
            Each day&rsquo;s readings are announced in our WhatsApp group.
            <WhatsAppGuideNote />
          </Extra>
        </div>
      </section>

      {/* CTA back into the loop. */}
      <div className="mt-14 border-[3px] border-[#0a0a0a] bg-[#ffe600] p-6 text-center">
        <p className="font-sans text-[15px] font-bold text-[#0a0a0a]">
          That&rsquo;s the whole loop. Read every day, earn the day&rsquo;s
          medal, repeat tomorrow.
        </p>
        <Link
          href="/"
          className="mt-4 inline-block border-2 border-[#0a0a0a] bg-[#0a0a0a] px-6 py-3 font-mono text-sm font-bold uppercase tracking-[.1em] text-[#ffe600] no-underline transition hover:bg-white hover:text-[#0a0a0a]"
        >
          Go to today&rsquo;s reading →
        </Link>
      </div>
    </article>
  );
}

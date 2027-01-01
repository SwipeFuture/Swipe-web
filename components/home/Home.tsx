import Link from "next/link";
import Mascot from "./Mascot";
import LessonDeck from "./LessonDeck";
import TryIt from "./TryIt";
import PhoneShot from "./PhoneShot";
import AppPlans from "./AppPlans";
import styles from "./home.module.css";
import { appLessons, learnAppUrl } from "@/lib/learn-links";
import { TOOL_AREAS } from "@/lib/tools-catalog";
import index from "@/content/learn/index.json";

// The homepage (redesigned 2026-11-10, rules in Design-Recherche/2026-11-10/DESIGN-REGELN.md).
// Clean white with the four app colours, the app's own mascots as the only illustration, one
// typeface (Archivo, wide + heavy for headlines), chunky press-able buttons, and the real product
// (a swipeable lesson deck, answerable quizzes) instead of gradients, glass or emoji cards.
// Section ids #home, #why-us and #learning-paths are linked from the navbar and must stay.

const INK = "#121212";
const MUTED = "#5c5c58";

const AREAS = [
  { app: "coding", name: "Coding", short: "Coding", bright: "#22E08A", dark: "#127D4D", tint: "#D3F6E4", page: "/coding", look: "#D3F6E4", mascot: "byte", hello: "Hi, I'm Byte.", about: "I'm a key from a keyboard. I'll sit next to you while you write your first line of code, and I like bugs more than I should.", shots: [["coding-home", "the Python path with Byte"], ["coding-gaps", "a Python task with gaps to fill"]], blurb: "From your first print() to shipping a real website." },
  { app: "finance", name: "Finance", short: "Finance", bright: "#FACC15", dark: "#8F6E00", tint: "#FFF0B8", page: "/finance", look: "#FFF0B8", mascot: "coco", hello: "Hi, I'm Coco.", about: "I'm a hamster, so saving comes naturally. I'll show you what money does while you're busy with other things.", shots: [["finance-home", "the Money Basics path with Coco"], ["finance-order", "a task about a bear market, put in order"]], blurb: "Budgets, investing, credit and taxes without the jargon." },
  { app: "growth", name: "Personal Growth", short: "Growth", bright: "#FB923C", dark: "#C2410C", tint: "#FFE1C8", page: "/personal-growth", look: "#FFE1C8", mascot: "scout", hello: "Hi, I'm Scout.", about: "I always carry a map. We'll look for small steps that still work on a bad day, one at a time.", shots: [["growth-home", "the Sleep path with Scout"], ["growth-swipe", "a swipe task about willpower"]], blurb: "Habits, focus, sleep and confidence that hold up on bad days." },
  { app: "ai", name: "AI", short: "AI", bright: "#8B5CF6", dark: "#6D28D9", tint: "#E6DDFF", page: "/ai", look: "#E6DDFF", mascot: "lumi", hello: "Hi, I'm Lumi.", about: "I'm a drop full of connections. I'll show you what happens inside an AI, and when you shouldn't believe it.", shots: [["ai-home", "the Prompt Engineering path with Lumi"], ["ai-pick", "a question about a spam filter"]], blurb: "How AI works, how to prompt it, and how to use it well." },
] as const;

type Entry = { app: string; track: string; slug: string; lessons: number };
const tracksOf = (app: string) => (index as Entry[]).filter((e) => e.app === app);
const TOTAL = AREAS.reduce((n, a) => n + appLessons(a.app), 0);
const TRACKS = (index as Entry[]).length;
const TOOL_COUNT = TOOL_AREAS.reduce((n, a) => n + a.tools.length, 0);
const FEATURED_TOOLS = [
  "/finance/budget-calculator",
  "/finance/compound-interest-calculator",
  "/finance/fire-calculator",
  "/coding/typing-speed-test",
  "/personal-growth/sleep-calculator",
  "/ai/prompt-builder",
];
const TOOLS = TOOL_AREAS.flatMap((a) => a.tools.map((t) => ({ ...t, area: a.key }))).filter((t) => FEATURED_TOOLS.includes(t.href));
const AREA_BY_APP: Record<string, (typeof AREAS)[number]> = Object.fromEntries(AREAS.map((a) => [a.app, a]));

const wide = { fontStretch: "125%" } as const;

// Flat buttons, one colour, no edge.
function PressLink({ href, children, face, text = "#fff", className = "" }: { href: string; children: React.ReactNode; face: string; text?: string; className?: string }) {
  return (
    <Link
      href={href}
      className={`${styles.press} inline-block rounded-xl px-7 py-4 text-[17px] font-bold ${className}`}
      style={{ background: face, color: text }}
    >
      {children}
    </Link>
  );
}

export default function Home() {
  return (
    <main className="bg-white font-[family-name:var(--font-archivo)]" style={{ color: INK }}>
      <Hero />
      <Numbers />
      <Areas />
      <HowItWorks />
      <Tools />
      <Apps />
      <Note />
    </main>
  );
}

/* ---------------- Hero ---------------- */

function Hero() {
  return (
    <section id="home" className="scroll-mt-24 overflow-x-clip px-6 pb-16 pt-28 sm:px-10 sm:pt-36 lg:pb-24">
      <div className="mx-auto grid max-w-6xl items-center gap-16 lg:grid-cols-[1.1fr_1fr] lg:gap-10">
        <div>
          <p className="inline-flex flex-wrap gap-2 text-[14px] font-semibold">
            {["Free", "No account", "5 minutes a lesson"].map((t) => (
              <span key={t} className="rounded-lg bg-[#D9E8FF] px-2.5 py-1 text-[#0057C2]">{t}</span>
            ))}
          </p>
          <h1 className="mt-6 text-left text-[38px] font-extrabold leading-[0.98] tracking-[-0.025em] min-[400px]:text-[42px] sm:text-[66px] lg:text-[78px]" style={wide}>
            Five-minute lessons that{" "}
            <span className="relative whitespace-nowrap">
              <span className="absolute inset-x-0 bottom-[0.1em] top-[0.64em] -z-0 rounded-md bg-[#0072FE]/35" aria-hidden />
              <span className="relative">actually stick.</span>
            </span>
          </h1>
          <p className="mt-7 max-w-xl text-lg leading-8 text-[#3a3a38] sm:text-xl sm:leading-9">
            {TOTAL} free lessons on Python, investing, sleep, prompt writing and more. Read one short card, try it yourself, then
            check what you remember. Right here in your browser, and soon in the new iPhone app.
          </p>
          <div className="mt-9 flex flex-wrap items-center gap-x-7 gap-y-4">
            <Link href="/learn" className="inline-block rounded-xl bg-[#121212] px-7 py-4 text-[17px] font-bold text-white transition-colors hover:bg-[#2a2a2a]">Start a free lesson</Link>
            <Link href="/advisor" className="text-[17px] font-bold underline decoration-2 underline-offset-[6px] hover:decoration-[#0072FE]">Find my path</Link>
          </div>
        </div>

        {/* the real app, with Swipey standing beside the phones (mascots never cover a screen) */}
        <div className="mx-auto flex w-full max-w-[380px] items-end sm:max-w-[520px]">
          <Mascot eager name="swipey" className="pointer-events-none w-[20%] flex-none" />
          <PhoneShot eager src="/app-screens/v2/coding-home.webp" alt="SwipeFuture app: the Python path in the Coding area" className="ml-[2%] w-[38%] flex-none" />
          <PhoneShot eager src="/app-screens/v2/finance-swipe.webp" alt="SwipeFuture app: a swipe task in the Finance area" className="mb-10 ml-[3%] w-[37%] flex-none" />
        </div>
      </div>
    </section>
  );
}

/* ---------------- Numbers ---------------- */

function Numbers() {
  const items = [
    { n: TOTAL, label: "free lessons", a: AREAS[0] },
    { n: TRACKS, label: "learning tracks", a: AREAS[1] },
    { n: TOOL_COUNT, label: "free tools", a: AREAS[2] },
    { n: 0, label: "accounts needed", a: AREAS[3] },
  ];
  return (
    <section aria-label="SwipeFuture in numbers" className="px-6 pb-6 sm:px-10">
      <dl className="mx-auto grid max-w-6xl grid-cols-2 gap-x-6 gap-y-8 border-t-2 border-[#ececea] pt-8 lg:grid-cols-4">
        {items.map((it) => (
          <div key={it.label}>
            <dt className="sr-only">{it.label}</dt>
            <dd>
              <span className="block text-[40px] font-extrabold leading-none sm:text-[48px]" style={wide}>{it.n}</span>
              <span className="mt-2 block text-[15px] font-semibold text-[#3a3a38]">{it.label}</span>
            </dd>
          </div>
        ))}
      </dl>
    </section>
  );
}

/* ---------------- Areas ---------------- */

function Areas() {
  return (
    <section id="learning-paths" className="scroll-mt-24 px-6 py-20 sm:px-10 lg:py-28">
      <div className="mx-auto max-w-6xl">
        <div className="flex flex-wrap items-end justify-between gap-6">
          <h2 className="max-w-2xl text-[36px] font-extrabold leading-[1] tracking-[-0.025em] sm:text-[52px]" style={wide}>
            Four things school rarely teaches properly.
          </h2>
          <Link href="/blueprint" className="text-[16px] font-bold underline decoration-[3px] underline-offset-[6px] hover:decoration-[#0072FE]">
            How they fit together
          </Link>
        </div>

        <div className="mt-12 grid gap-6">
          {AREAS.map((a, i) => {
            const tracks = tracksOf(a.app);
            const flip = i % 2 === 1;
            return (
              <article
                key={a.app}
                aria-labelledby={`area-${a.app}`}
                className="grid overflow-hidden rounded-[32px] lg:grid-cols-2"
                style={{ background: a.look }}
              >
                <div className={`p-7 sm:p-10 lg:py-14 ${flip ? "lg:order-2 lg:pl-4 lg:pr-12" : "lg:pl-12 lg:pr-4"}`}>
                  {/* the area's mascot introduces itself, as plain text next to it */}
                  <div className="flex items-center gap-4 sm:gap-6">
                    <Mascot name={a.mascot} className="w-24 flex-none sm:w-32" />
                    <div>
                      <p className="text-[22px] font-extrabold leading-tight sm:text-[26px]" style={wide}>{a.hello}</p>
                      <p className="mt-1.5 text-[15px] leading-6 text-[#121212]/80 sm:text-[16px] sm:leading-7">{a.about}</p>
                    </div>
                  </div>
                  <h3 id={`area-${a.app}`} className="mt-8 text-[36px] font-extrabold leading-none tracking-[-0.025em] sm:text-[48px]" style={wide}>{a.name}</h3>
                  <p className="mt-4 max-w-md text-[17px] font-medium leading-7">{a.blurb}</p>
                  <p className="mt-4 text-[14px] leading-6 text-[#121212]/75">{tracks.map((t) => t.track).join(" · ")}</p>
                  <div className="mt-7 flex flex-wrap items-center gap-x-6 gap-y-4">
                    <PressLink href={learnAppUrl(a.app)} face={INK} className="px-5 py-3 text-[15px]">Start {a.short}</PressLink>
                    <Link href={a.page} className="text-[15px] font-bold underline decoration-2 underline-offset-[5px]">What you&apos;ll learn</Link>
                  </div>
                  <p className="mt-6 text-[14px] font-bold" style={{ color: a.dark }}>{appLessons(a.app)} free lessons, {tracks.length} tracks</p>
                </div>
                {/* two real screens, cut off by the bottom edge */}
                <div className={`relative h-[330px] sm:h-[460px] lg:h-auto lg:min-h-[540px] ${flip ? "lg:order-1" : ""}`}>
                  <div className="absolute left-1/2 top-2 flex w-[340px] -translate-x-1/2 items-start gap-4 sm:w-[480px] sm:gap-6 lg:top-14 lg:w-[88%]">
                    {a.shots.map(([file, what], k) => (
                      <PhoneShot key={file} src={`/app-screens/v2/${file}.webp`} alt={`SwipeFuture app, ${a.name}: ${what}`} className={`w-1/2 ${k ? "mt-12 sm:mt-16" : ""}`} />
                    ))}
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}

/* ---------------- How a lesson works ---------------- */

function HowItWorks() {
  return (
    <section id="why-us" className="scroll-mt-24 overflow-x-clip bg-[#F6F6F4] px-6 py-20 sm:px-10 lg:py-28">
      <div className="mx-auto max-w-6xl">
        <div className="grid items-center gap-14 lg:grid-cols-[1fr_1.4fr]">
        <div>
        <h2 className="max-w-3xl text-[36px] font-extrabold leading-[1] tracking-[-0.025em] sm:text-[52px]" style={wide}>
          No videos. No hour-long courses. One idea per lesson.
        </h2>
        <p className="mt-6 max-w-2xl text-lg leading-8 text-[#3a3a38]">
          Every lesson works the same way, so you can do one on the bus and still remember it the next day. These are real cards from the free lessons, swipe through them.
        </p>
        </div>
        <div className="mx-auto w-full max-w-[290px] pr-6 sm:max-w-[360px] lg:order-first">
          <LessonDeck />
        </div>
        </div>

        <ol className="mt-14 grid gap-6 lg:grid-cols-3">
          <Step n="1" color={AREAS[1]} title="Read a short card" text="A few sentences and a real example. The important words are marked, nothing else.">
            <p className="text-[15px] leading-7 text-[#3a3a38]">
              Compound interest means you earn interest on <span className="rounded-md bg-[#FDE7A9] px-1 py-0.5 font-semibold text-[#121212]">your interest</span>, not
              just on what you put in.
            </p>
          </Step>
          <Step n="2" color={AREAS[0]} title="Try it right away" text="Fill in a blank, pick an answer or spot the mistake, right after you read it.">
            <TryIt />
          </Step>
          <Step n="3" color={AREAS[3]} title="Check what stuck" text="Every chapter ends with a short quiz. In the app, the level test then opens the next level.">
            <div className="flex items-center justify-between">
              <span className="text-[15px] font-bold">Chapter quiz</span>
              <span className="text-[15px] font-extrabold text-[#6D28D9]">8 / 8</span>
            </div>
            <div className="mt-3 flex gap-1.5">
              {[0, 1, 2].map((i) => <span key={i} className="h-2.5 flex-1 rounded-full bg-[#8B5CF6]" />)}
            </div>
            <p className="mt-3 inline-block rounded-lg bg-[#E6DDFF] px-2.5 py-1 text-[14px] font-bold text-[#6D28D9]">All three stars</p>
          </Step>
        </ol>
      </div>
    </section>
  );
}

function Step({ n, color, title, text, children }: { n: string; color: (typeof AREAS)[number]; title: string; text: string; children: React.ReactNode }) {
  return (
    <li className="flex flex-col rounded-[22px] border border-[#e6e6e3] bg-white p-6 sm:p-7">
      <span className="text-[15px] font-extrabold" style={{ ...wide, color: color.dark }}>Step {n}</span>
      <h3 className="mt-2 text-[22px] font-extrabold tracking-[-0.01em]" style={wide}>{title}</h3>
      <p className="mt-2 text-[16px] leading-7" style={{ color: MUTED }}>{text}</p>
      <div className="mt-6 flex-1 rounded-[18px] bg-[#F6F6F4] p-5">{children}</div>
    </li>
  );
}

/* ---------------- Tools ---------------- */

function Tools() {
  return (
    <section className="px-6 py-20 sm:px-10 lg:py-28">
      <div className="mx-auto grid max-w-6xl gap-12 lg:grid-cols-[1fr_1.4fr]">
        <div>
          <h2 className="text-[36px] font-extrabold leading-[1] tracking-[-0.025em] sm:text-[52px]" style={wide}>
            {TOOL_COUNT} free tools for your real numbers.
          </h2>
          <p className="mt-6 max-w-md text-lg leading-8 text-[#3a3a38]">
            Put in your own pay, savings or bedtime and see what it means. Nothing is saved, nothing to sign up for.
          </p>
          <div className="mt-8">
            <PressLink href="/tools" face={INK} className="px-6 py-3.5 text-[16px]">See all {TOOL_COUNT} tools</PressLink>
          </div>
        </div>
        <ul className="grid gap-3">
          {TOOLS.map((t) => {
            const a = AREA_BY_APP[t.area];
            return (
              <li key={t.href}>
                <Link
                  href={t.href}
                  className="group flex items-center gap-5 rounded-[20px] bg-white px-5 py-4 transition-transform"
                >
                  <span className="grid h-11 w-11 flex-none place-items-center rounded-xl text-[13px] font-extrabold" style={{ background: a.tint, color: a.dark }}>
                    {a.short.slice(0, 2).toUpperCase()}
                  </span>
                  <span className="flex-1">
                    <span className="block text-[18px] font-extrabold tracking-[-0.01em]" style={wide}>{t.title}</span>
                    <span className="mt-0.5 block text-[15px]" style={{ color: MUTED }}>{t.text}</span>
                  </span>
                  <span aria-hidden className="text-xl font-bold transition-transform group-hover:translate-x-1" style={{ color: a.dark }}>→</span>
                </Link>
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}

/* ---------------- Apps ---------------- */

const APP_LIST = [
  { slug: "coding", name: "Coding", color: "#22E08A", what: "Nine languages from Python to Rust, and Ship It for Git, hosting and app stores." },
  { slug: "finance", name: "Finance", color: "#FACC15", what: "Budgeting, investing, credit, taxes, real estate and retirement." },
  { slug: "growth", name: "Personal Growth", color: "#FB923C", what: "Habits, focus, stress, sleep, fitness and relationships." },
  { slug: "ai", name: "AI", color: "#8B5CF6", what: "How AI works, prompting, machine learning, agents and AI safety." },
] as const;

function Apps() {
  return (
    <section id="apps" className="scroll-mt-24 px-6 sm:px-10" aria-labelledby="apps-title">
      <div className="mx-auto max-w-6xl overflow-hidden rounded-[36px] text-white" style={{ background: INK }}>
        <div className="grid items-center gap-12 px-7 pt-14 sm:px-12 sm:pt-16 lg:grid-cols-[1fr_1.05fr] lg:pb-16">
          <div>
            <p className="inline-block rounded-lg bg-[#0072FE] px-2.5 py-1 text-[14px] font-bold text-white">Coming soon to the App Store</p>
            <h2 id="apps-title" className="mt-5 text-[38px] font-extrabold leading-[1] tracking-[-0.025em] sm:text-[54px]" style={wide}>
              The full SwipeFuture, in your pocket.
            </h2>
            <p className="mt-6 max-w-lg text-lg leading-8 text-white/75">
              One app with four areas. The website has the first two levels of every track, the iPhone app has all of them, plus everything that keeps you
              going: a daily streak, level tests, stars, your statistics, a leaderboard and Miso, the advisor who plans your path across all four areas.
            </p>
            <ul className="mt-8 grid gap-3 sm:grid-cols-2">
              {APP_LIST.map((a) => (
                <li key={a.slug} className="flex items-start gap-3 rounded-2xl bg-white/[0.06] p-3.5">
                  <span className="mt-1 h-3.5 w-3.5 flex-none rounded-[5px]" style={{ background: a.color }} aria-hidden />
                  <span>
                    <span className="block text-[15px] font-extrabold" style={wide}>{a.name}</span>
                    <span className="mt-0.5 block text-[13px] leading-5 text-white/65">{a.what}</span>
                  </span>
                </li>
              ))}
            </ul>
            <div className="mt-9 flex flex-wrap items-center gap-x-7 gap-y-4">
              <PressLink href="/apps" face="#fff" text={INK} className="px-6 py-3.5 text-[16px]">Meet the app</PressLink>
              <Link href="/apps#film" className="text-[16px] font-bold underline decoration-2 underline-offset-[6px]">Watch the film (35 s)</Link>
            </div>
          </div>

          {/* the finish page in front, statistics and Miso the advisor beside it */}
          <div className="relative mx-auto flex w-full max-w-[540px] items-end justify-center gap-3 sm:gap-4 lg:-mb-16">
            <div className="w-[31%] -rotate-6"><div className={styles.floatSlow}><PhoneShot src="/app-screens/v2/app-stats.webp" alt="SwipeFuture app: statistics with level, streak and XP" /></div></div>
            <div className="w-[37%] -translate-y-8"><div className={styles.float}><PhoneShot src="/app-screens/v2/coding-done.webp" alt="SwipeFuture app: lesson complete, the mascots celebrate" /></div></div>
            <div className="w-[31%] rotate-6"><div className={styles.floatFast}><PhoneShot src="/app-screens/v2/app-advisor.webp" alt="SwipeFuture app: Miso, the learning advisor" /></div></div>
          </div>
        </div>
        <div className="h-14 lg:h-0" />
      </div>

      <div className="mx-auto max-w-6xl px-1 pt-16 sm:pt-20">
        <AppPlans />
      </div>
    </section>
  );
}

/* ---------------- Note from Colin ---------------- */

function Note() {
  return (
    <section className="px-6 py-20 sm:px-10 lg:py-28">
      <figure className="mx-auto flex max-w-4xl flex-col gap-8 sm:flex-row sm:items-start">
        <div className="w-20 flex-none sm:w-24">
          <Mascot name="swipey" />
        </div>
        <div>
          <blockquote className="text-[24px] font-bold leading-[1.4] tracking-[-0.01em] sm:text-[30px]">
            &ldquo;We all spend hours a day swiping through social media, and it gets us nowhere. SwipeFuture turns that same swipe into a
            few minutes a day that move you forward.&rdquo;
          </blockquote>
          <figcaption className="mt-6 flex flex-wrap items-center gap-x-6 gap-y-3 text-[16px]">
            <span style={{ color: MUTED }}>Colin, founder of SwipeFuture</span>
            <Link href="/about" className="font-bold underline decoration-2 underline-offset-[5px] hover:decoration-[#0072FE]">Read the story</Link>
            <Link href="/motivation-experience" className="font-bold underline decoration-2 underline-offset-[5px] hover:decoration-[#0072FE]">Need a push today?</Link>
          </figcaption>
        </div>
      </figure>
    </section>
  );
}

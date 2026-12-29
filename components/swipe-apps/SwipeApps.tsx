import Link from "next/link";
import Mascot, { AREA_MASCOT } from "@/components/home/Mascot";
import KeynoteFilm from "@/components/home/KeynoteFilm";
import PhoneShot from "@/components/home/PhoneShot";
import AppPlans from "@/components/home/AppPlans";
import styles from "@/components/home/home.module.css";

// The /apps page (2026-11-13): the four apps become ONE app, SwipeFuture, after Apple's 4.3 review.
// Screenshots of the new app since 2026-12-24 (the old single apps are gone); only what is already
// certain, written as information without promises. House colour blue, the areas keep their colours.

const INK = "#121212";
const MUTED = "#5c5c58";
const wide = { fontStretch: "125%" } as const;
const EULA = "https://www.apple.com/legal/internet-services/itunes/dev/stdeula/";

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

const BLUE = "#0072FE";
const BLUE_DARK = "#0057C2";
const BLUE_TINT = "#D9E8FF";
const BLUE_EDGE = "#B8D4FF";

const AREAS = [
  {
    slug: "coding", look: "#D3F6E4", host: "Byte", name: "Coding", bright: "#22E08A", dark: "#127D4D", tint: "#D3F6E4", light: "#B9F5D6",
    intro: "Programming from your first line of code, with a real code example in every lesson.",
    tracks: ["Python", "JavaScript", "TypeScript", "HTML", "Java", "C#", "C++", "Go", "Rust", "Ship It"],
  },
  {
    slug: "finance", look: "#FFF0B8", host: "Coco", name: "Finance", bright: "#FACC15", dark: "#8F6E00", tint: "#FFF0B8", light: "#FBE58A",
    intro: "Budgeting, investing, credit, taxes and retirement with concrete numbers. Educational only, not financial advice.",
    tracks: ["Money Basics", "Investing Fundamentals", "Stock Market & Trading", "Credit & Debt", "Taxes", "Retirement & FIRE", "Real Estate", "Crypto & Alternative Assets", "Corporate Finance"],
  },
  {
    slug: "growth", look: "#FFE1C8", host: "Scout", name: "Personal Growth", bright: "#FB923C", dark: "#C2410C", tint: "#FFE1C8", light: "#FED2AE",
    intro: "Habits, focus, sleep, stress and confidence as ideas you can try the same day. Not medical advice.",
    tracks: ["Habits & Routines", "Focus & Productivity", "Stress & Resilience", "Sleep", "Fitness & Movement", "Mindset & Confidence", "Relationships", "Purpose & Direction"],
  },
  {
    slug: "ai", look: "#E6DDFF", host: "Lumi", name: "AI", bright: "#8B5CF6", dark: "#6D28D9", tint: "#E6DDFF", light: "#D6C8FB",
    intro: "How AI works, how to prompt it well and how to build with it. The app teaches about AI, there is no chatbot inside.",
    tracks: ["AI Fundamentals", "Using AI Tools Well", "Prompt Engineering", "Machine Learning", "Deep Learning", "Building With AI APIs", "AI Agents & Automation", "AI Ethics & Safety"],
  },
] as const;

const CERTAIN = [
  ["Four areas, one app", "Coding, Finance, Personal Growth and AI live in the same app. You switch between them at the top of the screen."],
  ["One account", "Sign up once with email or Sign in with Apple. Your progress in every area belongs to the same profile."],
  ["Free tokens every day", "Lessons cost a few tokens. The free plan refills every day. Go and Pro are optional subscriptions."],
  ["The full tracks", "The website has the first two levels of each track. The app has every level, with quizzes and level tests."],
] as const;

const INSIDE = [
  ["Learning advisor", "A few questions about your goal, then a track and a level to aim for in the area you chose."],
  ["Daily streak", "One lesson a day keeps it going. An evening reminder is optional and off unless you turn it on."],
  ["Stars, XP and levels", "Up to three stars per level, level tests to move on, and your statistics over the weeks."],
  ["Leaderboards", "Compare with other learners, or hide yourself from the leaderboards completely in the settings."],
] as const;

const SCREENS = [
  ["app-advisor", "Miso, the learning advisor"],
  ["coding-done", "a finished lesson with the daily streak"],
  ["app-stats", "statistics with level, streak and XP"],
  ["app-leaderboard", "the leaderboard with the mascots on the podium"],
] as const;

export default function SwipeApps() {
  return (
    <main className="bg-white font-[family-name:var(--font-archivo)]" style={{ color: INK }}>
      {/* ---------- Hero ---------- */}
      <section className="overflow-x-clip px-6 pb-16 pt-28 sm:px-10 sm:pt-36">
        <div className="mx-auto grid max-w-6xl items-end gap-10 lg:grid-cols-[minmax(0,1fr)_380px]">
          <div>
            <p className="inline-block rounded-lg px-2.5 py-1 text-[14px] font-bold text-white" style={{ background: BLUE }}>Coming soon to the App Store</p>
            <h1 className="mt-6 max-w-4xl text-[40px] font-extrabold leading-[0.98] tracking-[-0.03em] sm:text-[64px]" style={wide}>
              SwipeFuture.<br />The app is coming.
            </h1>
            <p className="mt-6 max-w-2xl text-[19px] leading-8 text-[#3a3a38]">
              One iPhone app for coding, money, personal growth and AI. Until it is in the App Store, the first two levels of every
              track are free here on the website, no account needed.
            </p>
            <div className="mt-9 flex flex-wrap gap-4">
              <PressLink href="/learn" face={INK} className="px-6 py-3.5 text-[16px]">Try a free lesson</PressLink>
              <PressLink href="#areas" face="#EEEEEC" text={INK} className="px-6 py-3.5 text-[16px]">What&apos;s inside</PressLink>
            </div>
          </div>
          <div className="mx-auto flex w-full max-w-[380px] items-end justify-center gap-3">
            <PhoneShot eager src="/app-screens/v2/ai-home.webp" alt="SwipeFuture app: the Prompt Engineering path in the AI area" className="order-2 w-[64%] flex-none" />
            <Mascot eager name="swipey" className="pointer-events-none order-1 w-[30%] flex-none" />
          </div>
        </div>
      </section>

      {/* ---------- The keynote film ---------- */}
      <section id="film" className="scroll-mt-24 px-6 pb-20 sm:px-10 lg:pb-24" aria-labelledby="film-title">
        <div className="mx-auto grid max-w-6xl items-center gap-10 lg:grid-cols-[minmax(0,1fr)_360px] lg:gap-16">
          <div>
            <h2 id="film-title" className="text-[34px] font-extrabold leading-[1.02] tracking-[-0.025em] sm:text-[52px]" style={wide}>See it in 35 seconds.</h2>
            <p className="mt-5 max-w-lg text-[18px] leading-8 text-[#3a3a38]">
              The whole app in one short film. Byte, Coco, Scout and Lumi each show you their area. Best with the sound on.
            </p>
            <div className="mt-8 flex max-w-md items-end gap-3" aria-hidden>
              {(["byte", "coco", "scout", "lumi"] as const).map((m) => <Mascot key={m} name={m} className="w-1/4" />)}
            </div>
          </div>
          <KeynoteFilm className="mx-auto max-w-[360px]" />
        </div>
      </section>

      {/* ---------- What is already certain ---------- */}
      <section className="px-6 pb-20 sm:px-10 lg:pb-24" aria-labelledby="certain-title">
        <div className="mx-auto max-w-6xl rounded-[30px] p-7 sm:p-10" style={{ background: BLUE_TINT }}>
          <h2 id="certain-title" className="text-[30px] font-extrabold leading-[1.05] tracking-[-0.02em] sm:text-[40px]" style={wide}>What&apos;s already certain</h2>
          <ol className="mt-8 grid gap-x-10 gap-y-8 sm:grid-cols-2">
            {CERTAIN.map(([t, d], k) => (
              <li key={t} className="flex gap-4">
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl text-[17px] font-extrabold text-white" style={{ background: BLUE }}>{k + 1}</span>
                <div>
                  <h3 className="text-[19px] font-extrabold" style={wide}>{t}</h3>
                  <p className="mt-1.5 text-[16px] leading-7 text-[#3a3a38]">{d}</p>
                </div>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* ---------- The four areas ---------- */}
      <section id="areas" className="scroll-mt-24 bg-[#F6F6F4] px-6 py-20 sm:px-10 lg:py-24" aria-labelledby="areas-title">
        <div className="mx-auto max-w-6xl">
          <h2 id="areas-title" className="text-[30px] font-extrabold leading-[1.05] tracking-[-0.02em] sm:text-[40px]" style={wide}>Four areas in one app</h2>
          <p className="mt-4 max-w-2xl text-[17px] leading-8 text-[#3a3a38]">Each area has its own color, its own tracks and its own mascot. Your account, streak and plan are shared.</p>
          <div className="mt-10 grid gap-5 md:grid-cols-2">
            {AREAS.map((a) => (
              <article key={a.slug} className="relative overflow-hidden rounded-[26px] p-6 sm:p-8" style={{ background: a.look }}>
                <div className="relative z-10 max-w-[72%]">
                  <span className="inline-block rounded-lg px-2.5 py-1 text-[14px] font-bold" style={{ background: "#fff", color: a.dark }}>{a.tracks.length} tracks with {a.host}</span>
                  <h3 className="mt-4 text-[28px] font-extrabold leading-none" style={wide}>{a.name}</h3>
                  <p className="mt-3 text-[16px] leading-7 text-[#3a3a38]">{a.intro}</p>
                </div>
                <ul className="relative z-10 mt-5 flex flex-wrap gap-2">
                  {a.tracks.map((t) => (
                    <li key={t} className="rounded-lg px-2.5 py-1 text-[13px] font-semibold" style={{ background: "#fff", color: INK }}>{t}</li>
                  ))}
                </ul>
                <Mascot name={AREA_MASCOT[a.slug]} className="pointer-events-none absolute right-3 top-4 w-[24%] max-w-[120px]" />
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* ---------- Inside the app ---------- */}
      <section className="px-6 py-20 sm:px-10 lg:py-24">
        <div className="mx-auto max-w-6xl">
          <h2 className="text-[30px] font-extrabold leading-[1.05] tracking-[-0.02em] sm:text-[40px]" style={wide}>Also inside</h2>
          <div className="mt-10 grid grid-cols-2 gap-4 sm:gap-6 lg:grid-cols-4">
            {SCREENS.map(([file, what]) => (
              <PhoneShot key={file} src={`/app-screens/v2/${file}.webp`} alt={`SwipeFuture app: ${what}`} />
            ))}
          </div>
          <dl className="mt-14 grid gap-x-10 gap-y-8 sm:grid-cols-2 lg:grid-cols-4">
            {INSIDE.map(([t, d]) => (
              <div key={t} className="border-t-4 pt-4" style={{ borderColor: BLUE }}>
                <dt className="text-[18px] font-extrabold" style={wide}>{t}</dt>
                <dd className="mt-2 text-[15px] leading-7" style={{ color: MUTED }}>{d}</dd>
              </div>
            ))}
          </dl>
        </div>
      </section>

      {/* ---------- Plans + notes ---------- */}
      <section className="bg-[#F6F6F4] px-6 py-20 sm:px-10 lg:py-24" aria-label="Plans">
        <div className="mx-auto max-w-6xl">
          {/* the "not a recommendation to buy" banner now lives inside AppPlans */}
          <AppPlans headingLevel="h2" />
        </div>
      </section>

      <section className="px-6 py-16 sm:px-10">
        <div className="mx-auto max-w-6xl border-t-2 border-[#ececea] pt-8 text-[15px] leading-7" style={{ color: MUTED }}>
          <p>
            This page describes the SwipeFuture app before its release. It makes no promises about results, and features can change
            before and after the release. The legal details are in the{" "}
            <Link href="/privacy-policy-apps" className="font-bold text-[#121212] underline decoration-2 underline-offset-4">App Privacy Policy</Link>, the <Link href="/terms-apps" className="font-bold text-[#121212] underline decoration-2 underline-offset-4">Terms of Use</Link>{" "}
            and in{" "}
            <a href={EULA} target="_blank" rel="noopener noreferrer" className="font-bold text-[#121212] underline decoration-2 underline-offset-4">Apple&apos;s terms for apps</a>.
            Questions? <Link href="/contact" className="font-bold text-[#121212] underline decoration-2 underline-offset-4">Contact us</Link>.
          </p>
        </div>
      </section>
    </main>
  );
}

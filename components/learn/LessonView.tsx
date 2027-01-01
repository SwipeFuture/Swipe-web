import Link from "next/link";
import type { ReactNode } from "react";
import { THEMES } from "@/components/tools/themes";
import Mascot, { AREA_MASCOT } from "@/components/home/Mascot";
import JsonLd from "@/components/seo/JsonLd";
import AdviceNote from "@/components/learn/AdviceNote";
import { SITE_UPDATED, SITE_UPDATED_LABEL, SITE_URL } from "@/lib/site";
import { TOOL_AREAS } from "@/lib/tools-catalog";
import { SETUP_SLUG, testSlug, type Chapter, type LearnApp, type Lesson, type Level, type Track } from "@/lib/learn";
import BlockView from "./Pages";
import { areaVars, Card, FOCUS } from "./rich";
import SetupGuide from "./SetupGuide";
import { QuizRunner } from "./Tasks";

// One lesson as a readable page of cards, in the look of the app. Text and code are plain
// server HTML (fully indexable); tasks and everything to press are client islands.

export default function LessonView({
  app,
  track,
  lesson,
  level,
  chapter,
  lastInChapter,
  lastInLevel,
  prev,
  next,
  position,
  total,
}: {
  app: LearnApp;
  track: Track;
  lesson: Lesson;
  level: Level;
  chapter: Chapter;
  lastInChapter: boolean;
  lastInLevel: boolean;
  prev: Lesson | null;
  next: Lesson | null;
  position: number;
  total: number;
}) {
  const t = THEMES[app.theme];
  const base = `/learn/${app.url}/${track.slug}`;
  return (
    <article className="relative overflow-hidden py-24 sm:py-32" style={areaVars(app.theme)}>
      <div className={`absolute inset-0 -z-50 ${t.pageBg}`} />
      
      <JsonLd
        data={[
          {
            "@context": "https://schema.org",
            "@type": "LearningResource",
            name: lesson.title,
            learningResourceType: "Lesson",
            educationalLevel: "Beginner",
            inLanguage: "en",
            isAccessibleForFree: true,
            dateModified: SITE_UPDATED,
            url: `${SITE_URL}${base}/${lesson.slug}`,
            // reference the full Course on the track page (it carries description + provider)
            isPartOf: { "@id": `${SITE_URL}${base}#course` },
            provider: { "@type": "Organization", "@id": `${SITE_URL}/#organization`, name: "SwipeFuture", url: SITE_URL },
            author: { "@type": "Organization", "@id": `${SITE_URL}/#organization`, name: "SwipeFuture", url: SITE_URL },
          },
          {
            "@context": "https://schema.org",
            "@type": "BreadcrumbList",
            itemListElement: [
              { "@type": "ListItem", position: 1, name: "Learn", item: `${SITE_URL}/learn` },
              { "@type": "ListItem", position: 2, name: track.track, item: `${SITE_URL}${base}` },
              { "@type": "ListItem", position: 3, name: lesson.title, item: `${SITE_URL}${base}/${lesson.slug}` },
            ],
          },
        ]}
      />
      <div className="relative mx-auto max-w-3xl px-5 sm:px-8">
        <nav className="flex flex-wrap items-center gap-2 text-xs font-semibold text-[#4A4F57] sm:text-sm">
          <Link href="/learn" className="hover:text-stone-800">Learn</Link>
          <span>/</span>
          <Link href={base} className="hover:text-stone-800">{track.track}</Link>
          <span>/</span>
          <span className="text-[#4A4F57]">Level {level.number}</span>
        </nav>

        <header className="mt-8">
          <span className={`inline-flex items-center rounded-lg bg-white px-2.5 py-1 text-[14px] font-bold ${t.accentText}`}>
            {chapter.title} · Lesson {position} of {total}
          </span>
          <h1 className="mt-5 text-[32px] font-black leading-[1.1] tracking-tight text-black [overflow-wrap:anywhere] sm:text-5xl">{lesson.title}</h1>
          <p className="mt-3 text-sm text-[#4A4F57]">
            A free lesson from {app.name} · {track.track}, level {level.number} · updated {SITE_UPDATED_LABEL}
          </p>
          <p className="mt-1 text-xs text-[#4A4F57]">
            By the SwipeFuture team, founded by Colin ·{" "}
            <Link href="/about#how-we-make-lessons" className="underline-offset-2 hover:underline">
              how we make lessons
            </Link>
          </p>
          <div className="mt-5 h-1.5 overflow-hidden rounded-full bg-white">
            <div className={`h-full rounded-full ${t.bar}`} style={{ width: `${(position / total) * 100}%` }} />
          </div>
        </header>

        <div className="mt-10 space-y-5 sm:space-y-6">
          {position === 1 && level.setup && (
            <Link href={`${base}/${SETUP_SLUG}`} className={`block rounded-[22px] bg-white p-5 text-[16px] font-semibold leading-7 text-[#121212] ${FOCUS}`}>
              Want to write {track.track} on your own device? <span className="underline decoration-2 underline-offset-4">Open the setup guide</span>
            </Link>
          )}
          {lesson.blocks.map((b, i) => (
            <BlockView key={i} block={b} area={app.theme} track={track.slug} />
          ))}
        </div>

        {lastInChapter && chapter.quiz && (
          <div className="mt-14">
            <QuizRunner quiz={chapter.quiz} label="Chapter quiz" track={track.slug} />
          </div>
        )}
        {lastInLevel && level.test && (
          <Link href={`${base}/${testSlug(level.number)}`} className={`mt-8 block rounded-[22px] bg-white p-5 ${FOCUS}`}>
            <span className="text-[14px] font-semibold text-[#4A4F57]">Finished level {level.number}?</span>
            <span className="mt-1 block text-[17px] font-bold text-[#121212] underline decoration-2 underline-offset-4">Take the level test ({level.test.questions.length} tasks)</span>
          </Link>
        )}

        {(app.theme === "finance" || app.theme === "growth") && <AdviceNote area={app.theme} className="mt-10" />}

        <div className="mt-12 grid grid-cols-1 gap-3 sm:grid-cols-2">
          {prev ? (
            <Link href={`${base}/${prev.slug}`} className="rounded-[22px] bg-white p-5 transition-all">
              <span className="text-xs font-semibold text-[#4A4F57]">← Previous</span>
              <div className="mt-1 font-bold text-stone-800">{prev.title}</div>
            </Link>
          ) : (
            <span />
          )}
          {next ? (
            <Link href={`${base}/${next.slug}`} className={`rounded-[22px] p-5 text-right transition-all ${t.button}`}>
              <span className="text-xs font-semibold opacity-70">Next lesson →</span>
              <div className="mt-1 font-bold">{next.title}</div>
            </Link>
          ) : (
            <Link href={base} className={`rounded-[22px] p-5 text-right ${t.button}`}>
              <span className="text-xs font-semibold opacity-70">You finished the free levels</span>
              <div className="mt-1 font-bold">Back to {track.track} →</div>
            </Link>
          )}
        </div>

        {(() => {
          const area = TOOL_AREAS.find((a) => a.key === app.data);
          if (!area) return null;
          return (
            <div className="mt-14">
              <h2 className="text-sm font-bold  text-[#4A4F57]">Free {area.label.toLowerCase()} tools</h2>
              <div className="mt-4 flex flex-wrap gap-2.5">
                {area.tools.slice(0, 5).map((tool) => (
                  <Link key={tool.href} href={tool.href} className="rounded-xl bg-white px-4 py-2 text-sm font-semibold text-stone-700 transition-all">
                    {tool.title}
                  </Link>
                ))}
                <Link href="/advisor" className="rounded-xl bg-white px-4 py-2 text-sm font-semibold text-stone-700">
                  Learning Advisor
                </Link>
              </div>
            </div>
          );
        })()}

      </div>
    </article>
  );
}

// Frame for the pages around the lessons: setup guide and level tests.
function ExtraPage({ app, track, crumb, title, intro, slug, children }: { app: LearnApp; track: Track; crumb: string; title: string; intro: string; slug: string; children: ReactNode }) {
  const t = THEMES[app.theme];
  const base = `/learn/${app.url}/${track.slug}`;
  return (
    <article className="relative overflow-hidden py-24 sm:py-32" style={areaVars(app.theme)}>
      <div className={`absolute inset-0 -z-50 ${t.pageBg}`} />
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "BreadcrumbList",
          itemListElement: [
            { "@type": "ListItem", position: 1, name: "Learn", item: `${SITE_URL}/learn` },
            { "@type": "ListItem", position: 2, name: track.track, item: `${SITE_URL}${base}` },
            { "@type": "ListItem", position: 3, name: crumb, item: `${SITE_URL}${base}/${slug}` },
          ],
        }}
      />
      <div className="relative mx-auto max-w-3xl px-5 sm:px-8">
        <nav className="flex flex-wrap items-center gap-2 text-xs font-semibold text-[#4A4F57] sm:text-sm">
          <Link href="/learn" className="hover:text-stone-800">Learn</Link>
          <span>/</span>
          <Link href={base} className="hover:text-stone-800">{track.track}</Link>
          <span>/</span>
          <span>{crumb}</span>
        </nav>
        <header className="mt-8">
          <h1 className="text-[32px] font-black leading-[1.1] tracking-tight text-black [overflow-wrap:anywhere] sm:text-5xl">{title}</h1>
          <p className="mt-4 max-w-2xl text-[17px] leading-8 text-[#3a3a38]">{intro}</p>
        </header>
        <div className="mt-10">{children}</div>
        {(app.theme === "finance" || app.theme === "growth") && <AdviceNote area={app.theme} className="mt-10" />}
        <Link href={base} className={`mt-12 inline-block rounded-xl px-7 py-3.5 text-[16px] font-bold ${t.button}`}>Back to {track.track}</Link>
      </div>
    </article>
  );
}

export function SetupView({ app, track, level }: { app: LearnApp; track: Track; level: Level }) {
  if (!level.setup) return null;
  return (
    <ExtraPage
      app={app}
      track={track}
      slug={SETUP_SLUG}
      crumb="Setup guide"
      title={level.setup.title}
      intro={`Want to write ${track.track} on your own device? Theo shows you how, one step at a time. It’s optional: the lessons here work without any setup.`}
    >
      <SetupGuide setup={level.setup} />
    </ExtraPage>
  );
}

export function LevelTestView({ app, track, level }: { app: LearnApp; track: Track; level: Level }) {
  if (!level.test) return null;
  const { bonus } = level;
  return (
    <ExtraPage
      app={app}
      track={track}
      slug={testSlug(level.number)}
      crumb={`Level ${level.number} test`}
      title={`${track.track} level ${level.number} test`}
      intro={`${level.test.questions.length} tasks about everything in level ${level.number}. No account needed, and you can take it as often as you like.`}
    >
      <QuizRunner quiz={level.test} label="Level test" track={track.slug} />
      {bonus && (
        <section className="mt-14">
          <div className="flex items-end gap-4">
            <div className="min-w-0 flex-1">
              <p className="text-[15px] font-bold text-[var(--deep)]">Bonus project</p>
              <h2 className="mt-1 text-[22px] font-black leading-tight tracking-tight text-[#121212] [overflow-wrap:anywhere] sm:text-3xl">{bonus.title}</h2>
              <p className="mt-2 text-[16px] leading-7 text-[#4A4F57]">{bonus.intro || "A fun way to use what you’ve learned so far. It’s optional: pick the idea you like most and take all the time you want."}</p>
            </div>
            <Mascot name={AREA_MASCOT[app.theme]} className="w-20 flex-none sm:w-24" />
          </div>
          <ol className="mt-6 space-y-4">
            {bonus.ideas.map((idea, i) => (
              <li key={i}>
                <Card>
                  <h3 className="flex items-start gap-3 text-[19px] font-extrabold leading-7 text-[#121212]">
                    <span aria-hidden className="flex h-7 w-7 flex-none items-center justify-center rounded-full bg-[var(--soft)] text-[14px]">{i + 1}</span>
                    <span className="min-w-0">{idea.title}</span>
                  </h3>
                  <p className="mt-2 text-[16px] leading-7 text-[#3a3a38]">{idea.description}</p>
                </Card>
              </li>
            ))}
          </ol>
        </section>
      )}
    </ExtraPage>
  );
}

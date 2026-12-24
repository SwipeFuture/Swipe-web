import Link from "next/link";
import type { ReactNode } from "react";
import { THEMES } from "@/components/tools/themes";
import Mascot from "@/components/home/Mascot";
import JsonLd from "@/components/seo/JsonLd";
import AdviceNote from "@/components/learn/AdviceNote";
import { SITE_UPDATED, SITE_UPDATED_LABEL, SITE_URL } from "@/lib/site";
import { TOOL_AREAS } from "@/lib/tools-catalog";
import type { Block, Chapter, Highlight, LearnApp, Lesson, Track } from "@/lib/learn";
import { ChapterQuiz, PracticeCard } from "./Exercise";

// One lesson as a readable page of app-style cards. Text and code are plain server
// HTML (fully indexable); the practice questions are small client islands.

const HL: Record<string, string> = {
  green: "bg-emerald-100/80 text-emerald-800",
  blue: "bg-sky-100/80 text-sky-800",
  violet: "bg-violet-100/80 text-violet-800",
  yellow: "bg-amber-100/80 text-amber-800",
  orange: "bg-orange-100/80 text-orange-800",
};

function withHighlights(text: string, highlights: Highlight[] = []): ReactNode[] {
  let parts: ReactNode[] = [text];
  highlights.forEach((h, hi) => {
    const next: ReactNode[] = [];
    let done = false;
    for (const p of parts) {
      if (done || typeof p !== "string") {
        next.push(p);
        continue;
      }
      const at = p.indexOf(h.text);
      if (at < 0) {
        next.push(p);
        continue;
      }
      next.push(p.slice(0, at));
      next.push(
        <mark key={`h${hi}`} className={`rounded-md px-1 py-0.5 font-semibold ${HL[h.color] ?? HL.green}`}>
          {h.text}
        </mark>
      );
      next.push(p.slice(at + h.text.length));
      done = true;
    }
    parts = next;
  });
  return parts;
}

// Swipey in the colour of the area, his line as plain text next to him (like in the app)
type Area = "coding" | "finance" | "growth" | "ai";
function Swipey({ text, area }: { text: string; area: Area }) {
  return (
    <div className="mb-4 flex items-center gap-3">
      <Mascot name={`swipey-${area}`} className="w-14 flex-none" />
      <p className="text-[15px] font-semibold leading-6 text-[#4A4F57]">{text}</p>
    </div>
  );
}

function CodeBox({ code, caption }: { code: string; caption?: string }) {
  return (
    <figure className="mt-5">
      <pre className="overflow-x-auto rounded-2xl bg-[#0f1115] p-4 font-mono text-[13px] leading-6 text-stone-100 sm:p-5 sm:text-sm">{code}</pre>
      {caption && <figcaption className="mt-2 text-xs leading-5 text-[#4A4F57] sm:text-sm">{caption}</figcaption>}
    </figure>
  );
}

function BlockView({ block, area }: { block: Block; area: Area }) {
  if (block.type === "text") {
    return (
      <div className="rounded-[28px] bg-white p-6 sm:p-8">
        {block.robotComment && <Swipey text={block.robotComment} area={area} />}
        <p className="text-base leading-8 text-stone-700 sm:text-lg sm:leading-9">{withHighlights(block.body, block.highlights)}</p>
        {block.code && <CodeBox code={block.code.code} caption={block.code.caption} />}
      </div>
    );
  }
  if (block.type === "code") {
    return (
      <div className="rounded-[28px] bg-white p-6 sm:p-8">
        {block.robotComment && <Swipey text={block.robotComment} area={area} />}
        <CodeBox code={block.code} caption={block.caption} />
      </div>
    );
  }
  return <PracticeCard block={block} />;
}

export default function LessonView({
  app,
  track,
  lesson,
  level,
  chapter,
  lastInChapter,
  prev,
  next,
  position,
  total,
}: {
  app: LearnApp;
  track: Track;
  lesson: Lesson;
  level: number;
  chapter: Chapter;
  lastInChapter: boolean;
  prev: Lesson | null;
  next: Lesson | null;
  position: number;
  total: number;
}) {
  const t = THEMES[app.theme];
  const base = `/learn/${app.url}/${track.slug}`;
  const practice = chapter.quiz?.questions.filter((q) => q.type !== "text" && q.type !== "code") ?? [];
  return (
    <article className="relative overflow-hidden py-24 sm:py-32">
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
          <span className="text-[#4A4F57]">Level {level}</span>
        </nav>

        <header className="mt-8">
          <span className={`inline-flex items-center rounded-lg bg-white px-2.5 py-1 text-[14px] font-bold ${t.accentText}`}>
            {chapter.title} · Lesson {position} of {total}
          </span>
          <h1 className="mt-5 text-4xl font-black tracking-tight text-black sm:text-5xl">{lesson.title}</h1>
          <p className="mt-3 text-sm text-[#4A4F57]">
            A free lesson from {app.name} · {track.track}, level {level} · updated {SITE_UPDATED_LABEL}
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
          {lesson.blocks.map((b, i) => (
            <BlockView key={i} block={b} area={app.theme} />
          ))}
        </div>

        {lastInChapter && chapter.quiz && practice.length > 0 && (
          <div className="mt-14">
            <ChapterQuiz title={chapter.quiz.title} questions={practice as never} />
          </div>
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
              <span className="text-xs font-semibold opacity-70">You finished the free levels 🎉</span>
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
                  🧭 Learning Advisor
                </Link>
              </div>
            </div>
          );
        })()}

      </div>
    </article>
  );
}

import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import JsonLd from "@/components/seo/JsonLd";
import { THEMES } from "@/components/tools/themes";
import { LEARN_APPS, appByUrl, flatLessons, getTrack, lessonDescription, SETUP_SLUG, testSlug, tracksOf } from "@/lib/learn";
import { SITE_URL } from "@/lib/site";

type Params = { app: string; track: string };

export const dynamicParams = false;

export function generateStaticParams() {
  return LEARN_APPS.flatMap((a) => tracksOf(a).map((t) => ({ app: a.url, track: t.slug })));
}

export async function generateMetadata({ params }: { params: Promise<Params> }): Promise<Metadata> {
  const p = await params;
  const app = appByUrl(p.app);
  const track = app && getTrack(app, p.track);
  if (!app || !track) return {};
  const n = flatLessons(track).length;
  return {
    alternates: { canonical: `/learn/${app.url}/${track.slug}` },
    title: [`Learn ${track.track} — ${n} Free Beginner Lessons | ${app.name}`, `Learn ${track.track} — ${n} Free Lessons | SwipeFuture`, `${track.track} — Free Lessons | SwipeFuture`].find((v) => v.length <= 60) ?? `${track.track} | SwipeFuture`,
    description: `Learn ${track.track} for free: ${n} short beginner lessons with real examples, interactive tasks and a quiz after every chapter.`,
  };
}

export default async function TrackPage({ params }: { params: Promise<Params> }) {
  const p = await params;
  const app = appByUrl(p.app);
  const track = app && getTrack(app, p.track);
  if (!app || !track) notFound();
  const t = THEMES[app.theme];
  const lessons = flatLessons(track);
  const base = `/learn/${app.url}/${track.slug}`;
  const first = lessons[0]?.lesson;

  return (
    <section className="relative overflow-hidden py-24 sm:py-32">
      <div className={`absolute inset-0 -z-50 ${t.pageBg}`} />
      
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "BreadcrumbList",
          itemListElement: [
            { "@type": "ListItem", position: 1, name: "Learn", item: `${SITE_URL}/learn` },
            { "@type": "ListItem", position: 2, name: track.track, item: `${SITE_URL}${base}` },
          ],
        }}
      />
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "Course",
          "@id": `${SITE_URL}${base}#course`,
          name: `${track.track} for Beginners`,
          description: first ? lessonDescription(first, track) : `Learn ${track.track} with SwipeFuture.`,
          url: `${SITE_URL}${base}`,
          isAccessibleForFree: true,
          inLanguage: "en",
          provider: { "@type": "Organization", name: "SwipeFuture", url: SITE_URL },
          hasCourseInstance: { "@type": "CourseInstance", courseMode: "online", courseWorkload: `PT${Math.max(1, Math.round(lessons.length * 5))}M` },
          offers: { "@type": "Offer", price: "0", priceCurrency: "USD", category: "Free" },
        }}
      />
      <div className="relative mx-auto max-w-4xl px-5 sm:px-8">
        <nav className="flex items-center gap-2 text-xs font-semibold text-[#4A4F57] sm:text-sm">
          <Link href="/learn" className="hover:text-stone-800">Learn</Link>
          <span>/</span>
          <span className="text-[#4A4F57]">{app.area}</span>
        </nav>

        <header className="mt-8 text-center">
          <span className={`inline-flex items-center rounded-lg bg-white px-2.5 py-1 text-[14px] font-bold ${t.accentText}`}>{app.name} · free lessons</span>
          <h1 className="mt-5 text-4xl font-black tracking-tight text-black [overflow-wrap:anywhere] sm:text-6xl">
            Learn <span className={`${t.gradientText} bg-clip-text text-transparent`}>{track.track}</span>
          </h1>
          <p className="mx-auto mt-5 max-w-2xl text-base leading-7 text-[#4A4F57] sm:text-lg">
            {lessons.length} short lessons from the first two levels of the {track.track} track — real examples, tasks that explain every mistake and a quiz after every chapter.
          </p>
          {first && (
            <Link href={`${base}/${first.slug}`} className={`mt-8 inline-flex rounded-xl px-8 py-4 text-sm font-semibold transition-all sm:text-base ${t.button}`}>
              Start with “{first.title}” →
            </Link>
          )}
          {track.levels.some((l) => l.setup) && (
            <p className="mt-5 text-[15px] font-semibold text-[#3a3a38]">
              <Link href={`${base}/${SETUP_SLUG}`} className="underline decoration-2 underline-offset-4">Set up {track.track} on your own device</Link>
            </p>
          )}
        </header>

        <div className="mt-16 space-y-10">
          {track.levels.map((lv) => (
            <div key={lv.number}>
              <h2 className="text-xl font-black tracking-tight text-stone-900 sm:text-2xl">Level {lv.number}</h2>
              <div className="mt-5 space-y-5">
                {lv.chapters.map((ch) => (
                  <div key={ch.title} className="rounded-[28px] bg-white p-6 sm:p-8">
                    <h3 className="text-base font-bold text-stone-800 sm:text-lg">{ch.title}</h3>
                    <ol className="mt-4 space-y-2">
                      {ch.lessons.map((l) => {
                        const n = lessons.findIndex((x) => x.lesson === l) + 1;
                        return (
                          <li key={l.slug}>
                            <Link href={`${base}/${l.slug}`} className="group flex items-center gap-4 rounded-2xl px-3 py-2.5 transition-colors hover:bg-white">
                              <span className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-xs font-bold ${t.chip} border`}>{n}</span>
                              <span className="flex-1 text-sm font-semibold text-stone-700 sm:text-base">{l.title}</span>
                              <span className="text-stone-300 transition-transform group-hover:translate-x-1">→</span>
                            </Link>
                          </li>
                        );
                      })}
                    </ol>
                    {ch.quiz && <p className="mt-3 pl-3 text-xs font-semibold text-[#4A4F57]">+ chapter quiz ({ch.quiz.questions.length} tasks) at the end</p>}
                  </div>
                ))}
                {lv.test && (
                  <Link href={`${base}/${testSlug(lv.number)}`} className="block rounded-[28px] bg-white p-6 sm:p-8">
                    <span className="text-base font-bold text-stone-800 underline decoration-2 underline-offset-4 sm:text-lg">Level {lv.number} test</span>
                    <span className="mt-1 block text-[15px] leading-6 text-[#4A4F57]">{lv.test.questions.length} tasks about the whole level{lv.bonus ? `, and the bonus project “${lv.bonus.title.replace(/^Mini Project: /, "")}”` : ""}</span>
                  </Link>
                )}
              </div>
            </div>
          ))}
        </div>

      </div>
    </section>
  );
}

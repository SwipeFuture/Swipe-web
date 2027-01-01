import type { Metadata } from "next";
import { notFound } from "next/navigation";
import LessonView, { LevelTestView, SetupView } from "@/components/learn/LessonView";
import { allExtraParams, allLessonParams, appByUrl, extraPages, flatLessons, getTrack, lessonDescription } from "@/lib/learn";

type Params = { app: string; track: string; lesson: string };

export const dynamicParams = false;

// Longest variant that still fits Google's title width (~65 characters).
// Google shows ~60 characters of a title; take the most descriptive variant that fits.
const pickTitle = (variants: string[]) => variants.find((v) => v.length <= 60) ?? variants[variants.length - 1];

export function generateStaticParams() {
  return [...allLessonParams(), ...allExtraParams()];
}

// the setup guide or a level test of the track
function loadExtra(p: Params) {
  const app = appByUrl(p.app);
  const track = app && getTrack(app, p.track);
  const page = track && extraPages(track).find((x) => x.slug === p.lesson);
  return app && track && page ? { app, track, page } : null;
}

function load(p: Params) {
  const app = appByUrl(p.app);
  const track = app && getTrack(app, p.track);
  if (!app || !track) return null;
  const list = flatLessons(track);
  const i = list.findIndex((x) => x.lesson.slug === p.lesson);
  if (i < 0) return null;
  return { app, track, list, i };
}

export async function generateMetadata({ params }: { params: Promise<Params> }): Promise<Metadata> {
  const p = await params;
  const extra = loadExtra(p);
  if (extra) {
    const { app, track, page } = extra;
    const n = page.level.number;
    return {
      alternates: { canonical: `/learn/${app.url}/${track.slug}/${page.slug}` },
      title:
        page.kind === "setup"
          ? pickTitle([`Set Up ${track.track} on Any Device | SwipeFuture`])
          : pickTitle([`${track.track} Level ${n} Test: Free Practice | SwipeFuture`, `${track.track} Level ${n} Test | SwipeFuture`, `${track.track} Level ${n} Test`]),
      description:
        page.kind === "setup"
          ? `How to set up ${track.track} on Windows, Mac, Linux, a tablet or a phone, one step at a time, up to your first program.`
          : `${page.level.test?.questions.length} free ${track.track} tasks with explanations, about ${page.level.chapters.map((c) => c.title).join(", ")}.`,
    };
  }
  const d = load(p);
  if (!d) return {};
  const { app, track, list, i } = d;
  const lesson = list[i].lesson;
  return {
    alternates: { canonical: `/learn/${app.url}/${track.slug}/${lesson.slug}` },
    title: pickTitle([
      `${lesson.title} — Free ${track.track} Lesson | ${app.name}`,
      `${lesson.title} — ${track.track} | SwipeFuture`,
      // short generic titles ("The Shape of This Track") exist in several tracks — keep the track name so titles stay unique
      ...(lesson.title.length < 30 ? [`${lesson.title} — ${track.track}`] : []),
      `${lesson.title} | SwipeFuture`,
      lesson.title,
    ]),
    description: lessonDescription(lesson, track),
    openGraph: { type: "article" },
  };
}

export default async function LessonPage({ params }: { params: Promise<Params> }) {
  const p = await params;
  const extra = loadExtra(p);
  if (extra) {
    const View = extra.page.kind === "setup" ? SetupView : LevelTestView;
    return <View app={extra.app} track={extra.track} level={extra.page.level} />;
  }
  const d = load(p);
  if (!d) notFound();
  const { app, track, list, i } = d;
  const cur = list[i];
  const level = track.levels.find((l) => l.number === cur.level)!;
  return (
    <LessonView
      app={app}
      track={track}
      lesson={cur.lesson}
      level={level}
      chapter={cur.chapter}
      lastInChapter={cur.lastInChapter}
      lastInLevel={list[i + 1]?.level !== cur.level}
      prev={list[i - 1]?.lesson ?? null}
      next={list[i + 1]?.lesson ?? null}
      position={i + 1}
      total={list.length}
    />
  );
}

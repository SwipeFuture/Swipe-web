import fs from "node:fs";
import path from "node:path";
import type { ToolTheme } from "@/components/tools/themes";

// The public lesson library: levels 1–2 of every track, copied from the app by
// scripts/sync-lessons.mjs into content/learn/<app>/<track>.json.
// Server-only (reads files at build time). Client components import the types only.

export type Bar = { label: string; value: number; show: string; tone?: string };
export type Line = { t: string; tone?: string };
export type Message = { who?: string; t: string; me?: boolean };

// pages: something to read, watch or play with, no right or wrong
export type Hook = { type: "hook"; title: string; punch: string; show: { terminal?: Line[]; chart?: number[]; from?: string; to?: string; messages?: Message[]; bars?: Bar[] } };
export type Guess = { type: "guess"; title: string; options: { text: string; reply: string }[] };
export type Explain = {
  type: "explain"; title: string; body?: string; notes?: { c: string; n?: string }[]; code?: string; out?: string;
  pairs?: [string, string][]; monoKeys?: boolean; bars?: Bar[]; after?: string; mascot?: string;
};
export type Steps = { type: "steps"; title: string; steps: { text: string; code?: string }[] };
export type Run = { type: "run"; title: string; runs: { label?: string; code: string; out: string; say?: string; bad?: boolean }[] };
/** slider: `states` holds every position, worked out by the sync script with the app's formula; `start` is an index */
export type Try = { type: "try"; title: string; top: number; start: number; states: { label: string; say: string; bars: Bar[] }[] };
export type Screen = {
  label?: string;
  say?: string;
  terminal?: { folder?: string; lines: { cmd?: string; out?: string; tone?: string; folder?: string }[] };
  files?: { name: string; items: { name: string; folder?: boolean; inside?: number; tone?: string; note?: string }[] };
  panel?: { name: string; rows: { a: string; b?: string; status?: "ok" | "wait" | "bad" }[]; button?: string };
  graph?: { main: string[]; branch?: { name: string; from: number; to?: number; dots: string[] } };
};
export type Preview = { type: "preview"; title: string; body?: string; after?: string; screens: Screen[] };

// tasks: scored, exactly one right answer
type TaskBase = { title: string; how?: string; help?: string; explanation: string };
export type Gaps = TaskBase & { type: "gaps"; text: string; mono?: boolean; blocks: string[]; slots: { answer: string; why: Record<string, string> }[] };
/** `items` is the right order, `why[i]` says why item i comes before item i + 1 */
export type Order = TaskBase & { type: "order"; items: string[]; mono?: boolean; why: string[] };
export type Find = TaskBase & { type: "find"; lines: string[]; wrong: number; why: (string | null)[]; fixed: string; mono?: boolean };
export type Swipe = TaskBase & { type: "swipe"; left: string; right: string; cards: { text: string; side: "left" | "right"; why: string }[]; mono?: boolean };
export type Choose = TaskBase & { type: "choose"; code?: string; quote?: string; options: { text: string; right?: boolean; why?: string }[] };

export type Page = Hook | Guess | Explain | Steps | Run | Try | Preview;
export type Task = Gaps | Order | Find | Swipe | Choose;
export type Block = Page | Task;

export type Quiz = { title: string; questions: Task[] };
export type Bonus = { title: string; intro?: string; ideas: { title: string; description: string }[] };
export type SetupStep = { say: string; title: string; body: string; code?: string; tip?: string };
export type Setup = {
  title: string;
  devices: { key: string; label: string; sub?: string; systems: { key: string; label: string; dev: string; steps: SetupStep[] }[] }[];
};
export type Lesson = { title: string; slug: string; blocks: Block[] };
export type Chapter = { title: string; lessons: Lesson[]; quiz: Quiz | null };
export type Level = { number: number; chapters: Chapter[]; setup: Setup | null; test: Quiz | null; bonus: Bonus | null };
export type Track = { app: DataApp; track: string; slug: string; levels: Level[] };

type DataApp = "coding" | "finance" | "growth" | "ai";

// URL slug → data folder, display name, theme.
export const LEARN_APPS = [
  { url: "coding", data: "coding", name: "Coding", area: "Coding", theme: "coding", blurb: "Programming from your first line of code — 9 languages plus a shipping track." },
  { url: "finance", data: "finance", name: "Finance", area: "Finance", theme: "finance", blurb: "Money, investing, credit, taxes and more — the money skills school skips." },
  { url: "personal-growth", data: "growth", name: "Personal Growth", area: "Personal Growth", theme: "growth", blurb: "Habits, focus, mindset, sleep and relationships — practical lessons for real life." },
  { url: "ai", data: "ai", name: "AI", area: "AI", theme: "ai", blurb: "How AI really works, how to prompt it well and how to build with it." },
] as const satisfies readonly { url: string; data: DataApp; name: string; area: string; theme: ToolTheme; blurb: string }[];

export type LearnApp = (typeof LEARN_APPS)[number];

const DIR = path.join(process.cwd(), "content", "learn");

export const appByUrl = (url: string) => LEARN_APPS.find((a) => a.url === url);

type IndexEntry = { app: DataApp; track: string; slug: string; lessons: number };
export function learnIndex(): IndexEntry[] {
  return JSON.parse(fs.readFileSync(path.join(DIR, "index.json"), "utf8"));
}

const cache = new Map<string, Track>();
export function getTrack(app: LearnApp, slug: string): Track | null {
  const key = `${app.data}/${slug}`;
  if (cache.has(key)) return cache.get(key)!;
  const file = path.join(DIR, app.data, `${slug}.json`);
  if (!fs.existsSync(file)) return null;
  const t = JSON.parse(fs.readFileSync(file, "utf8")) as Track;
  cache.set(key, t);
  return t;
}

export function tracksOf(app: LearnApp) {
  return learnIndex().filter((e) => e.app === app.data);
}

// Flat, ordered lesson list of a track with chapter info — for prev/next and quizzes.
export function flatLessons(track: Track) {
  const out: { lesson: Lesson; level: number; chapter: Chapter; chapterIndex: number; lastInChapter: boolean }[] = [];
  track.levels.forEach((lv) =>
    lv.chapters.forEach((ch, ci) =>
      ch.lessons.forEach((l, i) => out.push({ lesson: l, level: lv.number, chapter: ch, chapterIndex: ci, lastInChapter: i === ch.lessons.length - 1 }))
    )
  );
  return out;
}

// Levels 3+ (titles only) from the full app outline, to show what the app adds.
export function laterLevels(app: LearnApp, trackName: string) {
  const file = path.join(process.cwd(), "public", "app-tracks", `${app.data}.json`);
  if (!fs.existsSync(file)) return [];
  const all = JSON.parse(fs.readFileSync(file, "utf8")) as Record<string, { number: number; chapters: { title: string; lessons: string[] }[] }[]>;
  return (all[trackName] ?? []).filter((l) => l.number > 2);
}

const plain = (t: string) => t.replace(/\*\*|`/g, "").replace(/\s+/g, " ").trim();
const clip = (t: string) => (t.length > 155 ? t.slice(0, 152).replace(/\s+\S*$/, "") + "…" : t);

// The lesson's own first sentences, for search results.
export function lessonDescription(lesson: Lesson, track: Track) {
  const texts = lesson.blocks.flatMap((b) => (b.type === "explain" ? [b.body, b.after] : [])).filter((t): t is string => !!t)
    // a last sentence that introduces a list ("It has three parts:") makes no sense without it
    .map((t) => plain(t).replace(/[^.!?]*:$/, "").trim()).filter(Boolean);
  let text = "";
  for (const t of texts) {
    if (text.length >= 90) break;
    text = text ? `${text} ${t}` : t;
  }
  return clip(text || `${lesson.title}: a free ${track.track} lesson from SwipeFuture.`);
}

// Pages of a track besides its lessons: the setup guide and the level tests (with the bonus project).
export const testSlug = (level: number) => `level-${level}-test`;
export const SETUP_SLUG = "setup";
export function extraPages(track: Track) {
  return track.levels.flatMap((l) => [
    ...(l.setup ? [{ slug: SETUP_SLUG, level: l, kind: "setup" as const }] : []),
    ...(l.test ? [{ slug: testSlug(l.number), level: l, kind: "test" as const }] : []),
  ]);
}

export function allExtraParams() {
  return LEARN_APPS.flatMap((app) =>
    tracksOf(app).flatMap((e) => {
      const t = getTrack(app, e.slug);
      return t ? extraPages(t).map((x) => ({ app: app.url, track: t.slug, lesson: x.slug })) : [];
    })
  );
}

export function allLessonParams() {
  return LEARN_APPS.flatMap((app) =>
    tracksOf(app).flatMap((e) => {
      const t = getTrack(app, e.slug);
      return t ? flatLessons(t).map((x) => ({ app: app.url, track: t.slug, lesson: x.lesson.slug })) : [];
    })
  );
}

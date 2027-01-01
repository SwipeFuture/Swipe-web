// Copies levels 1 and 2 of every track from the SwipeFuture app into content/learn.
//
//   node scripts/sync-lessons.mjs            write content/learn
//   node scripts/sync-lessons.mjs --check    only compare: is content/learn up to date?
//   SWIPE_APP=<folder> node scripts/…        app folder, if it is not ../../swipeapps/Swipeapp
//
// The app's text is the source of truth: nothing is rewritten here. The script only
//  - turns the slider pages ("try") into a table, because their formulas are functions,
//  - plays the setup guides once per device and system, for the same reason.
// It stops with an error when the app uses a page type or a field it does not know,
// so nothing can get lost without anybody noticing. No packages needed (Node 22.15+).
import fs from "node:fs";
import { registerHooks } from "node:module";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const APP = path.resolve(process.env.SWIPE_APP ?? path.join(ROOT, "..", "..", "swipeapps", "Swipeapp"));
const OUT = path.join(ROOT, "content", "learn");
const FREE_LEVELS = [1, 2];
const CHECK = process.argv.includes("--check");

// The app is bundled by Metro: imports without file endings, ES modules without "type": "module".
registerHooks({
  resolve(spec, ctx, next) {
    if (spec.startsWith(".") && ctx.parentURL) {
      const base = path.resolve(path.dirname(fileURLToPath(ctx.parentURL)), spec);
      const hit = [base, `${base}.js`, path.join(base, "index.js")].find((f) => fs.existsSync(f) && fs.statSync(f).isFile());
      if (hit) return { url: pathToFileURL(hit).href, shortCircuit: true };
    }
    return next(spec, ctx);
  },
  load(url, ctx, next) {
    if (url.startsWith("file:") && url.endsWith(".js")) return { format: "module", source: fs.readFileSync(fileURLToPath(url), "utf8"), shortCircuit: true };
    return next(url, ctx);
  },
});
const load = (file) => import(pathToFileURL(path.join(APP, file)).href);

// Same rule as always, so the lesson addresses stay the same ("doesn't" → "doesn-t").
const slugify = (s) =>
  s.toLowerCase().replace(/\+\+/g, "pp").replace(/#/g, "sharp").replace(/&/g, "and").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");

// ------------------------------------------------------------------ known fields
const TASK = ["type", "title", "how", "help", "explanation"];
const FIELDS = {
  hook: ["type", "title", "show", "punch"],
  guess: ["type", "title", "options"],
  explain: ["type", "title", "body", "notes", "code", "out", "pairs", "monoKeys", "bars", "after", "mascot"],
  steps: ["type", "title", "steps"],
  run: ["type", "title", "runs"],
  try: ["type", "title", "min", "max", "step", "start", "top", "label", "view"],
  preview: ["type", "title", "body", "after", "screens"],
  gaps: [...TASK, "text", "mono", "blocks", "slots"],
  order: [...TASK, "items", "mono", "why"],
  find: [...TASK, "lines", "wrong", "why", "fixed", "mono"],
  swipe: [...TASK, "left", "right", "cards", "mono"],
  choose: [...TASK, "code", "quote", "options"],
};
const INNER = {
  "hook.show": ["terminal", "chart", "from", "to", "messages", "bars"],
  "hook.show.terminal": ["t", "tone"],
  "hook.show.messages": ["who", "t", "me"],
  "hook.show.bars": ["label", "value", "show", "tone"],
  "guess.options": ["text", "reply"],
  "explain.notes": ["c", "n"],
  "explain.bars": ["label", "value", "show", "tone"],
  "steps.steps": ["text", "code"],
  "run.runs": ["label", "code", "out", "say", "bad"],
  "try.view": ["bars", "say"],
  "try.view.bars": ["label", "value", "show", "tone"],
  "preview.screens": ["label", "say", "terminal", "files", "graph", "panel"],
  "preview.screens.terminal": ["folder", "lines"],
  "preview.screens.terminal.lines": ["cmd", "out", "tone", "folder"],
  "preview.screens.files": ["name", "items"],
  "preview.screens.files.items": ["name", "folder", "inside", "tone", "note"],
  "preview.screens.panel": ["name", "rows", "button"],
  "preview.screens.panel.rows": ["a", "b", "status"],
  "preview.screens.graph": ["main", "branch"],
  "preview.screens.graph.branch": ["name", "from", "to", "dots"],
  "gaps.slots": ["answer", "why"],
  "swipe.cards": ["text", "side", "why"],
  "choose.options": ["text", "right", "why"],
};
function checkFields(value, allowed, where) {
  for (const k of Object.keys(value)) if (!allowed.includes(k)) throw new Error(`${where}: unknown field "${k}". Teach the website to show it first.`);
}
function checkInner(value, key, where) {
  for (const item of Array.isArray(value) ? value : [value]) {
    if (!item || typeof item !== "object" || Array.isArray(item)) continue;
    if (!INNER[key]) continue;
    checkFields(item, INNER[key], `${where} › ${key}`);
    for (const k of Object.keys(item)) checkInner(item[k], `${key}.${k}`, where);
  }
}

// ------------------------------------------------------------------ blocks
function block(b, where) {
  const at = `${where} › ${b.type}: ${b.title}`;
  if (!FIELDS[b.type]) throw new Error(`${at}: unknown page type. Teach the website to show it first.`);
  checkFields(b, FIELDS[b.type], at);
  let out = b;
  if (b.type === "try") {
    // every position of the slider, worked out with the app's own formula
    const { label, view, step, start, ...rest } = b;
    const last = Math.round((b.max - b.min) / step);
    const states = Array.from({ length: last + 1 }, (_, i) => Math.min(b.max, b.min + i * step)).map((v) => ({ label: label(v), ...view(v) }));
    states.forEach((s) => checkInner({ bars: s.bars, say: s.say }, "try.view", at));
    out = { ...rest, step, start: Math.round((start - b.min) / step), states };
  }
  for (const k of Object.keys(b)) checkInner(b[k], `${b.type}.${k}`, at);
  check(b, at);
  return out;
}
// a task whose answer cannot be found would be broken on the website
function check(b, at) {
  const fail = (msg) => {
    throw new Error(`${at}: ${msg}`);
  };
  if (b.type === "choose" && b.options.filter((o) => o.right).length !== 1) fail("needs exactly one right option");
  if (b.type === "find" && !(b.wrong >= 0 && b.wrong < b.lines.length)) fail("the wrong line does not exist");
  if (b.type === "swipe" && b.cards.some((c) => c.side !== "left" && c.side !== "right")) fail("a card has no side");
  if (b.type === "gaps") b.slots.forEach((s, i) => (b.blocks.includes(s.answer) && b.text.includes(`[[${i}]]`)) || fail(`gap ${i + 1} cannot be solved`));
  if (b.type === "order" && b.why.length !== b.items.length - 1) fail("a reason is missing");
}

// The setup guide is a small program in the app: play it once per device and system.
function setup(intro, where) {
  if (!intro) return null;
  if (!intro.guide) throw new Error(`${where}: setup guide without "guide"`);
  const { devices, systems, steps } = intro.guide;
  const fill = (t, dev) => t?.replace(/\{dev\}/g, dev);
  return {
    title: intro.title,
    devices: devices.map(({ key, label, sub }) => ({
      key,
      label,
      sub,
      systems: systems[key].map((s) => ({
        key: s.key,
        label: s.label,
        dev: s.dev ?? "device",
        steps: steps(key, s.key).map((x) => {
          checkFields(x, ["icon", "say", "title", "body", "code", "tip"], `${where} › setup`);
          const [say, title, body, code, tip] = ["say", "title", "body", "code", "tip"].map((k) => fill(x[k], s.dev ?? "device"));
          return { say, title, body, code, tip };
        }),
      })),
    })),
  };
}

function quiz(q, where) {
  if (!q) return null;
  checkFields(q, ["format", "title", "questions"], where);
  return { title: q.title, questions: q.questions.map((b) => block(b, where)) };
}

function level(l, track) {
  const where = `${track} level ${l.number}`;
  checkFields(l, ["language", "number", "introLesson", "paths", "levelTest", "bonusLesson"], where);
  if (l.bonusLesson) {
    checkFields(l.bonusLesson, ["title", "optional", "intro", "ideas"], `${where} › bonus`);
    l.bonusLesson.ideas.forEach((i) => checkFields(i, ["title", "description"], `${where} › bonus`));
  }
  return {
    number: l.number,
    setup: setup(l.introLesson, where),
    chapters: l.paths.map((p) => {
      checkFields(p, ["title", "lessons", "quiz"], where);
      return {
        title: p.title,
        lessons: p.lessons.map((x) => {
          if (x.content.format !== 2) throw new Error(`${where} › ${x.title}: old lesson format`);
          return { title: x.title, slug: slugify(x.title), blocks: x.content.blocks.map((b) => block(b, `${where} › ${x.title}`)) };
        }),
        quiz: quiz(p.quiz, `${where} › ${p.title} quiz`),
      };
    }),
    test: quiz(l.levelTest, `${where} › level test`),
    bonus: l.bonusLesson ? { title: l.bonusLesson.title, intro: l.bonusLesson.intro, ideas: l.bonusLesson.ideas } : null,
  };
}

// ------------------------------------------------------------------ run
const { TRACK_LEVELS } = await load("lib/trackLevels.js");
const { AREA_TRACKS } = await load("constants/areaTracks.js");

const lessonPaths = (dir) =>
  !fs.existsSync(path.join(dir, "index.json"))
    ? []
    : JSON.parse(fs.readFileSync(path.join(dir, "index.json"), "utf8")).flatMap((e) =>
        JSON.parse(fs.readFileSync(path.join(dir, e.app, `${e.slug}.json`), "utf8")).levels.flatMap((l) =>
          l.chapters.flatMap((c) => c.lessons.map((x) => `${e.app}/${e.slug}/${x.slug}`))
        )
      );
const before = lessonPaths(OUT);

const files = new Map();
const index = [];
for (const [app, tracks] of Object.entries(AREA_TRACKS)) {
  const entries = tracks.map((track) => {
    const levels = TRACK_LEVELS[track].filter((l) => FREE_LEVELS.includes(l.number)).map((l) => level(l, track));
    if (levels.length !== FREE_LEVELS.length) throw new Error(`${track}: level missing`);
    const slug = slugify(track);
    const slugs = levels.flatMap((l) => l.chapters.flatMap((c) => c.lessons.map((x) => x.slug)));
    const reserved = ["setup", ...FREE_LEVELS.map((n) => `level-${n}-test`)];
    const twice = slugs.find((s, i) => slugs.indexOf(s) !== i || reserved.includes(s));
    if (twice) throw new Error(`${track}: the address "${twice}" is used twice`);
    files.set(path.join(app, `${slug}.json`), JSON.stringify({ app, track, slug, levels }));
    return { app, track, slug, lessons: slugs.length };
  });
  index.push(...entries.sort((a, b) => (a.slug < b.slug ? -1 : 1)));
}
files.set("index.json", JSON.stringify(index, null, 1));

let changed = 0;
for (const [file, text] of files) {
  const full = path.join(OUT, file);
  if (fs.existsSync(full) && fs.readFileSync(full, "utf8") === text) continue;
  changed += 1;
  if (CHECK) continue;
  fs.mkdirSync(path.dirname(full), { recursive: true });
  fs.writeFileSync(full, text);
}

const total = index.reduce((s, e) => s + e.lessons, 0);
for (const app of Object.keys(AREA_TRACKS)) console.log(`${app}: ${index.filter((e) => e.app === app).reduce((s, e) => s + e.lessons, 0)} lessons`);
console.log(`${index.length} tracks, ${total} lessons. ${changed} of ${files.size} files ${CHECK ? "are out of date" : "written"}.`);

if (!CHECK) {
  const after = new Set(lessonPaths(OUT));
  const gone = before.filter((p) => !after.has(p));
  if (gone.length) console.log(`These lessons are gone, add a redirect in next.config.ts:\n  ${gone.join("\n  ")}`);
} else if (changed) process.exitCode = 1;

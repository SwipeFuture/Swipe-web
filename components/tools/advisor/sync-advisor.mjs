// Copies the advisor of the SwipeFuture app into advisor-data.json and test-questions.json.
//
//   node components/tools/advisor/sync-advisor.mjs            write both files
//   node components/tools/advisor/sync-advisor.mjs --check    only compare: are they up to date?
//   SWIPE_APP=<folder> node …                                 app folder, if it is not ../../swipeapps/Swipeapp
//
// Sources in the app: lib/advisor.js (mixes, interest questions, test rules), lib/careerAdvisor.js,
// lib/careerAdvisorFinance.js, lib/careerAdvisorGrowth.js, lib/careerAdvisorAi.js (goals, follow-up
// questions, recommendations), lib/trackLevels.js (levels, lessons, quizzes) and lib/tokens.js.
// The recommendations are not typed in by hand: the app's own buildResult() runs once for every
// possible answer and the results are saved. No packages needed (Node 22.15+).
import fs from "node:fs";
import { registerHooks } from "node:module";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const HERE = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(HERE, "..", "..", "..");
const APP = path.resolve(process.env.SWIPE_APP ?? path.join(ROOT, "..", "..", "swipeapps", "Swipeapp"));
const CHECK = process.argv.includes("--check");

// The app is bundled by Metro. Here only its plain logic runs: the account, the phone storage and
// the subscription code are replaced by empty stand-ins, and lib/tokens.js keeps just its constants.
const STUBS = {
  "@react-native-async-storage/async-storage": "export default {};",
  "./supabase": "export const supabase = {};",
};
const stubUrl = (code) => `data:text/javascript,${encodeURIComponent(code)}`;
function tokenConstants(source) {
  const plans = source.match(/export const PLANS = \[[\s\S]*?\n\];/);
  const costs = source.match(/export const (LESSON|TEST)_TOKEN_COST = \d+;/g);
  if (!plans || costs?.length !== 2) throw new Error("lib/tokens.js looks different, adjust tokenConstants()");
  return [...costs, plans[0]].join("\n");
}
registerHooks({
  resolve(spec, ctx, next) {
    if (STUBS[spec]) return { url: stubUrl(STUBS[spec]), shortCircuit: true };
    if (spec.startsWith(".") && ctx.parentURL?.startsWith("file:")) {
      const base = path.resolve(path.dirname(fileURLToPath(ctx.parentURL)), spec);
      const hit = [base, `${base}.js`, path.join(base, "index.js")].find((f) => fs.existsSync(f) && fs.statSync(f).isFile());
      if (hit) return { url: pathToFileURL(hit).href, shortCircuit: true };
    }
    return next(spec, ctx);
  },
  load(url, ctx, next) {
    if (url.startsWith("file:") && url.endsWith(".js")) {
      const source = fs.readFileSync(fileURLToPath(url), "utf8");
      return { format: "module", source: url.endsWith("/lib/tokens.js") ? tokenConstants(source) : source, shortCircuit: true };
    }
    return next(url, ctx);
  },
});
const load = (file) => import(pathToFileURL(path.join(APP, file)).href);

const advisor = await load("lib/advisor.js");
const { TRACK_LEVELS } = await load("lib/trackLevels.js");
const { AREA_ORDER, AREAS } = await load("constants/areas.js");
const { nodeTypesForLevel } = await load("lib/areaProgress.js");
const { PLANS, LESSON_TOKEN_COST, TEST_TOKEN_COST } = await load("lib/tokens.js");

// ------------------------------------------------------------------ texts that differ on the web
// Everything else is word for word the app. Every entry has a reason; an entry that no longer
// matches the app stops the script, so an outdated exception can't stay unnoticed.
const WEB_TEXT = {
  // "this app" makes no sense on a website
  "React Native apps (like this one) are written in JavaScript or TypeScript — which sounds more like you?":
    "React Native apps (like SwipeFuture) are written in JavaScript or TypeScript — which sounds more like you?",
  "React Native — this app itself is built with it": "React Native — the SwipeFuture app itself is built with it",
  "CSS layout — flexbox, grid, and responsive design (the in-app HTML track covers markup, not styling)":
    "CSS layout — flexbox, grid, and responsive design (the HTML track covers markup, not styling)",
  // no job promises on the website
  "Code plus AI: build apps that can think. One of the most wanted skills right now.": "Code plus AI: learn to build apps that use AI models.",
  // no advice to invest on the website
  "Open a real brokerage account and invest a small, real amount — paper trading teaches less than you'd think":
    "Learn what a brokerage account is and what it costs before you put any money in",
  "Start with a small account you can genuinely afford to lose while learning":
    "If you ever trade with real money, only use an amount you can afford to lose completely",
  "Start with an amount you could lose completely without it changing your life":
    "If you ever buy any, only use an amount you could lose completely without it changing your life",
  // "beats" depends on the return, so it can't stand there as a fact
  "Compound growth — why starting at 25 beats starting at 35 with double the money":
    "Compound growth — how much difference ten extra years can make",
};
// "Up to Level N you cover …": the app uses one list for all languages. It fits Python, Java and C#,
// but these tracks have another order, so the website names what their levels really cover
// (chapter titles in languages/<track>/levels).
const WEB_MILESTONES = {
  "JavaScript|9": "core syntax, functions, arrays, objects, and working with text",
  "JavaScript|12": "functions, arrays, objects, changing a web page with the DOM, events, and async code",
  "JavaScript|17": "everything from core syntax to web pages, async code, error handling, modules, classes, and calling APIs",
  "JavaScript|18": "everything from core syntax to async code, error handling, classes, calling APIs, and Node",
  "JavaScript|20": "the whole track, from core syntax to web pages, async code, classes, APIs, Node, and shipping your code",
  "TypeScript|9": "basic types, typed functions, interfaces, unions, classes, and generics",
  "TypeScript|12": "basic types, interfaces, unions, classes, generics, and modules",
  "TypeScript|17": "types, classes, generics, modules, async code, strict mode, and typed Node APIs",
  "TypeScript|20": "the whole track, from basic types to classes, generics, modules, async code, testing, and building for production",
  "C++|9": "core syntax, pointers and references, and object-oriented programming",
  "Go|20": "the whole track, from core syntax to interfaces, goroutines, tests, JSON APIs, generics, and a complete command-line tool",
  "Rust|20": "the whole track, from ownership and borrowing to traits, lifetimes, threads, tests, and a command-line program",
};
const WEB_JS_NOTE = ["(core syntax through OOP & collections)", "(core syntax, functions, arrays and objects)"];

const used = new Set();
const web = (text) => {
  if (!(text in WEB_TEXT)) return text;
  used.add(text);
  return WEB_TEXT[text];
};
function milestone(track, target, label) {
  const key = `${track}|${target}`;
  if (!(key in WEB_MILESTONES)) return label;
  used.add(key);
  return WEB_MILESTONES[key];
}
function note(text) {
  if (!text.includes(WEB_JS_NOTE[0])) return web(text);
  used.add(WEB_JS_NOTE[0]);
  return text.replace(...WEB_JS_NOTE);
}

// ------------------------------------------------------------------ goals and recommendations
const question = (q) => ({ id: q.id, text: web(q.text), options: q.options.map((o) => ({ label: o.label, value: o.value })) });
const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);

function plan(area, answers) {
  const r = advisor.buildResult(area, answers, {});
  const track = advisor.trackOf(r);
  // the same order as in the app's "Also worth it" card
  const also = [...(r.otherLanguages ?? []), ...(r.relatedTracks ?? []), ...(r.jsFoundation ? [r.jsFoundation] : [])];
  return {
    title: r.goalTitle,
    track,
    target: r.targetLevel,
    milestone: milestone(track, r.targetLevel, r.milestoneLabel),
    extras: r.extras.map(web),
    proPath: r.proPath.map(web),
    also: also.map((a) => ({ track: a.language ?? a.track, target: a.targetLevel, text: note(a.reason ?? a.note) })),
  };
}

const areas = {};
for (const area of AREA_ORDER) {
  const goalQuestion = advisor.goalQuestion(area);
  const goals = {};
  let motivation = null;
  for (const { value: goal } of goalQuestion.options) {
    const first = advisor.nextQuestion(area, { goal });
    const followUp = first.id === "motivation" ? null : first;
    const plans = {};
    for (const value of followUp ? new Set(followUp.options.map((o) => o.value)) : [""]) {
      const answers = followUp ? { goal, [followUp.id]: value } : { goal };
      const last = advisor.nextQuestion(area, answers);
      if (last?.id !== "motivation") throw new Error(`${area}/${goal}: more than one follow-up question, the website can't show that yet`);
      if (motivation && !same(motivation, last)) throw new Error(`${area}: different motivation questions`);
      motivation = last;
      plans[value] = plan(area, answers);
    }
    goals[goal] = { followUp: followUp && question(followUp), plans };
  }
  const notesFor = (key, values, field) =>
    Object.fromEntries(values.map((v) => [v, advisor.buildResult(area, { goal: "explore", [key]: v }, {})[field]]));
  areas[area] = {
    name: advisor.AREA_NAMES[area],
    goalQuestion: question(goalQuestion),
    goals,
    motivationQuestion: question(motivation),
    motivationNotes: notesFor("motivation", motivation.options.map((o) => o.value), "motivationNote"),
    experienceNotes: notesFor("experience", ["none", "basic", "intermediate", "advanced"], "experienceNote"),
  };
}

// ------------------------------------------------------------------ tracks
// per level: [lessons, quizzes + level test, chapter titles, first three lesson titles]
const tracks = {};
for (const area of AREA_ORDER) {
  for (const track of AREAS[area].tracks) {
    tracks[track] = {
      area,
      canTest: advisor.canTestTrack(track),
      levels: TRACK_LEVELS[track].map((level) => {
        const types = nodeTypesForLevel(level);
        const lessons = types.filter((t) => t === "lesson").length;
        return {
          lessons,
          quizzes: types.length - lessons,
          about: level.paths.map((p) => p.title).join(", "),
          first: level.paths.flatMap((p) => p.lessons.map((l) => l.title)).slice(0, 3),
        };
      }),
    };
  }
}

const data = {
  areas,
  combos: advisor.COMBOS.map((c) => ({ ...c, pitch: web(c.pitch) })),
  interestQuestions: advisor.INTEREST_QUESTIONS,
  tracks,
  testQuestions: advisor.TEST_QUESTIONS,
  tokens: { lesson: LESSON_TOKEN_COST, quiz: TEST_TOKEN_COST, freeDaily: PLANS.find((p) => p.id === "free").dailyTokens },
};

// ------------------------------------------------------------------ level test
// The app picks from every "choose" question of a level. The website carries two per level, so the
// page stays small: one from the chapter quizzes and one from the level test, the shortest ones
// with at least three answers. NEEDS_CONTEXT and plain() are the same as in lib/advisor.js.
const PER_LEVEL = 2;
const NEEDS_CONTEXT = /\b(above|below|this lesson|previous|the example|shown here)\b/i;
const plain = (text) => String(text || "").replace(/\*\*([^*]+)\*\*/g, "$1").replace(/`([^`]+)`/g, "$1");
// Only on the website: questions about the course itself ("Where does this track lead you?") can't
// place anybody who has not seen the course.
const ABOUT_COURSE = /\b(this|the) (track|level|chapter)\b|\blevel \d/i;
const fits = (q) => {
  const text = `${q.title} ${q.how || ""}`;
  return q.type === "choose" && q.options?.some((o) => o.right) && !NEEDS_CONTEXT.test(text) && !ABOUT_COURSE.test(`${text} ${q.quote || ""}`);
};
const size = (q) => JSON.stringify([q.title, q.how, q.quote, q.code, q.options.map((o) => o.text)]).length + (q.options.length < 3 ? 10000 : 0);
const shortest = (list) => list.filter(fits).sort((a, b) => size(a) - size(b));

const questions = {};
for (const [track, info] of Object.entries(tracks)) {
  if (!info.canTest) continue;
  questions[track] = TRACK_LEVELS[track].map((level) => {
    const quiz = shortest(level.paths.flatMap((p) => p.quiz?.questions ?? []));
    const test = shortest(level.levelTest?.questions ?? []);
    const picked = [...quiz.splice(0, 1), ...test.splice(0, 1)];
    picked.push(...[...quiz, ...test].slice(0, PER_LEVEL - picked.length));
    if (!picked.length) throw new Error(`${track} has a level without a test question`);
    return picked.map((q) => ({
      prompt: plain(q.title),
      ...(q.how && { how: plain(q.how) }),
      ...(q.quote && { quote: q.quote }),
      ...(q.code && { code: q.code }),
      options: q.options.map((o) => o.text),
      right: q.options.findIndex((o) => o.right),
    }));
  });
}

// ------------------------------------------------------------------ write
const unused = [...Object.keys(WEB_TEXT), ...Object.keys(WEB_MILESTONES), WEB_JS_NOTE[0]].filter((k) => !used.has(k));
if (unused.length) throw new Error(`These web texts no longer match the app:\n- ${unused.join("\n- ")}`);

let outdated = false;
for (const [file, content] of [["advisor-data.json", data], ["test-questions.json", questions]]) {
  const target = path.join(HERE, file);
  const text = `${JSON.stringify(content, null, 1)}\n`;
  const now = fs.existsSync(target) ? fs.readFileSync(target, "utf8").replace(/\r\n/g, "\n") : "";
  if (now === text) console.log(`${file}: up to date`);
  else if (CHECK) {
    outdated = true;
    console.log(`${file}: out of date`);
  } else {
    fs.writeFileSync(target, text);
    console.log(`${file}: written (${Math.round(text.length / 1024)} KB)`);
  }
}
if (outdated) process.exit(1);

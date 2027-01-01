import rawData from "./advisor-data.json";
import rawQuestions from "./test-questions.json";

// The logic of Miso, the advisor in the SwipeFuture app, for the website. Same rules as the app's
// lib/advisor.js and components/AdvisorScreen.js, without an account: a visitor has no progress yet,
// so nothing is taken off and every track after the first one in a mix starts at level 1.
// The data comes from sync-advisor.mjs (see there which app files it reads and which texts differ).

export type AreaId = "coding" | "finance" | "growth" | "ai";
export type Option = { label: string; value: string };
export type Question = { id: string; text: string; options: Option[] };
export type GoalPlan = {
  title: string;
  track: string;
  target: number;
  milestone: string;
  extras: string[];
  proPath: string[];
  also: { track: string; target: number; text: string }[];
};
type Area = {
  name: string;
  goalQuestion: Question;
  goals: Record<string, { followUp: Question | null; plans: Record<string, GoalPlan> }>;
  motivationQuestion: Question;
  motivationNotes: Record<string, string>;
  experienceNotes: Record<string, string>;
};
export type Combo = { id: string; title: string; areas: AreaId[]; pitch: string; steps: { track: string; target: number }[] };
export type InterestQuestion = { text: string; options: { label: string; area: AreaId }[] };
type Level = { lessons: number; quizzes: number; about: string; first: string[] };
type Data = {
  areas: Record<AreaId, Area>;
  combos: Combo[];
  interestQuestions: InterestQuestion[];
  tracks: Record<string, { area: AreaId; canTest: boolean; levels: Level[] }>;
  testQuestions: number;
  tokens: { lesson: number; quiz: number; freeDaily: number };
};
type BankQuestion = { prompt: string; how?: string; quote?: string; code?: string; options: string[]; right: number };

const DATA = rawData as unknown as Data;
const BANK = rawQuestions as unknown as Record<string, BankQuestion[][]>;

export const AREA_ORDER: AreaId[] = ["coding", "finance", "growth", "ai"];
export const COMBOS = DATA.combos;
export const INTEREST_QUESTIONS = DATA.interestQuestions;
export const TEST_QUESTIONS = DATA.testQuestions;
export const FREE_DAILY_TOKENS = DATA.tokens.freeDaily;
export const LESSON_TOKENS = DATA.tokens.lesson;
export const QUIZ_TOKENS = DATA.tokens.quiz;
export const areaName = (area: AreaId) => DATA.areas[area].name;
export const areaOfTrack = (track: string) => DATA.tracks[track].area;
export const levelsOf = (track: string) => DATA.tracks[track].levels;
export const canTest = (track: string) => DATA.tracks[track].canTest;

// ---------- questions ----------

export type Answers = Record<string, string>;

/** Goal, then the follow-up of that goal (if it has one), then the motivation. Null when all are answered. */
export function nextQuestion(area: AreaId, answers: Answers): Question | null {
  const a = DATA.areas[area];
  if (!answers.goal) return a.goalQuestion;
  const followUp = a.goals[answers.goal].followUp;
  if (followUp && !answers[followUp.id]) return followUp;
  return answers.motivation ? null : a.motivationQuestion;
}

export function goalPlan(area: AreaId, answers: Answers): GoalPlan {
  const goal = DATA.areas[area].goals[answers.goal];
  return goal.plans[goal.followUp ? answers[goal.followUp.id] : ""];
}

// ---------- "hard to say": five questions find the favorite area ----------

export function interestResult(picks: (AreaId | null)[]) {
  const votes: Record<AreaId, number> = { coding: 0, finance: 0, growth: 0, ai: 0 };
  picks.forEach((a) => {
    if (a) votes[a] += 1;
  });
  const order = AREA_ORDER.slice().sort((a, b) => votes[b] - votes[a]);
  const top = votes[order[0]] > 0 ? order[0] : null;
  const second = top && votes[order[1]] >= 2 && votes[order[0]] - votes[order[1]] <= 1 ? order[1] : null;
  return { top, second };
}

/** Mixes that contain all the given areas, smallest mix first. */
export const combosFor = (areas: AreaId[]) =>
  COMBOS.filter((c) => areas.every((a) => c.areas.includes(a))).sort((a, b) => a.areas.length - b.areas.length);

// ---------- level test ----------

export type TestQuestion = { level: number; prompt: string; how?: string; quote?: string; code?: string; options: string[]; correctIndex: number };
export type TestState = { track: string; lo: number; hi: number; asked: number; right: number; total: number; used: string[] };

export function startTest(track: string): TestState {
  const total = levelsOf(track).length;
  return { track, lo: 1, hi: total, asked: 0, right: 0, total, used: [] };
}

function shuffle<T>(list: T[]) {
  const a = list.slice();
  for (let i = a.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

export const testOver = (s: TestState) => s.asked >= TEST_QUESTIONS || s.lo > s.hi;

/** One question from the middle of the levels that are still possible (or from the nearest level that has one). */
export function nextTestQuestion(s: TestState): { question: TestQuestion; state: TestState } | null {
  if (testOver(s)) return null;
  const middle = Math.round((s.lo + s.hi) / 2);
  for (let d = 0; d < s.total; d += 1) {
    for (const level of d === 0 ? [middle] : [middle - d, middle + d]) {
      const pool = (BANK[s.track]?.[level - 1] ?? []).map((q, i) => ({ q, id: `${level}-${i}` })).filter((x) => !s.used.includes(x.id));
      if (!pool.length) continue;
      const { q, id } = pool[Math.floor(Math.random() * pool.length)];
      const order = shuffle(q.options.map((_, i) => i));
      return {
        question: { level, prompt: q.prompt, how: q.how, quote: q.quote, code: q.code, options: order.map((i) => q.options[i]), correctIndex: order.indexOf(q.right) },
        state: { ...s, used: [...s.used, id] },
      };
    }
  }
  return null;
}

/** Right: look higher. Wrong or "I don't know": look lower. */
export function answerTest(s: TestState, level: number, right: boolean): TestState {
  return {
    ...s,
    asked: s.asked + 1,
    right: s.right + (right ? 1 : 0),
    lo: right ? Math.max(s.lo, level + 1) : s.lo,
    hi: right ? s.hi : Math.min(s.hi, level - 1),
  };
}

export const testLevel = (s: TestState) => Math.min(s.total, Math.max(1, s.lo));
export const knowsAll = (s: TestState) => s.lo > s.total;

// ---------- what is left to do, and how long it takes ----------

export type Work = { lessons: number; quizzes: number; nodes: number; tokens: number };

export function remainingWork(track: string, start: number, target: number): Work {
  let lessons = 0;
  let quizzes = 0;
  levelsOf(track)
    .slice(Math.max(1, start) - 1, target)
    .forEach((l) => {
      lessons += l.lessons;
      quizzes += l.quizzes;
    });
  return { lessons, quizzes, nodes: lessons + quizzes, tokens: lessons * DATA.tokens.lesson + quizzes * DATA.tokens.quiz };
}

export type Step = { track: string; start: number; target: number; total: number; work: Work };

export function comboSteps(combo: Combo, startLevel: number): Step[] {
  return combo.steps.map((s, i) => {
    const total = levelsOf(s.track).length;
    const target = Math.min(s.target, total);
    const start = i === 0 ? startLevel : 1;
    return { track: s.track, start, target, total, work: remainingWork(s.track, start, target) };
  });
}

export function sumWork(steps: Step[]): Work {
  const sum = (key: keyof Work) => steps.reduce((n, s) => n + s.work[key], 0);
  return { lessons: sum("lessons"), quizzes: sum("quizzes"), nodes: sum("nodes"), tokens: sum("tokens") };
}

/** Days at a pace of `perDay` lessons, quizzes and tests. The app measures the pace, here the visitor picks it. */
export const daysAtPace = (work: Work, perDay: number) => (work.nodes ? Math.max(1, Math.ceil(work.nodes / perDay)) : 0);
/** Days when a daily token limit is used up completely every day. */
export const daysAtLimit = (work: Work, dailyTokens: number) => (work.tokens ? Math.max(1, Math.ceil(work.tokens / dailyTokens)) : 0);

export function formatSpan(days: number) {
  if (days <= 1) return "1 day";
  if (days < 14) return `${days} days`;
  if (days < 63) return `${Math.round(days / 7)} weeks`;
  const m = Math.round(days / 30);
  return m >= 24 ? `about ${Math.round(days / 365)} years` : `about ${m} months`;
}

// ---------- notes ----------

function experienceFor(start: number, total: number) {
  const f = (start - 1) / Math.max(1, total);
  if (start <= 1) return "none";
  if (f < 0.25) return "basic";
  return f < 0.5 ? "intermediate" : "advanced";
}

export const experienceNote = (area: AreaId, track: string, start: number) => DATA.areas[area].experienceNotes[experienceFor(start, levelsOf(track).length)];
export const motivationNote = (area: AreaId, answers: Answers) => DATA.areas[area].motivationNotes[answers.motivation];

/** The next `count` lessons from a level on; `index` is the position inside the level. */
export function nextLessons(track: string, start: number, count: number) {
  const out: { level: number; index: number; title: string }[] = [];
  const levels = levelsOf(track);
  for (let level = start; level <= levels.length && out.length < count; level += 1) {
    levels[level - 1].first.forEach((title, index) => {
      if (out.length < count) out.push({ level, index, title });
    });
  }
  return out;
}

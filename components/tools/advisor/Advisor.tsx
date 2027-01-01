"use client";

import Link from "next/link";
import { useEffect, useRef, useState, type ReactNode } from "react";
import Mascot, { AREA_MASCOT } from "@/components/home/Mascot";
import AdviceNote from "@/components/learn/AdviceNote";
import { TOOL_AREAS } from "@/lib/tools-catalog";
import { Card, Chips, ToolShell, THEMES, type FaqItem, type ToolTheme } from "../kit";
import {
  AREA_ORDER,
  COMBOS,
  FREE_DAILY_TOKENS,
  INTEREST_QUESTIONS,
  LESSON_TOKENS,
  QUIZ_TOKENS,
  answerTest,
  areaName,
  areaOfTrack,
  canTest,
  comboSteps,
  combosFor,
  daysAtLimit,
  daysAtPace,
  experienceNote,
  formatSpan,
  goalPlan,
  interestResult,
  knowsAll,
  levelsOf,
  motivationNote,
  nextLessons,
  nextQuestion,
  nextTestQuestion,
  remainingWork,
  startTest,
  sumWork,
  testLevel,
  testOver,
  type Answers,
  type AreaId,
  type Combo,
  type Step,
  type TestQuestion,
  type TestState,
} from "./logic";

// Miso, the advisor of the SwipeFuture app, on the website: one area, a mix, or five questions when
// you're not sure → goal → start level (picked or tested) → plan. The steps and Miso's lines follow
// the app's components/AdvisorScreen.js, the rules are in logic.ts. Everything runs in the browser:
// no account, no AI, no request, nothing is stored.

/** What the website has of a track: levels 1 and 2, with the first lessons of each (from lib/learn). */
export type SiteTrack = { track: string; url: string; lessons: number; levels: { url: string; title: string }[][] };

// A free tool of this website that fits the goal (only on the web, the app has no calculators).
const TOOL_FOR: Record<string, string> = {
  "finance/budgeting": "/finance/budget-calculator",
  "finance/investing": "/finance/etf-calculator",
  "finance/debt": "/finance/debt-payoff-calculator",
  "finance/retirement": "/finance/fire-calculator",
  "finance/realestate": "/finance/savings-goal-calculator",
  "growth/habits": "/quiz/habit-type",
  "growth/sleep": "/personal-growth/sleep-calculator",
  "ai/poweruser": "/ai/prompt-builder",
  "ai/prompting": "/ai/prompt-builder",
  "coding/explore": "/quiz/programming-language",
};
const TOOLS = TOOL_AREAS.flatMap((a) => a.tools);

const FAQ: FaqItem[] = [
  {
    q: "How does the advisor work?",
    a: "You pick an area, a mix of areas, or answer five short questions if you're not sure. Then Miso asks about your goal and your level and shows the SwipeFuture track that fits, the level to start at, the level to aim for and how long it takes. It works with fixed rules, there is no AI behind it.",
  },
  {
    q: "How does the level test work?",
    a: "Each question comes from one level of the track. After a right answer the next one is harder, after a wrong one it is easier. After five questions at most, Miso knows where you should start. There is always an \"I don't know\" button, so you never have to guess.",
  },
  {
    q: "Which lessons can I do right now?",
    a: "Levels 1 and 2 of every track are free on this website, without an account. The higher levels are only in the SwipeFuture app for iPhone, which is coming soon. If Miso suggests a higher level, the plan says so.",
  },
  {
    q: "How is the time worked out?",
    a: "Miso counts every lesson, quiz and level test between your start level and your goal level and divides that by the number you want to do per day. It is an estimate, not a promise.",
  },
  {
    q: "Are my answers saved?",
    a: "No. Your answers stay in this browser tab and are gone when you close it. In the app, Miso can save up to five plans and use your real progress and speed.",
  },
];

type Level = { start: number; source: "picked" | "test"; right: number; asked: number; all: boolean };
type State = {
  stage: "area" | "combo" | "interests" | "interestResult" | "questions" | "level" | "test" | "result";
  area: AreaId | null;
  answers: Answers;
  combo: Combo | null;
  picks: (AreaId | null)[];
  interest: { top: AreaId | null; second: AreaId | null } | null;
  level: Level | null;
  test: TestState | null;
  question: TestQuestion | null;
  /** the visitor's answers so far, shown above the question */
  trail: string[];
};
const START: State = { stage: "area", area: null, answers: {}, combo: null, picks: [], interest: null, level: null, test: null, question: null, trail: [] };

const FOCUS = "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#121212]";
const H3 = "text-[20px] font-extrabold tracking-[-0.01em] text-[#121212]";
const TEXT = "text-[16px] leading-7 text-[#3a3a38]";
const maxTestQuestions = (levels: number) => Math.floor(Math.log2(levels)) + 1;

export default function Advisor({ site }: { site: SiteTrack[] }) {
  const [state, setState] = useState<State>(START);
  const [history, setHistory] = useState<State[]>([]);
  const headingRef = useRef<HTMLHeadingElement | null>(null);
  const { stage, area, answers, combo, picks, interest, level, test, question, trail } = state;

  const theme: ToolTheme = area ?? "neutral";
  const plan = area && answers.goal && !nextQuestion(area, answers) ? goalPlan(area, answers) : null;
  const track = combo ? combo.steps[0].track : plan?.track;

  // After every step the new question gets the focus, and comes into view if it isn't.
  useEffect(() => {
    if (state === START) return; // the page was just opened
    const el = headingRef.current;
    if (!el) return;
    el.focus({ preventScroll: true });
    const top = el.getBoundingClientRect().top;
    if (top < 90 || top > window.innerHeight * 0.5) {
      const calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      el.scrollIntoView({ block: "start", behavior: calm ? "auto" : "smooth" });
    }
  }, [state]);

  const go = (next: Partial<State>, said?: string, remember = true) => {
    if (remember) setHistory((h) => [...h, state]);
    setState({ ...state, ...next, trail: said ? [...trail, said] : trail });
  };
  const back = () => {
    const last = history[history.length - 1];
    if (!last) return;
    setHistory(history.slice(0, -1));
    setState({ ...last });
  };
  const restart = () => {
    setHistory([]);
    setState({ ...START });
  };

  const pickArea = (id: AreaId) => go({ stage: "questions", area: id, answers: {}, combo: null }, areaName(id));
  const pickCombo = (c: Combo) => go({ stage: "level", combo: c, area: null }, c.title);
  const answer = (id: string, value: string, label: string) => {
    const next = { ...answers, [id]: value };
    go({ answers: next, stage: nextQuestion(area!, next) ? "questions" : "level" }, label);
  };
  const answerInterest = (pick: AreaId | null) => {
    const next = [...picks, pick];
    const done = next.length >= INTEREST_QUESTIONS.length;
    go({ picks: next, ...(done && { stage: "interestResult", interest: interestResult(next) }) });
  };
  const beginTest = () => {
    const first = nextTestQuestion(startTest(track!));
    if (first) go({ stage: "test", test: first.state, question: first.question });
  };
  // inside the test nothing is remembered: "Back" returns to the level question
  const answerQuestion = (right: boolean) => {
    const s = answerTest(test!, question!.level, right);
    const next = nextTestQuestion(s);
    if (next) go({ test: next.state, question: next.question }, undefined, false);
    else {
      const start = testLevel(s);
      go({ stage: "result", question: null, level: { start, source: "test", right: s.right, asked: s.asked, all: knowsAll(s) } }, `Level ${start} (tested)`, false);
    }
  };
  const chooseLevel = (n: number) => go({ stage: "result", level: { start: n, source: "picked", right: 0, asked: 0, all: false } }, `Level ${n}`);

  const pathOptions = [
    { label: "More than one area", sub: "Goals that mix areas, like AI Developer", onClick: () => go({ stage: "combo", interest: null }) },
    { label: "Hard to say", sub: "5 quick questions and I'll find your favorite area", onClick: () => go({ stage: "interests", picks: [], interest: null }) },
  ];

  let say = "";
  let body: ReactNode = null;
  if (stage === "area") {
    say = "Mrrr… hi! I'm Miso. What do you want to plan for? One area, a mix, or you're not sure yet?";
    body = (
      <>
        <AreaTiles onPick={pickArea} />
        <Options theme={theme} options={pathOptions} className="mt-3" />
      </>
    );
  } else if (stage === "combo") {
    const fav = interest?.top ? combosFor(interest.second ? [interest.top, interest.second] : [interest.top]) : [];
    say = interest?.top ? `Here are mixes with ${areaName(interest.top)} first:` : "Real goals often mix areas. Which one sounds like you?";
    body = (
      <Options
        theme={theme}
        options={[...fav, ...COMBOS.filter((c) => !fav.includes(c))].map((c) => ({
          label: c.title,
          sub: `${c.areas.map(areaName).join(" + ")} · ${c.pitch}`,
          onClick: () => pickCombo(c),
        }))}
      />
    );
  } else if (stage === "interests") {
    const q = INTEREST_QUESTIONS[picks.length];
    say = `${picks.length === 0 ? "No problem, let's find out together. Just go with your gut. " : ""}(${picks.length + 1}/${INTEREST_QUESTIONS.length}) ${q.text}`;
    body = (
      <Options
        theme={theme}
        options={[...q.options.map((o) => ({ label: o.label, onClick: () => answerInterest(o.area) })), { label: "Not sure", onClick: () => answerInterest(null) }]}
      />
    );
  } else if (stage === "interestResult" && interest) {
    const { top, second } = interest;
    if (!top) {
      say = "Hmm, no clear favorite yet. Totally fine! Pick one to start with, you can always make another plan.";
      body = <AreaTiles onPick={pickArea} />;
    } else if (second) {
      say = `Your interests point to ${areaName(top)} and ${areaName(second)}. Nice mix! A plan that combines both, or just one?`;
      body = (
        <Options
          theme={theme}
          options={[
            ...combosFor([top, second]).slice(0, 2).map((c) => ({ label: c.title, sub: c.pitch, onClick: () => pickCombo(c) })),
            { label: `Just ${areaName(top)}`, onClick: () => pickArea(top) },
            { label: `Just ${areaName(second)}`, onClick: () => pickArea(second) },
          ]}
        />
      );
    } else {
      const host = AREA_MASCOT[top];
      say = `Your favorite area is ${areaName(top)}! ${host[0].toUpperCase()}${host.slice(1)} is already waving at you.`;
      body = (
        <Options
          theme={theme}
          options={[
            { label: `Plan for ${areaName(top)}`, onClick: () => pickArea(top) },
            { label: "Show me mixes with it", onClick: () => go({ stage: "combo" }) },
          ]}
        />
      );
    }
  } else if (stage === "questions" && area) {
    const q = nextQuestion(area, answers);
    if (q) {
      say = q.text;
      body = <Options theme={theme} options={q.options.map((o) => ({ label: o.label, onClick: () => answer(q.id, o.value, o.label) }))} />;
    }
  } else if (stage === "level" && track) {
    const max = maxTestQuestions(levelsOf(track).length);
    say = `${combo ? `${combo.title} starts with ${track}. How good are you at it already?` : `Your track: ${track}. Now, how good are you at it already?`} Pick your level, or let me test you. ${max} questions at most, no pressure.`;
    body = <LevelPicker key={track} theme={theme} track={track} maxQuestions={max} onTest={beginTest} onPick={chooseLevel} />;
  }

  return (
    <ToolShell
      theme={theme}
      backHref="/learn"
      backLabel="Back to free lessons"
      eyebrow="Learning Advisor"
      title="Find Your"
      highlight="Learning Path"
      intro="Tell Miso your goal and get a track, a start level and an estimate of how long it takes. Levels 1 and 2 of every track are free here."
      faq={FAQ}
      related={[
        { href: "/learn", label: "All free lessons" },
        { href: "/quiz/programming-language", label: "Which programming language?" },
        { href: "/quiz/money-type", label: "Money type quiz" },
        { href: "/quiz/habit-type", label: "Habit type quiz" },
        { href: "/tools", label: "All free tools" },
      ]}
    >
      <Card>
        {(trail.length > 0 || history.length > 0) && (
          <div className="mb-6 flex flex-wrap items-start justify-between gap-x-6 gap-y-3 border-b-2 border-[#ececea] pb-4">
            <p className="min-w-0 flex-1 basis-60 text-[14px] leading-6 text-[#5c5c58]">
              {trail.length > 0 && (
                <>
                  <span className="font-bold text-[#3a3a38]">Your answers: </span>
                  {trail.join(" · ")}
                </>
              )}
            </p>
            <div className="flex gap-5 text-[15px] font-bold">
              <button type="button" onClick={back} className={`rounded underline decoration-2 underline-offset-4 ${FOCUS}`}>Back</button>
              <button type="button" onClick={restart} className={`rounded underline decoration-2 underline-offset-4 ${FOCUS}`}>Start over</button>
            </div>
          </div>
        )}

        {stage === "test" && test && question && (
          <TestCard key={test.asked} headingRef={headingRef} theme={theme} test={test} question={question} max={maxTestQuestions(test.total)} onAnswer={answerQuestion} />
        )}
        {stage === "result" && level && (combo || plan) && (
          <PlanHead headingRef={headingRef} title={combo ? combo.title : plan!.title} level={level} steps={stepsOf()} areas={combo?.areas} />
        )}
        {body && (
          <>
            <div className="flex items-center gap-4 sm:gap-6">
              <Mascot eager name="miso" className="w-20 flex-none sm:w-28" />
              <h2 ref={headingRef} tabIndex={-1} className="scroll-mt-28 text-[21px] font-extrabold leading-snug tracking-[-0.01em] outline-none sm:text-[26px]">{say}</h2>
            </div>
            <div className="mt-7">{body}</div>
          </>
        )}
      </Card>

      {stage === "result" && level && (combo || plan) && (
        <PlanBody
          site={site}
          theme={theme}
          level={level}
          steps={stepsOf()}
          combo={combo}
          plan={plan}
          notes={area && track ? [experienceNote(area, track, level.start), motivationNote(area, answers)] : []}
          tool={TOOLS.find((t) => t.href === TOOL_FOR[`${area}/${answers.goal}`])}
          onRestart={restart}
        />
      )}
    </ToolShell>
  );

  function stepsOf(): Step[] {
    if (combo) return comboSteps(combo, level!.start);
    const { track: name, target } = plan!;
    return [{ track: name, start: level!.start, target, total: levelsOf(name).length, work: remainingWork(name, level!.start, target) }];
  }
}

/* ---------------- choices ---------------- */

function AreaTiles({ onPick }: { onPick: (id: AreaId) => void }) {
  return (
    <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
      {AREA_ORDER.map((id) => (
        <button
          key={id}
          type="button"
          onClick={() => onPick(id)}
          className={`flex flex-col items-center justify-end rounded-[22px] px-3 pb-4 pt-3 transition-opacity hover:opacity-80 ${FOCUS}`}
          style={{ background: THEMES[id].tint }}
        >
          <Mascot eager name={AREA_MASCOT[id]} className="w-20 sm:w-24" />
          <span className="mt-2 text-[17px] font-extrabold text-[#121212]">{areaName(id)}</span>
        </button>
      ))}
    </div>
  );
}

function Options({ theme, options, className = "" }: { theme: ToolTheme; options: { label: string; sub?: string; onClick: () => void }[]; className?: string }) {
  return (
    <div className={`grid grid-cols-1 gap-3 sm:grid-cols-2 ${className}`}>
      {options.map((o) => (
        <button
          key={o.label}
          type="button"
          onClick={o.onClick}
          className={`rounded-[20px] px-5 py-4 text-left transition-opacity hover:opacity-80 ${FOCUS}`}
          style={{ background: tintOf(theme) }}
        >
          <span className="block text-[16px] font-bold text-[#121212]">{o.label}</span>
          {o.sub && <span className="mt-1 block text-[14px] leading-6 text-[#3a3a38]">{o.sub}</span>}
        </button>
      ))}
    </div>
  );
}

function LevelPicker({ theme, track, maxQuestions, onTest, onPick }: { theme: ToolTheme; track: string; maxQuestions: number; onTest: () => void; onPick: (n: number) => void }) {
  const [open, setOpen] = useState(!canTest(track));
  return (
    <>
      <div className="flex flex-wrap gap-3">
        {canTest(track) && (
          <button type="button" onClick={onTest} className={`rounded-xl px-6 py-3.5 text-[16px] font-bold ${THEMES[theme].button} ${FOCUS}`}>
            Test me (up to {maxQuestions} questions)
          </button>
        )}
        <button
          type="button"
          aria-expanded={open}
          onClick={() => setOpen((o) => !o)}
          className={`rounded-xl bg-[#EEEEEC] px-6 py-3.5 text-[16px] font-bold text-[#121212] transition-opacity hover:opacity-80 ${FOCUS}`}
        >
          I&apos;ll pick my level
        </button>
      </div>
      {open && (
        <ol className="mt-6 grid grid-cols-1 gap-2 sm:grid-cols-2">
          {levelsOf(track).map((l, i) => (
            <li key={i}>
              <button
                type="button"
                onClick={() => onPick(i + 1)}
                className={`h-full w-full rounded-2xl px-4 py-3 text-left transition-opacity hover:opacity-80 ${FOCUS}`}
                style={{ background: tintOf(theme) }}
              >
                <span className="block text-[15px] font-extrabold text-[#121212]">Level {i + 1}</span>
                <span className="block text-[14px] leading-5 text-[#3a3a38]">{l.about}</span>
              </button>
            </li>
          ))}
        </ol>
      )}
    </>
  );
}

/* ---------------- level test ---------------- */

function TestCard({
  headingRef,
  theme,
  test,
  question,
  max,
  onAnswer,
}: {
  headingRef: React.RefObject<HTMLHeadingElement | null>;
  theme: ToolTheme;
  test: TestState;
  question: TestQuestion;
  max: number;
  onAnswer: (right: boolean) => void;
}) {
  const [picked, setPicked] = useState<number | null>(null); // -1 = "I don't know"
  const nextRef = useRef<HTMLButtonElement | null>(null);
  const done = picked !== null;
  const right = picked === question.correctIndex;
  const last = done && testOver(answerTest(test, question.level, right));
  useEffect(() => {
    if (done) nextRef.current?.focus();
  }, [done]);

  const row = `flex w-full items-center justify-between gap-3 rounded-2xl border-2 px-4 py-3 text-left text-[16px] font-bold text-[#121212] ${FOCUS}`;
  return (
    <div>
      <p className="text-[14px] font-bold text-[#5c5c58]">Question {test.asked + 1} of up to {max}</p>
      <h2 ref={headingRef} tabIndex={-1} className="mt-2 scroll-mt-28 text-[21px] font-extrabold leading-snug tracking-[-0.01em] outline-none sm:text-[26px]">{question.prompt}</h2>
      {question.how && <p className={`mt-2 ${TEXT}`}>{question.how}</p>}
      {question.quote && <blockquote className="mt-4 whitespace-pre-line rounded-2xl bg-[#F6F6F4] px-5 py-4 text-[16px] leading-7">{question.quote}</blockquote>}
      {question.code && (
        <pre tabIndex={0} className={`mt-4 overflow-x-auto rounded-2xl bg-[#121212] px-5 py-4 font-[family-name:var(--font-geist-mono)] text-[14px] leading-6 text-white ${FOCUS}`}>{question.code}</pre>
      )}
      <div className="mt-6 grid gap-2.5">
        {question.options.map((o, i) => {
          const isRight = done && i === question.correctIndex;
          const isWrong = done && i === picked && !right;
          return (
            <button
              key={i}
              type="button"
              disabled={done}
              onClick={() => setPicked(i)}
              className={`${row} ${done ? "" : "hover:border-[#121212]"}`}
              style={{ borderColor: isRight ? "#127D4D" : isWrong ? "#C0362C" : "#e0e0dc", background: isRight ? "#D3F6E4" : isWrong ? "#FDECEA" : "#fff" }}
            >
              <span className="min-w-0 whitespace-pre-line break-words">{o}</span>
              {isRight && <span className="flex-none text-[14px] text-[#127D4D]">✓ Right answer</span>}
              {isWrong && <span className="flex-none text-[14px] text-[#C0362C]">✗ Your answer</span>}
            </button>
          );
        })}
        <button type="button" disabled={done} onClick={() => setPicked(-1)} className={`${row} border-dashed ${done ? "" : "hover:border-[#121212]"}`} style={{ borderColor: picked === -1 ? "#121212" : "#c9c9c5" }}>
          I don&apos;t know
        </button>
      </div>
      <div role="status" className="mt-5 min-h-7 text-[16px] font-bold">
        {done &&
          (last
            ? right ? "Right! That was the last one." : picked === -1 ? "Honest, I like that. That was the last one." : "Not quite. That was the last one."
            : right ? "Right! I'll make the next one harder." : picked === -1 ? "Honest, I like that. Next one is easier." : "Not quite. Next one is a bit easier.")}
      </div>
      {done && (
        <button ref={nextRef} type="button" onClick={() => onAnswer(right)} className={`mt-3 rounded-xl px-6 py-3.5 text-[16px] font-bold ${THEMES[theme].button} ${FOCUS}`}>
          {last ? "See my level" : "Next question"}
        </button>
      )}
    </div>
  );
}

/* ---------------- plan ---------------- */

const range = (s: Step) => (s.start > s.target ? `you already know it up to Level ${s.target}` : s.start === s.target ? `Level ${s.target}` : `Level ${s.start} → ${s.target}`);

function PlanHead({ headingRef, title, level, steps, areas }: { headingRef: React.RefObject<HTMLHeadingElement | null>; title: string; level: Level; steps: Step[]; areas?: AreaId[] }) {
  const reached = sumWork(steps).nodes === 0;
  const verdict =
    level.source === "picked"
      ? "Here's your plan."
      : level.all
        ? `${level.right} of ${level.asked}?! You know this stuff.`
        : level.right === 0
          ? "No worries at all. Everyone starts somewhere."
          : `${level.right} of ${level.asked} right. Purr-fect. I'd start you at Level ${level.start}.`;
  return (
    <div className="flex items-start gap-4 sm:gap-6">
      <Mascot eager name="miso" className="w-20 flex-none sm:w-28" />
      <div className="min-w-0">
        <p className="text-[16px] font-bold leading-7 text-[#3a3a38]">{verdict}{reached && " You're already there! Time for a new goal?"}</p>
        <h2 ref={headingRef} tabIndex={-1} className="mt-2 scroll-mt-28 text-[26px] font-extrabold leading-[1.1] tracking-[-0.02em] outline-none sm:text-[38px]">{title}</h2>
        <p className="mt-2 text-[17px] font-bold">
          {areas ? `${steps.length} tracks · ${areas.map(areaName).join(" + ")}` : `${steps[0].track} · ${range(steps[0])}${steps[0].start > steps[0].target ? "" : ` of ${steps[0].total}`}`}
        </p>
      </div>
    </div>
  );
}

function PlanBody({
  site,
  theme,
  level,
  steps,
  combo,
  plan,
  notes,
  tool,
  onRestart,
}: {
  site: SiteTrack[];
  theme: ToolTheme;
  level: Level;
  steps: Step[];
  combo: Combo | null;
  plan: ReturnType<typeof goalPlan> | null;
  notes: string[];
  tool?: { href: string; title: string; text: string };
  onRestart: () => void;
}) {
  const [perDay, setPerDay] = useState(3);
  const t = THEMES[theme];
  const link = `font-bold underline decoration-2 underline-offset-4 rounded ${FOCUS}`;
  const onSite = (track: string) => site.find((s) => s.track === track);
  const work = sumWork(steps);
  const days = daysAtPace(work, perDay);
  const next = steps.find((s) => s.work.nodes > 0) ?? steps[0];
  const nextSite = onSite(next.track);
  // levels 1 and 2 are on the website, with the website's own title as the link text
  const upNext = nextLessons(next.track, next.start, 3).map((l) => ({ ...l, here: nextSite?.levels[l.level - 1]?.[l.index] }));
  const first = upNext[0]?.here;
  const inAppOnly = next.start > 2;
  const headline = days <= 14 ? "That's close! One cozy sprint and you're there." : days <= 90 ? "A proper adventure. Step by step, paw by paw." : "A big goal. I like it. One lesson at a time, I'll be right here.";

  return (
    <>
      <div className="grid items-start gap-6 lg:grid-cols-2">
        <Card>
          <h3 className={H3}>Where you start</h3>
          <p className={`mt-2 ${TEXT}`}>
            {level.source === "test" ? `My test says Level ${level.start} in ${steps[0].track} (${level.right} of ${level.asked} right).` : `You picked Level ${level.start} in ${steps[0].track}.`}
            {next !== steps[0] && ` That's enough for this plan, so you go on with ${next.track}.`}
          </p>
          <p className="mt-5 text-[15px] font-bold">Next up in {next.track}</p>
          <ol className="mt-2 space-y-2">
            {upNext.map((l, i) => (
              <li key={`${l.level}-${l.index}`} className={`flex gap-3 ${TEXT}`}>
                <span className={`font-extrabold ${t.accentText}`}>{i + 1}</span>
                <span className="min-w-0">
                  Level {l.level}: {l.here ? <Link href={l.here.url} className={link}>{l.here.title}</Link> : `${l.title} (in the app)`}
                </span>
              </li>
            ))}
          </ol>
          <p className={`mt-5 ${TEXT}`}>
            {inAppOnly
              ? `Level ${next.start} is only in the SwipeFuture app, which is coming soon. On this website you can do levels 1 and 2 of ${next.track} as a warm-up.`
              : `Levels 1 and 2 of ${next.track} are free on this website. From level 3 on, the track is only in the SwipeFuture app, which is coming soon.`}
          </p>
          <div className="mt-5 flex flex-wrap items-center gap-x-6 gap-y-4">
            {nextSite && (
              <Link href={first ? first.url : nextSite.url} className={`inline-block rounded-xl px-6 py-3.5 text-[16px] font-bold ${t.button} ${FOCUS}`}>
                {first ? "Start the first lesson" : "See levels 1 and 2"}
              </Link>
            )}
            {nextSite && first && <Link href={nextSite.url} className={`text-[16px] ${link}`}>All {nextSite.lessons} free lessons</Link>}
            {!first && <Link href="/apps" className={`text-[16px] ${link}`}>About the app</Link>}
          </div>
        </Card>

        {work.nodes > 0 ? (
          <Card>
            <h3 className={H3}>How long will it take?</h3>
            <p className={`mt-2 ${TEXT}`}>{work.lessons} lessons + {work.quizzes} quizzes & tests to go.</p>
            <p id="per-day" className="mt-5 text-[15px] font-bold">How many do you want to do a day?</p>
            <div className="mt-2" role="group" aria-labelledby="per-day">
              <Chips theme={theme} options={[1, 2, 3, 5, 10]} value={perDay} onChange={setPerDay} />
            </div>
            <p aria-live="polite" className={`mt-4 ${TEXT}`}>
              With {perDay} a day, you&apos;re there in <strong className="font-extrabold text-[#121212]">{formatSpan(days)}</strong>. {headline}
            </p>
            <p className="mt-4 border-t-2 border-[#ececea] pt-4 text-[15px] leading-6 text-[#5c5c58]">
              In the app, a lesson costs {LESSON_TOKENS} tokens and a quiz or test {QUIZ_TOKENS}. With the {FREE_DAILY_TOKENS.toLocaleString("en-US")} tokens a day of the free plan, the
              fastest way takes {formatSpan(daysAtLimit(work, FREE_DAILY_TOKENS))}. The lessons on this website cost nothing.
            </p>
          </Card>
        ) : (
          <Card>
            <h3 className={H3}>Nothing left for this goal</h3>
            <p className={`mt-2 ${TEXT}`}>This goal needs {steps[0].track} up to Level {steps[0].target}, and you&apos;re already past that. Keep going in the same track, or look for a new goal.</p>
            <button type="button" onClick={onRestart} className={`mt-5 rounded-xl px-6 py-3.5 text-[16px] font-bold ${t.button} ${FOCUS}`}>Find a new goal</button>
          </Card>
        )}
      </div>

      {combo && (
        <Card>
          <h3 className={H3}>Your tracks</h3>
          <p className={`mt-2 ${TEXT}`}>{combo.pitch}</p>
          <TrackList rows={steps.map((s) => ({ track: s.track, info: range(s) }))} onSite={onSite} numbered />
        </Card>
      )}

      {plan && (
        <Card>
          <h3 className={H3}>What you&apos;ll be able to do</h3>
          <p className={`mt-2 ${TEXT}`}>Up to Level {plan.target} you cover {plan.milestone}.</p>
          {notes.map((n) => <p key={n} className={`mt-3 ${TEXT}`}>{n}</p>)}
        </Card>
      )}

      {plan && plan.also.length > 0 && (
        <Card>
          <h3 className={H3}>Also worth it</h3>
          <TrackList rows={plan.also.map((a) => ({ track: a.track, info: `up to Level ${a.target}`, text: a.text }))} onSite={onSite} />
        </Card>
      )}

      {plan && (
        <div className="grid items-start gap-6 lg:grid-cols-2">
          <ListCard title="Beyond the app" items={plan.extras} accent={t.accentText} />
          <ListCard title="Road to pro" items={plan.proPath} accent={t.accentText} />
        </div>
      )}

      {tool && (
        <Card>
          <h3 className={H3}>A free tool for this goal</h3>
          <p className={`mt-2 ${TEXT}`}><Link href={tool.href} className={link}>{tool.title}</Link>: {tool.text}</p>
        </Card>
      )}

      {/* the page shell adds this note for a single area, a mix needs its own */}
      {combo?.areas.includes("finance") && <AdviceNote area="finance" />}
      {combo?.areas.includes("growth") && <AdviceNote area="growth" />}
    </>
  );
}

function TrackList({ rows, onSite, numbered = false }: { rows: { track: string; info: string; text?: string }[]; onSite: (track: string) => SiteTrack | undefined; numbered?: boolean }) {
  return (
    <ol className="mt-4 space-y-3">
      {rows.map((r, i) => {
        const here = onSite(r.track);
        return (
          <li key={r.track} className="rounded-2xl px-5 py-4" style={{ background: THEMES[areaOfTrack(r.track)].tint }}>
            <div className="flex flex-wrap items-baseline justify-between gap-x-5 gap-y-1">
              <span className="text-[17px] font-extrabold">{numbered && `${i + 1}. `}{r.track}</span>
              <span className="text-[15px] font-bold text-[#3a3a38]">{r.info}</span>
            </div>
            {r.text && <p className="mt-1.5 text-[15px] leading-6 text-[#3a3a38]">{r.text}</p>}
            {here && (
              <Link href={here.url} className={`mt-2 inline-block rounded text-[15px] font-bold underline decoration-2 underline-offset-4 ${FOCUS}`}>
                {here.lessons} free lessons (levels 1 and 2)
              </Link>
            )}
          </li>
        );
      })}
    </ol>
  );
}

function ListCard({ title, items, accent }: { title: string; items: string[]; accent: string }) {
  return (
    <Card>
      <h3 className={H3}>{title}</h3>
      <ol className="mt-3 space-y-2.5">
        {items.map((text, i) => (
          <li key={text} className={`flex gap-3 ${TEXT}`}>
            <span className={`font-extrabold ${accent}`}>{i + 1}</span>
            <span className="min-w-0">{text}</span>
          </li>
        ))}
      </ol>
    </Card>
  );
}

/** Choice colour: the area's tint, the house blue while no area is picked. */
function tintOf(theme: ToolTheme) {
  return theme === "neutral" ? "#D9E8FF" : THEMES[theme].tint;
}

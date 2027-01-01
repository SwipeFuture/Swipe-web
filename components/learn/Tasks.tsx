"use client";

import { useEffect, useLayoutEffect, useRef, useState, type PointerEvent as RPointerEvent, type ReactNode } from "react";
import type { Choose, Find, Gaps, Order, Quiz, Swipe, Task } from "@/lib/learn";
import { BUTTON, BUTTON_QUIET, Card, CODE_LINE, CodePanel, EditorTab, fileName, FOCUS, LineNo, Rich, Title, tokenize } from "./rich";

// The five scored task types of the app, playable with mouse, touch and keyboard.
// lesson: a wrong answer explains why, then you try again (solution after two misses)
// quiz:   one attempt, then the solution is shown
// Options, blocks, rows and cards are mixed like in the app. The mix depends only on the
// title and the attempt, so server and browser draw the same page.

type Mode = "lesson" | "quiz";
type Props<T> = { block: T; track: string; mode: Mode; round: number; onResult?: (ok: boolean) => void; as?: "h2" | "h3" };
type Phase = "open" | "wrong" | "right" | "solution";

function shuffled<T>(list: T[], key: string): T[] {
  let seed = 2166136261;
  for (const c of key) seed = Math.imul(seed ^ c.charCodeAt(0), 16777619);
  const random = () => {
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  const a = list.slice();
  for (let i = a.length - 1; i > 0; i -= 1) {
    const j = Math.floor(random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

function useTask(mode: Mode, onResult?: (ok: boolean) => void) {
  const [phase, setPhase] = useState<Phase>("open");
  const [missed, setMissed] = useState(false); // solution shown because the answer was wrong
  const [why, setWhy] = useState<string[]>([]);
  const [misses, setMisses] = useState(0);
  const reported = useRef(false);
  const report = (ok: boolean) => {
    if (reported.current) return;
    reported.current = true;
    onResult?.(ok);
  };
  return {
    phase,
    missed,
    why,
    misses,
    done: phase === "right" || phase === "solution",
    /** final: no second attempt, even in a lesson */
    submit(ok: boolean, reasons: string[], final = mode === "quiz") {
      report(ok);
      setWhy(ok ? [] : reasons);
      if (ok) return setPhase("right");
      setMisses((n) => n + 1);
      setMissed(final);
      setPhase(final ? "solution" : "wrong");
    },
    reopen() {
      setWhy([]);
      setPhase("open");
    },
    solve() {
      report(false);
      setWhy([]);
      setMissed(false);
      setPhase("solution");
    },
  };
}
type TaskState = ReturnType<typeof useTask>;

const Icon = ({ ok }: { ok: boolean }) => (
  <svg aria-hidden width="20" height="20" viewBox="0 0 20 20" className="flex-none">
    <circle cx="10" cy="10" r="10" fill={ok ? "#0F6B40" : "#C62828"} />
    <path d={ok ? "M5.5 10.5l3 3 6-6.5" : "M6.5 6.5l7 7M13.5 6.5l-7 7"} stroke="#fff" strokeWidth="2.4" fill="none" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

const HOW = {
  gaps: (b: Gaps) => (b.slots.length === 1 ? "Tap the block that fits the gap." : "Drag each block into its gap."),
  order: () => "Drag into the right order, first one on top.",
  find: (b: Find) => (b.mono ? "Tap the line with the mistake." : "Tap the one that is wrong."),
  choose: () => "Tap the right answer.",
  swipe: () => "Swipe each card to the side it belongs to.",
};

// Title on top, feedback and buttons below: the same for every task.
function Frame({ block, how, task, as, children, action }: { block: Task; how: string; task: TaskState; as?: "h2" | "h3"; children: ReactNode; action?: ReactNode }) {
  const [hint, setHint] = useState(false);
  const { phase, done, missed, why } = task;
  const good = phase === "right" || (phase === "solution" && !missed);
  return (
    <Card>
      <p className="mb-2 text-[15px] font-medium leading-6 text-[#4A4F57]">{how}</p>
      <Title text={block.title} type={block.type} as={as} />
      <div className="mt-5">{children}</div>
      <div aria-live="polite">
        {phase !== "open" && (
          <div className={`mt-5 rounded-2xl px-4 py-3.5 ${good ? "bg-[#E4F8ED]" : "bg-[#FFE9E9]"}`}>
            <p className="flex items-center gap-2 text-[16px] font-extrabold" style={{ color: good ? "#0F6B40" : "#B3201F" }}>
              <Icon ok={good} />
              {phase === "right" ? "Correct" : good ? "The solution" : "Not quite"}
            </p>
            {why.map((w) => <p key={w} className="mt-1.5 text-[16px] leading-7 text-[#121212]">{w}</p>)}
            {done && <p className="mt-1.5 text-[16px] leading-7 text-[#121212]">{block.explanation}</p>}
          </div>
        )}
        {hint && !done && block.help && (
          <p className="mt-4 rounded-2xl bg-[#F4F5F7] px-4 py-3.5 text-[16px] leading-7 text-[#26282c]"><b>Hint: </b><Rich text={block.help} /></p>
        )}
      </div>
      {!done && (
        <div className="mt-5 flex flex-wrap gap-2.5 empty:hidden">
          {action}
          {block.help && !hint && <button type="button" onClick={() => setHint(true)} className={`${BUTTON_QUIET} ${FOCUS}`}>Hint</button>}
          {task.misses >= 2 && <button type="button" onClick={task.solve} className={`${BUTTON_QUIET} ${FOCUS}`}>Show solution</button>}
        </div>
      )}
    </Card>
  );
}

// ------------------------------------------------------------------ choose
function ChooseTask({ block, track, mode, round, onResult, as }: Props<Choose>) {
  const task = useTask(mode, onResult);
  const [options] = useState(() => shuffled(block.options, `${block.title}${round}`));
  const [out, setOut] = useState<number[]>([]); // tried and wrong
  const pick = (i: number) => {
    if (task.done || out.includes(i)) return;
    const o = options[i];
    if (!o.right) setOut([...out, i]);
    task.submit(!!o.right, o.why ? [o.why] : []);
  };
  return (
    <Frame block={block} how={block.how ?? HOW.choose()} task={task} as={as}>
      <div className="space-y-4">
        {block.code && <CodePanel code={block.code} track={track} plain />}
        {block.quote && <blockquote className="rounded-2xl bg-[#F4F5F7] px-4 py-3.5 text-[17px] font-medium leading-7 text-[#121212]">{block.quote}</blockquote>}
        <div className="grid gap-2.5">
          {options.map((o, i) => {
            const good = task.done && o.right;
            const bad = out.includes(i);
            const off = task.done || bad;
            return (
              <button
                key={i}
                type="button"
                aria-disabled={off}
                onClick={() => pick(i)}
                className={`flex w-full items-center justify-between gap-3 rounded-xl border-2 px-4 py-3.5 text-left text-[16px] font-bold leading-6 text-[#121212] ${FOCUS} ${
                  good ? "border-[#0F6B40] bg-[#E4F8ED]" : bad ? "border-[#C62828] bg-[#FFE9E9]" : off ? "cursor-default border-[#ECEEF1] bg-white" : "border-[#D5D8DE] bg-white hover:border-[#121212]"
                }`}
              >
                <span className="min-w-0 whitespace-pre-wrap">{o.text}</span>
                {(good || bad) && <><Icon ok={!!good} /><span className="sr-only">{good ? "right answer" : "wrong answer"}</span></>}
              </button>
            );
          })}
        </div>
      </div>
    </Frame>
  );
}

// ------------------------------------------------------------------ find the wrong line
function FindTask({ block, track, mode, onResult, as }: Props<Find>) {
  const task = useTask(mode, onResult);
  const [out, setOut] = useState<number[]>([]);
  const mono = !!block.mono;
  const file = mono ? fileName(block.lines.join("\n"), track) : null;
  const pick = (i: number) => {
    if (task.done || out.includes(i)) return;
    const ok = i === block.wrong;
    if (!ok) setOut([...out, i]);
    task.submit(ok, block.why[i] ? [block.why[i]] : []);
  };
  const type = mono ? CODE_LINE : "block text-[16px] font-semibold leading-7";
  return (
    <Frame block={block} how={block.how ?? HOW.find(block)} task={task} as={as}>
      <div className={`overflow-hidden rounded-2xl ${mono ? "bg-[#0F172A]" : "border-2 border-[#D5D8DE]"}`}>
        {file && <EditorTab name={file} />}
        <ol className={mono ? "py-1.5" : "divide-y-2 divide-[#ECEEF1]"}>
          {block.lines.map((l, i) => {
            const good = task.done && i === block.wrong;
            const bad = out.includes(i);
            const off = task.done || bad;
            return (
              <li key={i}>
                <button
                  type="button"
                  aria-disabled={off}
                  onClick={() => pick(i)}
                  className={`flex w-full items-start gap-2 px-3 text-left outline-none focus-visible:outline-3 focus-visible:-outline-offset-3 ${
                    mono
                      ? `py-2 text-[#E2E8F0] focus-visible:outline-white ${good ? "bg-[#4A1F2A]" : off ? "cursor-default" : "hover:bg-[#1E293B]"}`
                      : `py-3.5 text-[#121212] focus-visible:outline-[#0057C2] ${good ? "bg-[#FFE9E9]" : off ? "cursor-default" : "hover:bg-[#F4F5F7]"}`
                  }`}
                >
                  {mono && <LineNo n={i + 1} />}
                  <span className="min-w-0 flex-1">
                    <span className={`${type} ${good ? "line-through decoration-2" : ""}`} style={good ? { color: mono ? "#FCA5A5" : "#B3201F" } : undefined}>{l || " "}</span>
                    {good && (
                      <span className={`${type} mt-1`} style={{ color: mono ? "#4ADE80" : "#0F6B40" }}>
                        <span className="sr-only">Corrected: </span>
                        {mono ? block.fixed : <Rich text={block.fixed} />}
                      </span>
                    )}
                  </span>
                  {bad && (
                    <span className={`flex-none pt-0.5 text-[13px] font-bold ${mono ? "text-[#CBD5E1]" : "text-[#4A4F57]"}`}>This one is fine</span>
                  )}
                </button>
              </li>
            );
          })}
        </ol>
      </div>
    </Frame>
  );
}

// ------------------------------------------------------------------ order
function OrderTask({ block, mode, round, onResult, as }: Props<Order>) {
  const task = useTask(mode, onResult);
  const right = block.items.map((_, i) => i);
  const [order, setOrder] = useState(() => {
    const o = shuffled(right, `${block.title}${round}`);
    return o.every((x, i) => x === i) ? [...o.slice(1), o[0]] : o;
  });
  const [bad, setBad] = useState<number[]>([]);
  const [held, setHeld] = useState<number | null>(null);
  const [said, setSaid] = useState("");
  const rows = useRef<Record<number, HTMLLIElement | null>>({});
  const focus = useRef<{ id: number; dir: number } | null>(null);
  const locked = task.phase !== "open";

  // a moved row takes the keyboard focus with it
  useLayoutEffect(() => {
    const f = focus.current;
    if (!f) return;
    focus.current = null;
    const both = rows.current[f.id]?.querySelectorAll<HTMLButtonElement>("button");
    const want = both?.[f.dir < 0 ? 0 : 1];
    (want?.disabled ? both?.[f.dir < 0 ? 1 : 0] : want)?.focus({ preventScroll: true });
  }, [order]);

  const step = (id: number, dir: number) => {
    const at = order.indexOf(id);
    const next = order.slice();
    [next[at], next[at + dir]] = [next[at + dir], next[at]];
    focus.current = { id, dir };
    setOrder(next);
    setSaid(`Now at position ${at + dir + 1} of ${order.length}.`);
  };
  // drag: with the mouse anywhere on the row, with a finger on the handle
  const down = (e: RPointerEvent, id: number) => {
    const el = e.target as HTMLElement;
    if (locked || e.button !== 0 || el.closest("button") || (e.pointerType !== "mouse" && !el.closest("[data-grip]"))) return;
    e.preventDefault();
    setHeld(id);
    const move = (ev: PointerEvent) => {
      setOrder((o) => {
        const others = o.filter((x) => x !== id);
        const at = others.filter((x) => {
          const r = rows.current[x]?.getBoundingClientRect();
          return !!r && ev.clientY > r.top + r.height / 2;
        }).length;
        const next = [...others.slice(0, at), id, ...others.slice(at)];
        return next.every((x, i) => x === o[i]) ? o : next;
      });
    };
    const up = () => {
      setHeld(null);
      window.removeEventListener("pointermove", move);
      window.removeEventListener("pointerup", up);
      window.removeEventListener("pointercancel", up);
    };
    window.addEventListener("pointermove", move);
    window.addEventListener("pointerup", up);
    window.addEventListener("pointercancel", up);
  };
  const check = () => {
    // the first neighbouring pair that is the wrong way round, as in the app
    const k = right.slice(0, -1).find((i) => order.indexOf(i) > order.indexOf(i + 1));
    setBad(k === undefined ? [] : [k, k + 1]);
    task.submit(k === undefined, k === undefined ? [] : [block.why[k]]);
  };
  const shown = task.done ? right : order;
  return (
    <Frame
      block={block}
      how={block.how ?? HOW.order()}
      task={task}
      as={as}
      action={
        task.phase === "wrong" ? (
          <button type="button" onClick={() => { setBad([]); task.reopen(); }} className={`${BUTTON} ${FOCUS}`}>Try again</button>
        ) : (
          <button type="button" onClick={check} className={`${BUTTON} ${FOCUS}`}>Check</button>
        )
      }
    >
      <ol className="space-y-2.5">
        {shown.map((id, k) => {
          const wrong = !task.done && bad.includes(id);
          return (
            <li key={id} ref={(n) => { rows.current[id] = n; }} onPointerDown={(e) => down(e, id)} className={`flex items-center gap-2.5 ${locked ? "" : "cursor-grab select-none active:cursor-grabbing"}`}>
              <span aria-hidden className={`flex h-7 w-7 flex-none items-center justify-center rounded-full text-[14px] font-extrabold text-white ${task.done ? "bg-[#0F6B40]" : wrong ? "bg-[#C62828]" : "bg-[#121212]"}`}>{k + 1}</span>
              <div
                className={`flex min-h-14 min-w-0 flex-1 items-center gap-2.5 rounded-xl border-2 px-3 py-2 ${
                  task.done ? "border-[#0F6B40]" : wrong ? "border-[#C62828]" : held === id ? "border-[#121212]" : "border-[#D5D8DE]"
                } ${block.mono ? "bg-[#0F172A] text-[#E2E8F0]" : task.done ? "bg-[#E4F8ED]" : wrong ? "bg-[#FFE9E9]" : held === id ? "bg-[var(--soft)]" : "bg-white"}`}
              >
                {!locked && (
                  <span data-grip aria-hidden className="-my-2 -ml-3 flex w-8 flex-none touch-none items-center justify-center self-stretch">
                    <svg width="10" height="16" viewBox="0 0 10 16" fill={block.mono ? "#94A3B8" : "#8B9099"}>
                      {[2, 8, 14].flatMap((cy) => [2, 8].map((cx) => <circle key={`${cx}-${cy}`} cx={cx} cy={cy} r="1.6" />))}
                    </svg>
                  </span>
                )}
                <span className={`min-w-0 flex-1 ${block.mono ? CODE_LINE : "text-[16px] font-bold leading-6 text-[#121212]"}`}>{block.items[id]}</span>
                {wrong && <span className="sr-only">(wrong place)</span>}
                {!locked && (
                  <span className="flex flex-none flex-col gap-1">
                    {[-1, 1].map((dir) => (
                      <button
                        key={dir}
                        type="button"
                        disabled={dir < 0 ? k === 0 : k === order.length - 1}
                        aria-label={`Move ${dir < 0 ? "up" : "down"}: ${block.items[id]}`}
                        onClick={() => step(id, dir)}
                        className={`flex h-7 w-9 items-center justify-center rounded-lg bg-[#ECEEF1] text-[#121212] hover:bg-[#D5D8DE] disabled:opacity-35 ${FOCUS}`}
                      >
                        <svg aria-hidden width="12" height="8" viewBox="0 0 12 8"><path d={dir < 0 ? "M1 7l5-5 5 5" : "M1 1l5 5 5-5"} stroke="currentColor" strokeWidth="2.2" fill="none" strokeLinecap="round" strokeLinejoin="round" /></svg>
                      </button>
                    ))}
                  </span>
                )}
              </div>
            </li>
          );
        })}
      </ol>
      <p aria-live="polite" className="sr-only">{said}</p>
    </Frame>
  );
}

// ------------------------------------------------------------------ gaps
type Piece = { slot: number; after?: { t: string; c: string | null } } | { slot?: undefined; t: string; c: string | null };
// one line as words (with their colour) and gaps
function piecesOf(line: string, code: boolean): Piece[] {
  // a gap becomes one private character first, so the colouring can't cut it up
  const safe = line.replace(/\[\[(\d+)\]\]/g, (_, n) => String.fromCharCode(0xe000 + Number(n)));
  const out: Piece[] = [];
  for (const k of code ? tokenize(safe) : [{ t: safe, c: null }])
    for (const part of k.t.split(/([\ue000-\ue0ff])/)) {
      if (/^[\ue000-\ue0ff]$/.test(part)) {
        out.push({ slot: part.charCodeAt(0) - 0xe000 });
        continue;
      }
      if (!part) continue;
      // a full stop or comma must not wrap away from its gap
      const prev = out[out.length - 1];
      const stick = prev?.slot !== undefined && !prev.after ? (part.match(/^[^\s\w]+/)?.[0] ?? "") : "";
      if (stick && prev?.slot !== undefined) prev.after = { t: stick, c: k.c };
      if (part.length > stick.length) out.push({ t: part.slice(stick.length), c: k.c });
    }
  return out;
}

function GapsTask({ block, track, mode, round, onResult, as }: Props<Gaps>) {
  const task = useTask(mode, onResult);
  const { slots } = block;
  const code = !!block.mono;
  const [chips] = useState(() => shuffled(block.blocks.map((text, id) => ({ id, text })), `${block.title}${round}`));
  const [fill, setFill] = useState<(number | null)[]>(() => slots.map(() => null));
  const [fixed, setFixed] = useState<boolean[]>(() => slots.map(() => false)); // right in an earlier try
  const [active, setActive] = useState(0);
  const [drag, setDrag] = useState<{ id: number; dx: number; dy: number; over: number | null } | null>(null);
  const root = useRef<HTMLDivElement>(null);
  const skipClick = useRef(false);
  const textOf = (id: number | null) => (id === null ? "" : block.blocks[id]);
  const locked = task.phase !== "open";
  const full = fill.every((x) => x !== null);

  const put = (id: number, slot: number) => {
    const next = fill.slice();
    const from = next.indexOf(id);
    if (from >= 0) next[from] = next[slot]; // from gap to gap: swap
    next[slot] = id;
    setFill(next);
    const empty = next.indexOf(null);
    if (empty >= 0) setActive(empty);
  };
  const takeOut = (slot: number) => {
    setFill(fill.map((x, i) => (i === slot ? null : x)));
    setActive(slot);
  };
  const tapChip = (id: number) => {
    if (skipClick.current || locked) return;
    const slot = slots.length === 1 ? 0 : fill[active] === null ? active : fill.indexOf(null);
    if (slot >= 0 && !fixed[slot]) put(id, slot);
  };
  const tapGap = (slot: number) => {
    if (skipClick.current || locked || fixed[slot]) return;
    if (fill[slot] === null) setActive(slot);
    else takeOut(slot);
  };
  const down = (e: RPointerEvent, id: number | null) => {
    skipClick.current = false;
    if (locked || id === null || e.button !== 0) return;
    const { clientX: x0, clientY: y0 } = e;
    const from = fill.indexOf(id);
    if (from >= 0 && fixed[from]) return;
    let moving = false;
    const gapAt = (ev: PointerEvent) => {
      const el = document.elementsFromPoint(ev.clientX, ev.clientY).map((n) => n.closest<HTMLElement>("[data-gap]")).find((n) => n && root.current?.contains(n));
      const i = el ? Number(el.dataset.gap) : null;
      return i !== null && !fixed[i] ? i : null;
    };
    const move = (ev: PointerEvent) => {
      const dx = ev.clientX - x0;
      const dy = ev.clientY - y0;
      if (!moving && Math.abs(dx) + Math.abs(dy) < 7) return;
      moving = true;
      setDrag({ id, dx, dy, over: gapAt(ev) });
    };
    const end = (ev: PointerEvent) => {
      window.removeEventListener("pointermove", move);
      window.removeEventListener("pointerup", end);
      window.removeEventListener("pointercancel", end);
      setDrag(null);
      if (!moving || ev.type !== "pointerup") return;
      skipClick.current = true; // the click that follows a drag is not a tap
      setTimeout(() => { skipClick.current = false; }, 0);
      const slot = gapAt(ev);
      if (slot !== null && slot !== from) put(id, slot);
      else if (slot === null && from >= 0) takeOut(from);
    };
    window.addEventListener("pointermove", move);
    window.addEventListener("pointerup", end);
    window.addEventListener("pointercancel", end);
  };
  const check = () => {
    const ok = fill.map((id, i) => textOf(id) === slots[i].answer);
    const why = ok.flatMap((right, i) => (right ? [] : [slots[i].why[textOf(fill[i])]])).filter(Boolean);
    task.submit(ok.every(Boolean), [...new Set(why)]);
  };
  const retry = () => {
    const ok = fill.map((id, i) => textOf(id) === slots[i].answer);
    setFixed(ok);
    setFill(fill.map((id, i) => (ok[i] ? id : null)));
    setActive(ok.indexOf(false));
    task.reopen();
  };

  const moved = (id: number | null) => (drag && drag.id === id ? { transform: `translate(${drag.dx}px, ${drag.dy}px)`, position: "relative" as const, zIndex: 30, pointerEvents: "none" as const } : undefined);
  const width = `${Math.max(5, ...block.blocks.map((b) => b.length)) * (code ? 1 : 0.95) + 1}ch`;
  const gap = (i: number) => {
    const id = fill[i];
    const own = textOf(id);
    const right = own === slots[i].answer;
    const text = task.done ? slots[i].answer : own;
    const marked = locked || fixed[i];
    const ok = task.done || right;
    const cls =
      marked && text
        ? ok ? "border-[#0F6B40] bg-[#D3F6E4] text-[#121212]" : "border-[#C62828] bg-[#FFE3E3] text-[#121212]"
        : text
          ? "border-[#121212] bg-[var(--soft)] text-[#121212]"
          : `border-dashed ${code ? "bg-[#1E293B]" : "bg-[#F4F5F7]"} ${drag?.over === i || (active === i && slots.length > 1) ? (code ? "border-white" : "border-[#121212]") : code ? "border-[#7C8AA0]" : "border-[#8B9099]"}`;
    return (
      <>
        {task.missed && own && !right && <s className={`mr-1.5 ${code ? "text-[#FCA5A5]" : "text-[#B3201F]"}`}>{own}</s>}
        <button
          type="button"
          data-gap={i}
          aria-disabled={locked || fixed[i]}
          aria-label={`Gap ${i + 1}: ${text || "empty"}${marked && text ? (ok ? ", right" : ", wrong") : ""}`}
          onClick={() => tapGap(i)}
          onPointerDown={(e) => down(e, id)}
          className={`mx-0.5 my-0.5 inline-block min-h-9 max-w-full rounded-lg border-2 px-2 py-0.5 text-center align-middle font-bold leading-6 ${id !== null && !locked ? "touch-none" : ""} ${code ? "focus-visible:!outline-white" : ""} ${FOCUS} ${cls}`}
          style={{ minWidth: task.done ? undefined : `min(${width}, 60vw)`, ...moved(id) }}
        >
          {text || "\u00a0"}
        </button>
      </>
    );
  };
  const lines = block.text.split("\n");
  const file = code ? fileName(block.text, track) : null;
  const editor = !!file && lines.length > 1;
  return (
    <Frame
      block={block}
      how={block.how ?? HOW.gaps(block)}
      task={task}
      as={as}
      action={
        task.phase === "wrong" ? (
          <button type="button" onClick={retry} className={`${BUTTON} ${FOCUS}`}>Try again</button>
        ) : (
          <button type="button" disabled={!full} onClick={check} className={`${BUTTON} ${FOCUS}`}>Check</button>
        )
      }
    >
      <div ref={root}>
        <div className={code ? "rounded-2xl bg-[#0F172A]" : "rounded-2xl border-2 border-[#ECEEF1] px-4 py-4"}>
          {editor && <div className="overflow-hidden rounded-t-2xl"><EditorTab name={file} /></div>}
          <div className={code ? (editor ? "py-3 pr-3" : "px-4 py-3.5") : ""}>
            {lines.map((line, li) => (
              <div key={li} className={editor ? "flex items-center" : ""}>
                {editor && <LineNo n={li + 1} />}
                <p className={`min-h-6 min-w-0 flex-1 whitespace-pre-wrap ${code ? "font-mono text-[13.5px] leading-7 text-[#E2E8F0]" : "text-[18px] font-semibold leading-10 text-[#121212]"}`}>
                  {piecesOf(line, code).map((p, i) =>
                    p.slot === undefined ? (
                      <span key={i} style={p.c ? { color: p.c } : undefined}>{p.t}</span>
                    ) : (
                      <span key={i} className="inline-block max-w-full">{gap(p.slot)}{p.after && <span style={p.after.c ? { color: p.after.c } : undefined}>{p.after.t}</span>}</span>
                    )
                  )}
                </p>
              </div>
            ))}
          </div>
        </div>
        {!task.done && (
          <div className="mt-4 flex flex-wrap gap-2.5" role="group" aria-label="Blocks">
            {chips.map((c) => {
              const used = fill.includes(c.id);
              return (
                <button
                  key={c.id}
                  type="button"
                  disabled={used}
                  aria-disabled={locked}
                  onClick={() => tapChip(c.id)}
                  onPointerDown={(e) => down(e, c.id)}
                  className={`min-h-11 max-w-full touch-none select-none rounded-xl border-2 px-3.5 py-2 text-[#121212] ${FOCUS} ${code ? "font-mono text-[14px] font-bold" : "text-[16px] font-bold"} ${
                    used ? "border-dashed border-[#D5D8DE] bg-[#F4F5F7] !text-[#8B9099]" : drag?.id === c.id ? "border-[#121212] bg-[var(--soft)]" : "cursor-grab border-[#D5D8DE] bg-white hover:border-[#121212]"
                  }`}
                  style={used ? undefined : moved(c.id)}
                >
                  {c.text}
                </button>
              );
            })}
          </div>
        )}
      </div>
    </Frame>
  );
}

// ------------------------------------------------------------------ swipe left or right
const FAR = 90;
const SIDES = ["left", "right"] as const;
function SwipeTask({ block, mode, round, onResult, as }: Props<Swipe>) {
  const task = useTask(mode, onResult);
  const [cards] = useState(() => shuffled(block.cards, `${block.title}${round}`));
  const [at, setAt] = useState(0);
  const [wrong, setWrong] = useState<number[]>([]);
  const [miss, setMiss] = useState(false); // the card in front just went the wrong way
  const [dx, setDx] = useState(0);
  const [held, setHeld] = useState(false);
  const from = useRef<number | null>(null);
  const ok = useRef<HTMLButtonElement>(null);
  const first = useRef<HTMLButtonElement>(null);
  const end = useRef<HTMLDivElement>(null);
  const refocus = useRef(false);
  const card = cards[at];

  // keyboard focus follows: reason → "Got it" → next card → result
  useEffect(() => {
    if (!refocus.current) return;
    refocus.current = false;
    (miss ? ok.current : task.done ? end.current : first.current)?.focus({ preventScroll: true });
  }, [miss, at, task.done]);

  const next = (misses: number[]) => {
    setMiss(false);
    setDx(0);
    if (at + 1 < cards.length) return setAt(at + 1);
    refocus.current = true;
    const n = cards.length;
    task.submit(!misses.length, [`${n - misses.length} of ${n} right on the first swipe.`], true);
  };
  const send = (side: "left" | "right") => {
    if (miss || task.done) return;
    setDx(0);
    if (card.side === side) return next(wrong);
    refocus.current = true;
    setWrong([...wrong, at]);
    setMiss(true);
  };
  const up = () => {
    if (from.current === null) return;
    from.current = null;
    setHeld(false);
    if (Math.abs(dx) > FAR) send(dx < 0 ? "left" : "right");
    else setDx(0);
  };
  const text = (t: string, size: string) => (block.mono ? <span className={CODE_LINE}>{t}</span> : <span className={`block font-bold ${size}`}>{t}</span>);

  return (
    <Frame block={block} how={block.how ?? HOW.swipe()} task={task} as={as}>
      {task.done ? (
        <div ref={end} tabIndex={-1} className="grid grid-cols-2 gap-3 outline-none">
          {SIDES.map((side) => (
            <div key={side} className="min-w-0">
              <p className="text-[16px] font-extrabold leading-6 text-[#121212]">{block[side]}</p>
              <ul className="mt-2 space-y-2">
                {cards.map((c, i) =>
                  c.side !== side ? null : (
                    <li key={i} className={`rounded-xl border-2 p-2.5 ${wrong.includes(i) ? "border-[#C62828]" : "border-[#D5D8DE]"} ${block.mono ? "bg-[#0F172A] text-[#E2E8F0]" : "bg-white text-[#121212]"}`}>
                      {text(c.text, "text-[15px] leading-6")}
                      {wrong.includes(i) && <span className={`mt-1 block text-[13px] font-bold ${block.mono ? "text-[#FCA5A5]" : "text-[#B3201F]"}`}>You swiped it the other way</span>}
                    </li>
                  )
                )}
              </ul>
            </div>
          ))}
        </div>
      ) : (
        <div>
          <div className="overflow-hidden px-1 py-2">
            <div
              aria-live="polite"
              onPointerDown={(e) => {
                if (miss || e.button !== 0) return;
                from.current = e.clientX;
                setHeld(true);
                e.currentTarget.setPointerCapture(e.pointerId);
              }}
              onPointerMove={(e) => from.current !== null && setDx(e.clientX - from.current)}
              onPointerUp={up}
              onPointerCancel={() => { from.current = null; setHeld(false); setDx(0); }}
              className={`mx-auto flex min-h-40 max-w-md touch-pan-y select-none flex-col rounded-[20px] border-2 p-5 ${miss ? "border-[#C62828]" : "cursor-grab border-[#121212] active:cursor-grabbing"} ${block.mono ? "bg-[#0F172A] text-[#E2E8F0]" : "bg-white text-[#121212]"}`}
              style={{ transform: dx ? `translateX(${dx}px) rotate(${dx / 30}deg)` : undefined, transition: held ? "none" : "transform 160ms ease-out" }}
            >
              <p className={`text-[14px] font-bold ${block.mono ? "text-[#CBD5E1]" : "text-[#4A4F57]"}`}>{at + 1} of {cards.length}</p>
              <div className="flex flex-1 items-center py-3">{text(card.text, card.text.length < 60 ? "text-[20px] leading-7" : "text-[17px] leading-7")}</div>
            </div>
          </div>
          <div className="mt-3 grid grid-cols-2 gap-3">
            {SIDES.map((side) => {
              const here = miss && card.side === side;
              const toward = side === "left" ? dx < -30 : dx > 30;
              return (
                <button
                  key={side}
                  ref={side === "left" ? first : undefined}
                  type="button"
                  disabled={miss}
                  onClick={() => send(side)}
                  className={`min-h-20 min-w-0 rounded-xl border-2 px-3.5 py-3 text-left text-[16px] font-bold leading-6 text-[#121212] ${FOCUS} ${here ? "border-[#0F6B40] bg-[#E4F8ED]" : toward ? "border-[#121212] bg-[var(--soft)]" : `border-[#D5D8DE] bg-white ${miss ? "" : "hover:border-[#121212]"}`}`}
                >
                  <span aria-hidden className="block text-[18px] leading-5">{side === "left" ? "←" : "→"}</span>
                  {block[side]}
                </button>
              );
            })}
          </div>
          <div aria-live="polite">
            {miss && (
              <div className="mt-4 rounded-2xl bg-[#FFE9E9] px-4 py-3.5">
                <p className="text-[16px] leading-7 text-[#121212]"><b className="text-[#B3201F]">Other side. </b>{card.why}</p>
                <button ref={ok} type="button" onClick={() => { refocus.current = true; next(wrong); }} className={`mt-3 ${BUTTON} ${FOCUS}`}>Got it</button>
              </div>
            )}
          </div>
        </div>
      )}
    </Frame>
  );
}

// ------------------------------------------------------------------ one task, or a whole quiz
export function TaskCard({ block, track, mode = "lesson", round = 0, onResult, as }: { block: Task; track: string; mode?: Mode; round?: number; onResult?: (ok: boolean) => void; as?: "h2" | "h3" }) {
  const rest = { track, mode, round, onResult, as };
  switch (block.type) {
    case "choose": return <ChooseTask block={block} {...rest} />;
    case "find": return <FindTask block={block} {...rest} />;
    case "order": return <OrderTask block={block} {...rest} />;
    case "gaps": return <GapsTask block={block} {...rest} />;
    case "swipe": return <SwipeTask block={block} {...rest} />;
  }
}

const PASS = 60; // percent, same as in the app
export function QuizRunner({ quiz, label, track }: { quiz: Quiz; label: string; track: string }) {
  const [round, setRound] = useState(0);
  const [results, setResults] = useState<Record<number, boolean>>({});
  const top = useRef<HTMLDivElement>(null);
  const { questions } = quiz;
  const answered = Object.keys(results).length;
  const score = Object.values(results).filter(Boolean).length;
  const pct = Math.round((score / questions.length) * 100);
  const passed = score / questions.length >= PASS / 100;
  return (
    <section ref={top} className="scroll-mt-24">
      <div className="px-1">
        <p className="text-[15px] font-bold text-[var(--deep)]">{label}</p>
        <h2 className="mt-1 text-[22px] font-black leading-tight tracking-tight text-[#121212] [overflow-wrap:anywhere] sm:text-3xl">{quiz.title.replace(/^(Chapter Quiz|Level Test) — /, "")}</h2>
        <p className="mt-2 text-[15px] leading-6 text-[#4A4F57]">{questions.length} tasks, one try each. You pass with {PASS}%.</p>
      </div>
      <div key={round} className="mt-6 space-y-5">
        {questions.map((q, i) => (
          <TaskCard key={i} block={q} track={track} mode="quiz" round={round + 1} as="h3" onResult={(right) => setResults((r) => ({ ...r, [i]: right }))} />
        ))}
      </div>
      <div aria-live="polite" className="mt-5 rounded-[28px] bg-[#121212] p-6 text-white sm:p-8">
        {answered < questions.length ? (
          <p className="text-[16px] font-bold">{answered} of {questions.length} answered</p>
        ) : (
          <>
            <p className="text-3xl font-black">{score} of {questions.length} right ({pct}%)</p>
            <p className="mt-2 text-[16px] leading-7 text-[#D5D8DE]">{passed ? "Passed!" : `You need at least ${PASS}% to pass. Read the lessons once more and try again.`}</p>
            <button
              type="button"
              onClick={() => {
                setResults({});
                setRound((r) => r + 1);
                top.current?.scrollIntoView();
              }}
              className="mt-5 rounded-xl bg-white px-6 py-3 text-[15px] font-bold text-[#121212] outline-none hover:bg-[#ECEEF1] focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-white"
            >
              Try again
            </button>
          </>
        )}
      </div>
    </section>
  );
}

"use client";

import { useEffect, useRef, useState } from "react";
import type { Guess, Preview, Run, Screen, Try } from "@/lib/learn";
import { Bars, BUTTON_QUIET, Card, CODE_LINE, CodePanel, FOCUS, Output, Rich, Title, toneText } from "./rich";

// Pages you can play with. Nothing here is right or wrong.

const How = ({ children }: { children: React.ReactNode }) => <p className="mb-2 text-[15px] font-medium leading-6 text-[#4A4F57]">{children}</p>;
const tabCls = (on: boolean) =>
  `min-w-0 flex-1 rounded-xl border-2 px-3 py-2.5 text-[15px] font-bold text-[#121212] ${FOCUS} ${on ? "border-[#121212] bg-[var(--soft)]" : "border-[#D5D8DE] bg-white hover:border-[#121212]"}`;

export function GuessPage({ block }: { block: Guess }) {
  const [pick, setPick] = useState<number | null>(null);
  return (
    <Card>
      <How>Just a guess. Nothing can go wrong here.</How>
      <Title text={block.title} />
      <div className="mt-5 grid gap-2.5">
        {block.options.map((o, i) => (
          <button key={i} type="button" aria-pressed={pick === i} onClick={() => setPick(i)} className={`w-full text-left text-[16px] sm:text-[17px] ${tabCls(pick === i)} !px-4 !py-3.5`}>
            {o.text}
          </button>
        ))}
      </div>
      <div aria-live="polite">{pick !== null && <p className="mt-5 text-[17px] leading-8 text-[#26282c]"><Rich text={block.options[pick].reply} /></p>}</div>
    </Card>
  );
}

export function RunPage({ block, track }: { block: Run; track: string }) {
  const { runs } = block;
  const [tab, setTab] = useState(0);
  const [done, setDone] = useState<boolean[]>([]);
  const [live, setLive] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  useEffect(() => () => clearTimeout(timer.current), []);
  const run = runs[tab];
  const shown = !!done[tab] && !live;
  const start = () => {
    if (live) return;
    setLive(true);
    timer.current = setTimeout(() => {
      setLive(false);
      setDone((d) => runs.map((_, i) => i === tab || !!d[i]));
    }, 450);
  };
  return (
    <Card>
      <How>{runs.length > 1 ? "Run each version once." : "Press Run and watch."}</How>
      <Title text={block.title} />
      <div className="mt-5 space-y-4">
        {runs.length > 1 && (
          <div className="flex gap-2">
            {runs.map((r, i) => (
              <button key={i} type="button" aria-pressed={tab === i} disabled={live} onClick={() => setTab(i)} className={tabCls(tab === i)}>
                {r.label}
                {done[i] && <span className="sr-only"> (already run)</span>}
              </button>
            ))}
          </div>
        )}
        <CodePanel code={run.code} track={track} />
        <button type="button" onClick={start} className={`inline-flex items-center gap-2 ${BUTTON_QUIET} ${FOCUS}`}>
          <svg aria-hidden width="13" height="14" viewBox="0 0 13 14"><path d="M1 1v12l11-6z" fill="currentColor" /></svg>
          {live ? "Running…" : done[tab] ? "Run again" : "Run"}
        </button>
        <div aria-live="polite" className="space-y-4">
          <Output text={shown ? run.out : undefined} bad={run.bad}>{!shown && <p className="mt-1 min-h-6 text-[15px] text-[#4A4F57]">{live ? "…" : "Nothing yet."}</p>}</Output>
          {shown && run.say && <p className="text-[16px] leading-7 text-[#26282c]"><Rich text={run.say} /></p>}
        </div>
      </div>
    </Card>
  );
}

export function TryPage({ block }: { block: Try }) {
  const [at, setAt] = useState(block.start);
  const now = block.states[at];
  return (
    <Card>
      <How>Move the slider.</How>
      <Title text={block.title} />
      <div className="mt-5 space-y-6">
        <Bars bars={now.bars} max={block.top} />
        <div>
          <p className="text-[18px] font-extrabold text-[#121212]">{now.label}</p>
          <input
            type="range"
            min={0}
            max={block.states.length - 1}
            value={at}
            onChange={(e) => setAt(Number(e.target.value))}
            aria-label={block.title.replace(/\*\*/g, "")}
            aria-valuetext={now.label}
            className={`mt-2 h-8 w-full cursor-pointer rounded-lg accent-[#121212] ${FOCUS}`}
          />
        </div>
        <p aria-live="polite" className="min-h-14 text-[16px] leading-7 text-[#26282c]"><Rich text={now.say} /></p>
      </div>
    </Card>
  );
}

// ------------------------------------------------------------------ preview: drawn example screens
function Window({ name, dark, children }: { name: string; dark?: boolean; children: React.ReactNode }) {
  return (
    <div className={`overflow-hidden rounded-2xl ${dark ? "bg-[#0F172A]" : "border-2 border-[#ECEEF1] bg-white"}`}>
      <div className={`px-4 py-2 text-[13px] font-bold ${dark ? "bg-[#1E293B] text-[#CBD5E1]" : "bg-[#ECEEF1] text-[#4A4F57]"}`}>{name}</div>
      {children}
    </div>
  );
}

function Terminal({ folder = "~", lines }: NonNullable<Screen["terminal"]>) {
  return (
    <Window name="Terminal" dark>
      <pre className="min-h-28 px-4 py-3.5">
        {lines.map((l, i) =>
          l.cmd !== undefined ? (
            <span key={i} className={`${CODE_LINE} text-white ${i ? "mt-2" : ""}`}>
              <span className="text-[#7DD3FC]">{l.folder || folder} </span>
              <span className="text-[#94A3B8]">$ </span>
              {l.cmd || <span aria-hidden>▍</span>}
            </span>
          ) : (
            <span key={i} className={CODE_LINE} style={{ color: { bad: "#FCA5A5", good: "#86EFAC", muted: "#94A3B8" }[l.tone ?? ""] ?? "#E2E8F0" }}>{l.out}</span>
          )
        )}
      </pre>
    </Window>
  );
}

function Files({ name, items }: NonNullable<Screen["files"]>) {
  return (
    <Window name={name}>
      <ul className="min-h-28 space-y-2.5 px-4 py-3.5">
        {!items.length && <li className="text-[15px] text-[#4A4F57]">This folder is empty.</li>}
        {items.map((f, i) => (
          <li key={i} className="flex items-center gap-2.5" style={{ marginLeft: (f.inside ?? 0) * 22 }}>
            <svg aria-hidden width="20" height="18" viewBox="0 0 20 18" className="flex-none">
              {f.folder ? (
                <path d="M1 3.5A1.5 1.5 0 0 1 2.5 2H7l2 2.5h8.5A1.5 1.5 0 0 1 19 6v9a1.5 1.5 0 0 1-1.5 1.5h-15A1.5 1.5 0 0 1 1 15z" fill="#E9A60C" />
              ) : (
                <path d="M4.5 1h7L16 5.5V17H4.5zM7 9h6M7 12.5h6" fill="none" stroke="#4A4F57" strokeWidth="1.6" strokeLinejoin="round" />
              )}
            </svg>
            <span className={`min-w-0 text-[15.5px] font-bold ${f.tone === "gone" ? "line-through" : ""}`} style={{ color: toneText(f.tone) }}>
              {f.name}
              {f.folder && <span className="sr-only"> (folder)</span>}
            </span>
            {f.note && <span className="ml-auto text-right text-[13px] font-bold" style={{ color: toneText(f.tone ?? "muted") }}>{f.note}</span>}
          </li>
        ))}
      </ul>
    </Window>
  );
}

const STATUS = { ok: ["✓", "OK"], wait: ["…", "Waiting"], bad: ["✕", "Problem"] } as const;
function Panel({ name, rows, button }: NonNullable<Screen["panel"]>) {
  return (
    <Window name={name}>
      <div className="px-4 pb-3">
        {rows.map((r, i) => (
          <div key={i} className={`flex items-center gap-3 py-3 ${i ? "border-t-2 border-[#ECEEF1]" : ""}`}>
            <span className="min-w-0 flex-1 text-[15px] font-bold text-[#121212]">{r.a}</span>
            {r.b && <span className="min-w-0 text-right text-[14.5px] font-semibold" style={{ color: r.status ? toneText(r.status) : "#4A4F57" }}>{r.b}</span>}
            {r.status && (
              <span className="flex-none text-[15px] font-extrabold" style={{ color: toneText(r.status) }}>
                <span aria-hidden>{STATUS[r.status][0]}</span>
                <span className="sr-only">{STATUS[r.status][1]}</span>
              </span>
            )}
          </div>
        ))}
        {/* part of the drawing, not a control */}
        {button && <span className="mt-1 block rounded-xl bg-[var(--soft)] px-4 py-2 text-center text-[15px] font-bold text-[#121212]">{button}</span>}
      </div>
    </Window>
  );
}

// the main line runs from top to bottom, the branch leaves after commit `from` and comes back at `to`
function Graph({ main, branch }: NonNullable<Screen["graph"]>) {
  const rows = main.flatMap((m, i) => [{ t: m, side: false }, ...(branch && i === branch.from ? branch.dots.map((d) => ({ t: d, side: true })) : [])]);
  const H = 42;
  const y = (i: number) => i * H + H / 2;
  const mains = rows.flatMap((r, i) => (r.side ? [] : [i]));
  const side = rows.flatMap((r, i) => (r.side ? [i] : []));
  const back = branch?.to !== undefined ? mains[branch.to] : null;
  const LINE = "#0F6B40";
  const OTHER = "#D9560B";
  return (
    <Window name={branch ? `main  +  ${branch.name}` : "main"}>
      <div className="relative px-4 py-2.5">
        <svg aria-hidden width={56} height={rows.length * H} className="absolute left-4 top-2.5">
          <path d={`M12 ${y(mains[0])} V${y(mains[mains.length - 1])}`} stroke={LINE} strokeWidth={4} fill="none" />
          {branch && side.length > 0 && (
            <path d={`M12 ${y(mains[branch.from])} L42 ${y(side[0])} V${y(side[side.length - 1])}${back !== null ? ` L12 ${y(back)}` : ""}`} stroke={OTHER} strokeWidth={4} strokeLinejoin="round" fill="none" />
          )}
          {rows.map((r, i) => <circle key={i} cx={r.side ? 42 : 12} cy={y(i)} r={8} fill="#fff" stroke={r.side ? OTHER : LINE} strokeWidth={4} />)}
        </svg>
        <ol>
          {rows.map((r, i) => (
            <li key={i} className="flex items-center pl-[66px] text-[15.5px] font-bold leading-5 text-[#121212]" style={{ height: H }}>
              <span>{r.t}{r.side && <span className="sr-only"> (on {branch?.name})</span>}</span>
            </li>
          ))}
        </ol>
      </div>
    </Window>
  );
}

export function PreviewPage({ block }: { block: Preview }) {
  const [at, setAt] = useState(0);
  const now = block.screens[at];
  return (
    <Card>
      <Title text={block.title} />
      <div className="mt-5 space-y-4">
        {block.body && <p className="text-[17px] leading-8 text-[#26282c]"><Rich text={block.body} /></p>}
        {block.screens.length > 1 && (
          <div className="flex gap-2">
            {block.screens.map((s, i) => (
              <button key={i} type="button" aria-pressed={at === i} onClick={() => setAt(i)} className={tabCls(at === i)}>{s.label}</button>
            ))}
          </div>
        )}
        <div aria-live="polite" className="space-y-4">
          {now.terminal && <Terminal {...now.terminal} />}
          {now.files && <Files {...now.files} />}
          {now.panel && <Panel {...now.panel} />}
          {now.graph && <Graph {...now.graph} />}
          {now.say && <p className="text-[16px] leading-7 text-[#26282c]"><Rich text={now.say} /></p>}
        </div>
        {block.after && <p className="text-[16px] leading-7 text-[#4A4F57]"><Rich text={block.after} /></p>}
      </div>
    </Card>
  );
}

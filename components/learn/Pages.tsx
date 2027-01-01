import Mascot, { AREA_MASCOT } from "@/components/home/Mascot";
import type { Block, Explain, Hook, Steps } from "@/lib/learn";
import { GuessPage, PreviewPage, RunPage, TryPage } from "./Interactive";
import { Bars, Card, CODE_LINE, CodePanel, Output, Rich, Title, tokenize, type Area } from "./rich";
import { TaskCard } from "./Tasks";

// One page or task of a lesson as a card. Hook, explain and steps are plain server HTML;
// everything you can press lives in Interactive.tsx (pages) and Tasks.tsx (scored tasks).

const TEXT = "text-[17px] leading-8 text-[#26282c] sm:text-[18px]";
const SMALL = "text-[16px] leading-7 text-[#4A4F57]";

const TERMINAL: Record<string, string> = { bad: "#FCA5A5", good: "#86EFAC", muted: "#94A3B8" };

function HookView({ block }: { block: Hook }) {
  const { terminal, chart, messages, bars, from, to } = block.show;
  const high = Math.max(...(chart ?? [1]));
  return (
    <>
      {terminal && (
        <pre className="rounded-2xl bg-[#0F172A] px-4 py-4">
          {terminal.map((l, i) => (
            <span key={i} className={CODE_LINE} style={{ color: TERMINAL[l.tone ?? ""] ?? "#E2E8F0" }}>{l.t || " "}</span>
          ))}
        </pre>
      )}
      {messages && (
        <ul className="space-y-3">
          {messages.map((m, i) => (
            <li key={i} className={`flex ${m.me ? "justify-end" : ""}`}>
              <div className={`max-w-[84%] rounded-2xl px-4 py-2.5 ${m.me ? "bg-[var(--soft)]" : "bg-[#F1F2F4]"}`}>
                {m.who && <p className="text-[13px] font-bold text-[#4A4F57]">{m.who}</p>}
                <p className="text-[16px] font-medium leading-6 text-[#121212]">{m.t}</p>
              </div>
            </li>
          ))}
        </ul>
      )}
      {chart && (
        <figure>
          <div role="img" aria-label={`Chart from ${from} to ${to}. Values: ${chart.join(", ")}.`} className="flex h-48 items-end gap-1">
            {chart.map((v, i) => {
              const fell = i > 0 && v < chart[i - 1] * 0.75;
              const low = v < high * 0.4 && i > chart.length / 2;
              return <span key={i} className="flex-1 rounded" style={{ height: `${Math.max(1.5, (v / high) * 100)}%`, background: fell || low ? "#EF4444" : "var(--fill)" }} />;
            })}
          </div>
          <figcaption className="mt-2 flex justify-between gap-4 text-[15px] font-semibold text-[#4A4F57]">
            <span>{from}</span>
            <span className="text-right">{to}</span>
          </figcaption>
        </figure>
      )}
      {bars && <Bars bars={bars} />}
      <p className="text-[19px] font-bold leading-8 text-[#121212] sm:text-[20px]"><Rich text={block.punch} /></p>
    </>
  );
}

// code | explanation side by side; long lines and phones: explanation below the line
function Notes({ rows }: { rows: NonNullable<Explain["notes"]> }) {
  const long = Math.max(...rows.map((r) => r.c.length)) > 19;
  return (
    <div className="divide-y-2 divide-white overflow-hidden rounded-2xl bg-[#F4F5F7]">
      {rows.map((r, i) => (
        <div key={i} className={long ? "" : "sm:grid sm:grid-cols-[1.15fr_1fr]"}>
          <pre className="flex flex-col justify-center bg-[#0F172A] px-4 py-3">
            {r.c.split("\n").map((l, k) => (
              <code key={k} className={CODE_LINE}>{l ? tokenize(l).map((p, n) => <span key={n} style={{ color: p.c }}>{p.t}</span>) : " "}</code>
            ))}
          </pre>
          {r.n && <p className="self-center px-4 py-3 text-[16px] leading-7 text-[#26282c]"><Rich text={r.n} /></p>}
        </div>
      ))}
    </div>
  );
}

function ExplainView({ block, area, track }: { block: Explain; area: Area; track: string }) {
  return (
    <>
      {block.body && <p className={TEXT}><Rich text={block.body} /></p>}
      {block.notes && <Notes rows={block.notes} />}
      {block.code && <CodePanel code={block.code} track={track} />}
      {block.out && <Output text={block.out} />}
      {block.bars && <Bars bars={block.bars} />}
      {block.pairs && (
        <dl className="divide-y-2 divide-white rounded-2xl bg-[#F4F5F7]">
          {block.pairs.map(([a, b], i) => (
            <div key={i} className="grid grid-cols-[1fr_1.5fr] items-center gap-4 px-4 py-3.5">
              <dt className={block.monoKeys ? "font-mono text-[13.5px] font-bold text-[#121212]" : "text-[16px] font-extrabold leading-6 text-[#121212]"}>{a}</dt>
              <dd className="text-[16px] leading-7 text-[#26282c]"><Rich text={b} /></dd>
            </div>
          ))}
        </dl>
      )}
      {block.after && <p className={SMALL}><Rich text={block.after} /></p>}
      {block.mascot && (
        <div className="flex items-center gap-3">
          <Mascot name={AREA_MASCOT[area]} className="w-14 flex-none" />
          <p className="min-w-0 text-[15px] font-semibold leading-6 text-[#4A4F57]">{block.mascot}</p>
        </div>
      )}
    </>
  );
}

function StepsView({ block, track }: { block: Steps; track: string }) {
  return (
    <ol className="space-y-5">
      {block.steps.map((s, i) => (
        <li key={i} className="flex gap-3.5">
          <span aria-hidden className="flex h-8 w-8 flex-none items-center justify-center rounded-[10px] bg-[var(--soft)] text-[15px] font-extrabold text-[#121212]">{i + 1}</span>
          <div className="min-w-0 flex-1 space-y-2.5">
            <p className="pt-0.5 text-[17px] leading-7 text-[#26282c]"><Rich text={s.text} /></p>
            {s.code && <CodePanel code={s.code} track={track} />}
          </div>
        </li>
      ))}
    </ol>
  );
}

export default function BlockView({ block, area, track }: { block: Block; area: Area; track: string }) {
  switch (block.type) {
    case "hook":
    case "explain":
    case "steps":
      return (
        <Card>
          <Title text={block.title} />
          <div className="mt-5 space-y-5">
            {block.type === "hook" ? <HookView block={block} /> : block.type === "explain" ? <ExplainView block={block} area={area} track={track} /> : <StepsView block={block} track={track} />}
          </div>
        </Card>
      );
    case "guess":
      return <GuessPage block={block} />;
    case "run":
      return <RunPage block={block} track={track} />;
    case "try":
      return <TryPage block={block} />;
    case "preview":
      return <PreviewPage block={block} />;
    default:
      return <TaskCard block={block} track={track} />;
  }
}

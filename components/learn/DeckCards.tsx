"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import type { Choose, Explain } from "@/lib/learn";
import { areaVars, CodePanel, FOCUS, Output, Rich, Title, type Area } from "./rich";

// Swipeable stack of lesson cards (home page). It moves on its own every few seconds; visitors can
// drag or flick the top card away or press "Next card", and answer the task card for real.
// Auto-play pauses while the pointer is over the deck and stops for good once someone interacts.

export type DeckCard = { area: Area; label: string; href: string; track: string; at: number; of: number; block: Explain | Choose };

function ExplainCard({ block, track }: { block: Explain; track: string }) {
  return (
    <div className="space-y-3.5 text-[15px] leading-7 text-[#3a3a38]">
      {block.body && <p><Rich text={block.body} /></p>}
      {block.code && <CodePanel code={block.code} track={track} />}
      {block.out && <Output text={block.out} />}
      {block.pairs && (
        <dl className="space-y-2.5">
          {block.pairs.map(([a, b]) => (
            <div key={a} className="rounded-xl bg-[#F4F5F7] px-3.5 py-2.5 leading-6">
              <dt className="font-extrabold text-[#121212]">{a}</dt>
              <dd><Rich text={b} /></dd>
            </div>
          ))}
        </dl>
      )}
      {block.after && <p><Rich text={block.after} /></p>}
    </div>
  );
}

function ChooseCard({ block, onAnswer }: { block: Choose; onAnswer: () => void }) {
  const [picked, setPicked] = useState<number | null>(null);
  // the app mixes the options; here the right one simply moves from first to third place
  const options = [...block.options.slice(1, 3), block.options[0], ...block.options.slice(3)];
  const own = picked === null ? null : options[picked];
  return (
    <>
      <ul className="space-y-2">
        {options.map((o, k) => {
          const show = own && (picked === k || o.right);
          return (
            <li key={o.text}>
              <button
                type="button"
                aria-disabled={!!own}
                onClick={() => {
                  onAnswer();
                  if (!own) setPicked(k);
                }}
                className={`w-full rounded-xl border-2 px-3.5 py-2 text-left text-[15px] font-semibold leading-6 text-[#121212] ${FOCUS} ${
                  show ? (o.right ? "border-[#0F6B40] bg-[#E4F8ED]" : "border-[#C62828] bg-[#FFE9E9]") : "border-[#e6e6e3] bg-white"
                }`}
              >
                {o.text}
                {show && <span className="block text-[13px] font-bold" style={{ color: o.right ? "#0F6B40" : "#B3201F" }}>{o.right ? "Correct" : "Not quite"}</span>}
              </button>
            </li>
          );
        })}
      </ul>
      {/* room from the start, so the card doesn't jump when you answer */}
      <p aria-live="polite" className="mt-3 min-h-18 text-[14px] leading-6 text-[#4A4F57]">
        {!own ? "Tap the right answer." : own.right ? block.explanation : own.why}
      </p>
    </>
  );
}

export default function DeckCards({ cards }: { cards: DeckCard[] }) {
  const [top, setTop] = useState(0); // index of the card in front
  const [leaving, setLeaving] = useState<number | null>(null);
  const [drag, setDrag] = useState(0);
  const [held, setHeld] = useState(false);
  const [auto, setAuto] = useState(true);
  const [hover, setHover] = useState(false);
  const [round, setRound] = useState(0); // a card that comes back can be answered again
  const start = useRef<number | null>(null);

  const next = () => {
    if (leaving !== null) return;
    setLeaving(top);
    setTimeout(() => {
      setTop((t) => (t + 1) % cards.length);
      setLeaving(null);
      setDrag(0);
      setRound((r) => r + 1);
    }, 420);
  };

  useEffect(() => {
    if (!auto || hover || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const id = setInterval(next, 4800);
    return () => clearInterval(id);
  });

  const onUp = () => {
    if (start.current === null) return;
    start.current = null;
    setHeld(false);
    setAuto(false);
    if (drag < -70) next();
    else setDrag(0);
  };

  return (
    <div
      // All cards share one grid cell (stacked), and stretch to the tallest one: all have the same size
      // and nothing can spill out of a card on narrow phones.
      className="relative grid w-full grid-cols-1 select-none"
      onMouseEnter={() => setHover(true)}
      onMouseLeave={() => setHover(false)}
      onFocus={() => setHover(true)}
      onBlur={() => setHover(false)}
    >
      {cards.map((card, i) => {
        const pos = (i - top + cards.length) % cards.length; // 0 = front
        const isLeaving = leaving === i;
        const transform = isLeaving
          ? "translate(-120%, -4%) rotate(-18deg)"
          : pos === 0
            ? `translate(${drag}px, 0) rotate(${-2 + drag / 40}deg)`
            : pos === 1
              ? "translate(14px, 12px) rotate(3deg)"
              : "translate(28px, 24px) rotate(7deg)";
        return (
          <div
            key={card.href}
            inert={pos !== 0}
            onPointerDown={(e) => {
              if ((e.target as HTMLElement).closest("button, a")) return;
              start.current = e.clientX;
              setHeld(true);
              e.currentTarget.setPointerCapture(e.pointerId);
            }}
            onPointerMove={(e) => start.current !== null && setDrag(Math.min(0, e.clientX - start.current))}
            onPointerUp={onUp}
            onPointerCancel={onUp}
            className={`relative min-h-[420px] min-w-0 self-stretch rounded-[24px] p-5 [grid-area:1/1] [overflow-wrap:anywhere] sm:p-7 ${pos === 0 ? "cursor-grab active:cursor-grabbing" : ""}`}
            style={{
              ...areaVars(card.area),
              transform,
              background: pos === 0 || (pos === 1 && leaving !== null) ? "#fff" : "var(--soft)",
              opacity: isLeaving || pos > 2 ? 0 : 1,
              zIndex: isLeaving ? 5 : 4 - pos,
              transition: held && pos === 0 ? "none" : "transform 420ms cubic-bezier(.6,0,.25,1), opacity 420ms, background-color 300ms",
              touchAction: "pan-y",
            }}
          >
            {/* behind the front card only blank cards in their area colour: their text would peek out at the edges */}
            <div className={`flex h-full flex-col ${pos === 0 || (pos === 1 && leaving !== null) ? "" : "invisible"}`}>
            <div aria-hidden className="flex gap-1.5">
              {Array.from({ length: card.of }, (_, k) => (
                <span key={k} className="h-2 flex-1 rounded-full" style={{ background: k <= card.at ? "var(--fill)" : "#eeeeec" }} />
              ))}
            </div>
            <p className="mb-1.5 mt-4 text-[14px] font-bold text-[var(--deep)]">{card.label}</p>
            <Title as="h3" text={card.block.title} type={card.block.type} small />
            <div className="mt-4 flex-1">
              {card.block.type === "explain" ? <ExplainCard block={card.block} track={card.track} /> : <ChooseCard key={round} block={card.block} onAnswer={() => setAuto(false)} />}
            </div>
            <div className="mt-4 flex items-center justify-between gap-3">
              <Link href={card.href} className={`text-[14px] font-semibold underline decoration-2 underline-offset-4 ${FOCUS}`}>Open this lesson</Link>
              <button
                type="button"
                onClick={() => { setAuto(false); next(); }}
                className={`rounded-xl border-2 border-[#e6e6e3] bg-white px-4 py-2 text-[14px] font-bold hover:border-[#121212] ${FOCUS}`}
              >
                Next card
              </button>
            </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}

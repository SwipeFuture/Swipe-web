import Link from "next/link";
import { THEMES } from "./themes";
import { TOOL_AREAS, type ToolArea } from "@/lib/tools-catalog";

// `filled`: cards in the area colour, for white pages; otherwise white cards for coloured pages
export function ToolCards({ area, filled = false }: { area: ToolArea; filled?: boolean }) {
  const t = THEMES[area.theme];
  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
      {area.tools.map((tool) => (
        <Link
          key={tool.href}
          href={tool.href}
          style={{ background: filled ? t.tint : "#fff" }}
          className="group rounded-[26px] p-6 transition-all duration-300"
        >
          <div className="flex items-center justify-between">
            <span className={`rounded-lg border px-2.5 py-1 text-[12px] font-semibold ${filled ? `border-transparent bg-white ${t.accentText}` : t.chip}`}>{tool.kind}</span>
          </div>
          <h3 className="mt-4 text-lg font-bold text-stone-900">{tool.title}</h3>
          <p className="mt-1 text-sm text-[#4A4F57]">{tool.text}</p>
          <span className={`mt-3 inline-block text-sm font-semibold ${t.accentText} transition-transform group-hover:translate-x-1`}>Open →</span>
        </Link>
      ))}
    </div>
  );
}

// Strip for the bottom of each area page: its tools + free lessons + advisor.
export function AreaTools({ area }: { area: ToolArea["key"] }) {
  const a = TOOL_AREAS.find((x) => x.key === area)!;
  const t = THEMES[a.theme];
  return (
    <section className="relative overflow-hidden py-20 sm:py-28">
      <div className={`absolute inset-0 -z-10 ${t.pageBg}`} />
      <div className="mx-auto max-w-6xl px-6 sm:px-8">
        <div>
          <span className={`text-xs font-bold  ${t.accentText}`}>Free & no account needed</span>
          <h2 className="mt-3 text-3xl font-black tracking-tight text-stone-900 sm:text-5xl">{a.label} tools & lessons</h2>
        </div>
        <div className="mt-10">
          <ToolCards area={a} />
        </div>
        <div className="mt-8 flex flex-wrap justify-center gap-3">
          <Link href={a.learn} className={`rounded-xl px-7 py-3.5 text-sm font-semibold transition-all ${t.button}`}>
            Free {a.label.toLowerCase()} lessons →
          </Link>
          <Link href="/advisor" className="rounded-xl bg-white px-7 py-3.5 text-sm font-semibold text-stone-700">
            Find your learning path
          </Link>
        </div>
      </div>
    </section>
  );
}

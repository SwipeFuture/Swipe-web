import type { CSSProperties, ReactNode } from "react";
import { THEMES } from "@/components/tools/themes";
import type { Bar } from "@/lib/learn";

// Small shared parts of the lesson cards: marked words, code and bars, as in the app.
// No "use client": the reading pages are plain server HTML, the tasks use the same parts.

export type Area = "coding" | "finance" | "growth" | "ai";

const SOFT: Record<Area, string> = { coding: "#B9F5D6", finance: "#FBE58A", growth: "#FED2AE", ai: "#D6C8FB" };
// --fill = bright app colour for bars, --soft = behind dark text, --deep = text in the area colour
export const areaVars = (area: Area) => ({ "--fill": THEMES[area].bright, "--soft": SOFT[area], "--deep": THEMES[area].dark }) as CSSProperties;

export const BUTTON = "rounded-xl bg-[#121212] px-6 py-3 text-[15px] font-bold text-white hover:bg-[#2a2a2a] disabled:bg-[#ECEEF1] disabled:text-[#5F656E]";
export const BUTTON_QUIET = "rounded-xl border-2 border-[#D5D8DE] bg-white px-5 py-2.5 text-[15px] font-bold text-[#121212] hover:border-[#121212]";
export const FOCUS = "outline-none focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-[#0057C2]";

export function Card({ children, className = "" }: { children: ReactNode; className?: string }) {
  return <div className={`min-w-0 rounded-[28px] bg-white p-5 [overflow-wrap:anywhere] sm:p-8 ${className}`}>{children}</div>;
}

// **important** and `code` inside normal text
export function Rich({ text }: { text: string }) {
  return text.split(/(\*\*[^*]+\*\*|`[^`]+`)/).map((p, i) => {
    if (p.startsWith("**") && p.endsWith("**") && p.length > 4)
      return <strong key={i} className="rounded-md bg-[var(--soft)] box-decoration-clone px-1 py-0.5 font-bold text-[#121212]">{p.slice(2, -2)}</strong>;
    if (p.startsWith("`") && p.endsWith("`") && p.length > 2)
      return <code key={i} className="rounded-md bg-[#ECEEF1] box-decoration-clone px-1 py-0.5 font-mono text-[0.88em] text-[#121212]">{p.slice(1, -1)}</code>;
    return p;
  });
}

// the word a title is about: marked by the author, otherwise the question word of a task
const MARKS = /\b(wrong|nonsense|leads to|best|really|mistake|bad|NOT)\b(?=[^.?!]*\?\s*$)/;
function markTitle(title: string, type?: string) {
  if (/\*\*/.test(title)) return title;
  const shows = type === "gaps" && title.match(/^(.*\b[Ss]how only: )(\S.{0,13})$/);
  if (shows) return `${shows[1]}**${shows[2]}**`;
  return ["find", "choose", "order", "swipe"].includes(type ?? "") ? title.replace(MARKS, "**$1**") : title;
}
export function Title({ text, type, as: As = "h2", small }: { text: string; type?: string; as?: "h2" | "h3"; small?: boolean }) {
  return (
    <As className={`font-extrabold leading-[1.3] tracking-[-0.01em] text-[#121212] ${small ? "text-[20px]" : "text-[21px] sm:text-[25px]"}`} style={{ fontStretch: "110%" }}>
      {markTitle(text, type).split(/(\*\*[^*]+\*\*)/).map((p, i) =>
        p.startsWith("**") && p.endsWith("**") ? <span key={i} className="rounded-lg bg-[var(--soft)] box-decoration-clone px-1.5">{p.slice(2, -2)}</span> : p
      )}
    </As>
  );
}

// ------------------------------------------------------------------ code
const TOKEN = /(\/\/.*$|\/\*.*?\*\/|\/\*.*$|^\s*\*\/|^\s*# .*$|\s{2}# .*$|<!--.*?-->)|("(?:[^"\\]|\\.)*"|(?<!\w)'(?:[^'\\]|\\.)*'(?!\w)|`[^`]*`)|\b(fn|let|mut|pub|use|if|else|for|in|return|match|struct|const|impl|enum|trait|def|elif|class|import|while|break|continue|try|except|finally|catch|throw|raise|lambda|yield|pass|function|var|new|async|await|export|interface|type(?!\()|public|private|protected|static|void|int|double|bool|boolean|switch|case|default|foreach|using|namespace|func|package|defer|range(?!\()|extends|implements|null|None|nil|true|false|True|False)\b|(\b[a-z_]+!(?!=))|(\b\d[\d.,]*\b)/g;
const TOKEN_COLORS = ["#94A3B8", "#FDE68A", "#F9A8D4", "#7DD3FC", "#A7F3D0"];
export const CODE_BG = "#0F172A";
export const CODE_FG = "#E2E8F0";
export function tokenize(line: string) {
  const out: { t: string; c: string }[] = [];
  let last = 0;
  for (const m of line.matchAll(TOKEN)) {
    if (m.index > last) out.push({ t: line.slice(last, m.index), c: CODE_FG });
    out.push({ t: m[0], c: TOKEN_COLORS[[1, 2, 3, 4, 5].findIndex((g) => m[g] !== undefined)] });
    last = m.index + m[0].length;
  }
  if (last < line.length) out.push({ t: line.slice(last), c: CODE_FG });
  return out;
}

// Name on the editor tab: the code's own file name, otherwise the usual one of the language.
const FILES: Record<string, string> = { python: "main.py", javascript: "app.js", typescript: "app.ts", java: "Main.java", csharp: "Program.cs", go: "main.go", rust: "main.rs", cpp: "main.cpp", html: "index.html" };
const SNIFF: [RegExp, string][] = [
  [/^\s*(# [^\n]*\n)?(\$ |(docker|git|npm|npx|dotnet|cargo|perf|mvn|cmake|pip|vcpkg|tsc|node|python|java) [\w.@[-]|go (run|build|test|mod|get|vet)\b|g\+\+ (-|\w+\.cpp))/, "Terminal"],
  [/^(# \.gitignore|(bin|target|node_modules|dist|__pycache__)\/?\n(?!\s))/, ".gitignore"],
  [/^[\w-]+\/\n {2,}\S/, "Folders"],
  [/^SELECT [\s\S]*^\s*FROM /m, "query.sql"],
  [/^(FROM \S+[:/]\S+|WORKDIR \/)/m, "Dockerfile"],
  [/cmake_minimum_required|add_executable\(|add_library\(|target_\w+\(|find_package\(/, "CMakeLists.txt"],
  [/^(jobs|on|steps|services):/m, "workflow.yml"],
  [/^\[(package|dependencies|dev-dependencies|workspace)\]/m, "Cargo.toml"],
  [/^\s*\{\s*\n[\s\S]*"(compilerOptions|include)"/, "tsconfig.json"],
  [/^\s*\{\s*\n\s*"/, "data.json"],
  [/System\.out|public static void main/, "Main.java"],
  [/#include|std::(cout|cin|cerr|endl|string|vector|map|move)\b(?!::)/, "main.cpp"],
  [/Console\.Write|using System/, "Program.cs"],
  [/\bfn \w+\(|println!|\buse std::/, "main.rs"],
  [/package main|fmt\.|\bfunc \w+\(/, "main.go"],
  [/^\s*(def \w+\(.*:|print\(.*\))\s*$/m, "main.py"],
];
export function fileName(code: string, track: string) {
  const own = FILES[track];
  if (!own) return null;
  const named = [...code.matchAll(/^(?:\/\/|#) ([\w-]+\.(?:hpp|h|cpp|cs|java|go|rs|jsx?|tsx?|css|json|py|toml|yml|html))[ \t]*$/gm)];
  if (named.length > 1) return "Files";
  if (named.length && !code.slice(0, named[0].index).trim()) return named[0][1];
  if (own === "index.html" && !/<[a-z!/]/i.test(code)) {
    if (/^\s*[^{}\n(]*\{\s*\n?\s*[a-z-]+:\s?[^\n]+;/m.test(code) || /^\s*@media/m.test(code)) return "style.css";
    if (/\b(const|let) \w+ =|document\.|addEventListener|=>|console\.log/.test(code)) return "script.js";
  }
  return SNIFF.find(([re]) => re.test(code))?.[1] ?? own;
}
export const EditorTab = ({ name }: { name: string }) => <div className="bg-[#1E293B] px-4 py-2 font-mono text-[12.5px] font-semibold text-[#CBD5E1]">{name}</div>;
export const LineNo = ({ n }: { n: number }) => <span aria-hidden className="w-9 shrink-0 select-none text-center font-mono text-[11px] leading-6 text-[#7C8AA0]">{n}</span>;
export const CODE_LINE = "block min-w-0 whitespace-pre-wrap font-mono text-[13.5px] leading-6 [overflow-wrap:anywhere]";

// Lines wrap instead of scrolling sideways, so no code is ever hidden.
// plain = without colours, for tasks: a grey comment would give the answer away.
export function CodePanel({ code, track, plain }: { code: string; track: string; plain?: boolean }) {
  const file = fileName(code, track);
  const lines = code.split("\n");
  const editor = !!file && lines.length > 1;
  // is a line inside a /* … */ that started further up?
  const inComment = lines.map((_, i) => {
    const above = lines.slice(0, i).join("\n");
    return above.lastIndexOf("/*") > above.lastIndexOf("*/");
  });
  return (
    <div className="overflow-hidden rounded-2xl bg-[#0F172A]">
      {editor && <EditorTab name={file} />}
      <pre className={editor ? "py-3 pr-3" : "px-4 py-3.5"}>
        {lines.map((l, i) => (
          <span key={i} className="flex">
            {editor && <LineNo n={i + 1} />}
            <code className={`${CODE_LINE} flex-1`} style={{ color: inComment[i] && !plain ? TOKEN_COLORS[0] : CODE_FG }}>
              {l === "" ? " " : plain || inComment[i] ? l : tokenize(l).map((p, k) => <span key={k} style={{ color: p.c }}>{p.t}</span>)}
            </code>
          </span>
        ))}
      </pre>
    </div>
  );
}

export function Output({ text, bad, children }: { text?: string; bad?: boolean; children?: ReactNode }) {
  return (
    <div className="rounded-2xl bg-[#F4F5F7] px-4 py-3">
      <p className="text-[13px] font-bold text-[#4A4F57]">Output</p>
      {text !== undefined && <pre className={`${CODE_LINE} mt-1`} style={{ color: bad ? "#C62828" : "#121212" }}>{text}</pre>}
      {children}
    </div>
  );
}

// ------------------------------------------------------------------ bars
export const toneText = (tone?: string) => ({ bad: "#C62828", gone: "#4A4F57", good: "#0F6B40", ok: "#0F6B40", new: "#0F6B40", wait: "#8A5A00", muted: "#4A4F57" })[tone ?? ""] ?? "#121212";
const toneFill = (tone?: string) => ({ bad: "#EF4444", good: "#1FB573", muted: "#9AA0A8" })[tone ?? ""] ?? "var(--fill)";

/** `max` keeps the scale still while a slider moves */
export function Bars({ bars, max }: { bars: Bar[]; max?: number }) {
  const top = max ?? Math.max(...bars.map((b) => b.value), 1);
  return (
    <ul className="space-y-4">
      {bars.map((b, i) => (
        <li key={i}>
          <div className="flex flex-wrap items-baseline justify-between gap-x-3">
            <span className="text-[15px] font-semibold text-[#4A4F57]">{b.label}</span>
            <span className="text-[18px] font-extrabold" style={{ color: toneText(b.tone) }}>{b.show}</span>
          </div>
          <div aria-hidden className="mt-1.5 h-6 overflow-hidden rounded-lg bg-[#ECEEF1]">
            <div className="h-full rounded-lg" style={{ width: `${Math.max(1.5, Math.min(100, (b.value / top) * 100))}%`, background: toneFill(b.tone) }} />
          </div>
        </li>
      ))}
    </ul>
  );
}

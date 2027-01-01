"use client";

import { useState } from "react";

// Step 2 of "How a lesson works": a real "fill the gap" task from the Python track (level 2, lesson
// "Type Conversion" in the app), answerable right on the homepage.
const OPTIONS = ["float", "int", "str"];
const CORRECT = "int";

export default function TryIt() {
  const [picked, setPicked] = useState<string | null>(null);
  const done = picked === CORRECT;
  return (
    <div>
      <p className="text-[15px] leading-7 text-[#3a3a38]">
        Turn the text into a whole number.
      </p>
      <p className="mt-3 font-[family-name:var(--font-geist-mono)] text-[14px] leading-8 text-[#121212]">
        goals ={" "}
        <span
          className="inline-block min-w-[56px] rounded-lg border-2 border-dashed px-2 text-center font-[family-name:var(--font-geist-mono)] text-[14px] transition-colors"
          style={{ borderColor: done ? "#22C97A" : "#127D4D", background: done ? "#D3F6E4" : "transparent", color: "#127D4D" }}
        >
          {done ? CORRECT : "____"}
        </span>
        (&quot;12&quot;)
        <br />
        print(goals + 1)
      </p>
      <div className="mt-3 flex flex-wrap gap-2">
        {OPTIONS.map((o) => {
          const state = picked === o ? (o === CORRECT ? "right" : "wrong") : null;
          const color = state === "right" ? "#22C97A" : state === "wrong" ? "#F26B5B" : "#e6e6e3";
          return (
            <button
              key={o}
              type="button"
              aria-pressed={picked === o}
              onClick={() => setPicked(o)}
              className="rounded-xl border-2 bg-white px-3 py-1.5 font-[family-name:var(--font-geist-mono)] text-[13px] transition-opacity hover:opacity-85"
              style={{ borderColor: color, background: state === "right" ? "#D3F6E4" : state === "wrong" ? "#FDECEA" : "#fff" }}
            >
              {o}
            </button>
          );
        })}
      </div>
      <p role="status" className="mt-3 min-h-6 text-[14px] leading-6 text-[#5c5c58]">
        {picked === null ? "Your turn, tap one." : done ? "Correct. int() makes the number 12, so you see 13." : picked === "float" ? "That makes 12.0, with a decimal point." : "It already is text. Try another one."}
      </p>
    </div>
  );
}

"use client";

import { useState } from "react";
import Mascot from "@/components/home/Mascot";
import type { Setup } from "@/lib/learn";
import { BUTTON_QUIET, Card, CODE_LINE, FOCUS } from "./rich";

// The app's setup guide with Theo: pick your device, then your system, then follow the steps.
export default function SetupGuide({ setup }: { setup: Setup }) {
  const [device, setDevice] = useState(0);
  const [system, setSystem] = useState(0);
  const d = setup.devices[device];
  const s = d.systems[system];
  const choice = (on: boolean) => `${BUTTON_QUIET} ${FOCUS} text-left ${on ? "!border-[#121212] !bg-[var(--soft)]" : ""}`;
  return (
    <div className="space-y-5">
      <Card>
        <h2 className="text-[21px] font-extrabold text-[#121212] sm:text-[25px]">What will you code on?</h2>
        <div className="mt-4 flex flex-wrap gap-2.5">
          {setup.devices.map((x, i) => (
            <button key={x.key} type="button" aria-pressed={i === device} onClick={() => { setDevice(i); setSystem(0); }} className={choice(i === device)}>
              {x.label}
              {x.sub && <span className="block text-[14px] font-medium text-[#4A4F57]">{x.sub}</span>}
            </button>
          ))}
        </div>
        <h2 className="mt-7 text-[21px] font-extrabold text-[#121212] sm:text-[25px]">Which system does it run?</h2>
        <div className="mt-4 flex flex-wrap gap-2.5">
          {d.systems.map((x, i) => (
            <button key={x.key} type="button" aria-pressed={i === system} onClick={() => setSystem(i)} className={choice(i === system)}>{x.label}</button>
          ))}
        </div>
      </Card>
      <ol className="space-y-5">
        {s.steps.map((x, i) => (
          <li key={`${d.key}${s.key}${i}`}>
            <Card>
              <p className="text-[15px] font-medium text-[#4A4F57]">Step {i + 1} of {s.steps.length}</p>
              <h3 className="mt-1.5 text-[21px] font-extrabold leading-[1.3] text-[#121212] sm:text-[23px]">{x.title}</h3>
              <p className="mt-3 text-[17px] leading-8 text-[#26282c]">{x.body}</p>
              {x.code && <pre className="mt-4 rounded-2xl bg-[#0F172A] px-4 py-3.5"><code className={`${CODE_LINE} text-[#E2E8F0]`}>{x.code}</code></pre>}
              {x.tip && <p className="mt-4 rounded-2xl bg-[#F4F5F7] px-4 py-3.5 text-[16px] leading-7 text-[#26282c]"><b>Tip: </b>{x.tip}</p>}
              <div className="mt-5 flex items-center gap-3">
                <Mascot name="theo" className="w-14 flex-none" />
                <p className="min-w-0 text-[15px] font-semibold leading-6 text-[#4A4F57]">{x.say}</p>
              </div>
            </Card>
          </li>
        ))}
      </ol>
    </div>
  );
}

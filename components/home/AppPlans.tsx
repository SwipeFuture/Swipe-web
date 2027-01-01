// How the plans in the SwipeFuture app work — explained plainly, nothing to buy on the website.
// Plan names and daily tokens mirror the app's lib/tokens.js (Free 1,000, Go 2,000, Pro unlimited; lesson 100, quiz or test 200).
// No prices here on purpose: Apple sets them per country and the app shows the exact price first.

const wide = { fontStretch: "125%" } as const;

const PLANS = [
  { name: "Free", line: "1,000 tokens a day", detail: "About 10 lessons a day, in every area. Free for as long as you like, no card needed.", face: "#D9E8FF", edge: "#B8D4FF", tag: "Most people start here" },
  { name: "Go", line: "2,000 tokens a day", detail: "About 20 lessons a day, for when you want to move faster.", face: "#FFF0B8", edge: "#F4DE9C", tag: "Optional" },
  { name: "Pro", line: "No daily limit", detail: "Learn as much as you want, every day.", face: "#E6DDFF", edge: "#D6C8FB", tag: "Optional" },
];

const FACTS = [
  { t: "Only for the app", d: "Plans are for the SwipeFuture iPhone app. Everything on this website stays free, there is nothing to buy here." },
  { t: "Bought through Apple", d: "You subscribe with your Apple ID in the App Store. We never see your card or payment details." },
  { t: "Cancel any time", d: "In your iPhone Settings → your name → Subscriptions. No emails, no phone call, no questions." },
  { t: "One plan, all four areas", d: "A plan works for your SwipeFuture account in Coding, Finance, Personal Growth and AI." },
];

export default function AppPlans({ headingLevel = "h3" }: { headingLevel?: "h2" | "h3" }) {
  const H = headingLevel;
  return (
    <div>
      {/* Shown wherever the plans appear (home + apps page): information only, nothing is sold here. */}
      <p className="mb-8 inline-flex flex-wrap items-center gap-2 rounded-xl border-2 border-[#dcdcd8] bg-white px-3.5 py-2 text-[14px] font-bold">
        <span className="rounded-md px-1.5 py-0.5 text-[12px] text-white" style={{ background: "#0072FE" }}>Info</span>
        Subscriptions are sold and handled by Apple. This is information, not a recommendation to buy.
      </p>
      <H className="text-[30px] font-extrabold leading-[1.05] tracking-[-0.02em] sm:text-[40px]" style={wide}>
        Free to use. Plans if you want more.
      </H>
      <p className="mt-4 max-w-2xl text-[17px] leading-8 text-[#3a3a38]">
        In the app, a new lesson costs 100 tokens and a quiz or level test 200. Anything you have already opened is free to repeat, and your
        tokens refill at midnight. Go and Pro are monthly or yearly subscriptions, and the exact price in your currency is shown in the app before you decide.
      </p>

      <div className="mt-8 grid gap-4 md:grid-cols-3">
        {PLANS.map((p) => (
          <div key={p.name} className="rounded-[24px] p-6" style={{ background: p.face }}>
            <p className="text-[13px] font-bold text-[#121212]/60">{p.tag}</p>
            <p className="mt-1 text-[30px] font-extrabold leading-none" style={wide}>{p.name}</p>
            <p className="mt-3 text-[17px] font-bold">{p.line}</p>
            <p className="mt-1.5 text-[15px] leading-6 text-[#3a3a38]">{p.detail}</p>
          </div>
        ))}
      </div>

      <dl className="mt-8 grid gap-x-10 gap-y-6 sm:grid-cols-2">
        {FACTS.map((f) => (
          <div key={f.t} className="border-t-2 border-[#ececea] pt-4">
            <dt className="text-[17px] font-extrabold" style={wide}>{f.t}</dt>
            <dd className="mt-1.5 text-[15px] leading-7 text-[#5c5c58]">{f.d}</dd>
          </div>
        ))}
      </dl>
    </div>
  );
}

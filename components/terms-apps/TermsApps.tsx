import PolicyView, { type PolicySection } from "@/components/legal/PolicyView";

// Terms of Use of the SwipeFuture app (2026-12-29), linked from the sign-up
// screen, Settings and the plans screen. A careful draft, not legal advice:
// have a lawyer review it before relying on it.
const SECTIONS: PolicySection[] = [
  {
    title: "Who These Terms Are Between",
    blocks: [
      "These terms apply between you and the provider of the SwipeFuture app:",
      ["Roger Sigrist", "Jungfrauweg 4", "3053 Lätti", "Switzerland", "Email: swipefuture@icloud.com"],
      "By creating an account, you agree to these terms. You get the app from Apple's App Store, so Apple's standard license agreement for apps applies as well. Apple is not responsible for the app's content or support. We are.",
    ],
  },
  {
    title: "Your Account",
    blocks: [
      "You need to be at least 13 to have an account. If you are under 18, please ask a parent or guardian before you create an account, and always before you buy something.",
      "You are responsible for giving your real age range. If we learn that someone gave a false age and is under 13, we delete the account.",
      "Keep your password to yourself, and tell us if you think someone else is using your account.",
      "You can delete your account at any time in Settings → Delete Account.",
    ],
  },
  {
    title: "How Our Lessons Are Made",
    blocks: [
      "Our lessons are written with AI and checked by AI several times before they reach you. Even so, a detail can be wrong or out of date. For anything important, please check a second source.",
      "If something looks off, tell us and we'll look into it.",
      "The certificate in the app shows your progress in SwipeFuture. It is not an official or accredited qualification.",
    ],
    link: { label: "Report a mistake", href: "/contact" },
  },
  {
    title: "For Learning, Not Advice",
    blocks: [
      "The Finance area of SwipeFuture is educational. Everything in it — lessons, quizzes, the advisor's suggestions, and every other feature — is provided for general informational and educational purposes only, to help you understand financial concepts. It is not financial, investment, tax, legal, or other professional advice, and it is not a personalized recommendation to buy, sell, or hold any security, cryptocurrency, or other asset.",
      "Tax and retirement content in particular describes general concepts only, since exact rules vary by country and change over time — always check your own country's current rules or a qualified professional before acting on them.",
      "We do not know your personal financial situation, and nothing in the Finance area should be treated as a substitute for advice from a licensed financial advisor, tax professional, or attorney. Investing and trading involve risk, including the possible loss of money; past performance shown in any example does not guarantee future results. You are solely responsible for any financial decisions you make.",
      "The same applies to the Personal Growth area: lessons about topics like sleep, stress, fitness, or mental well-being are general educational information only. They are not medical, psychological, or therapeutic advice, do not diagnose or treat any condition, and are not a substitute for a doctor or other qualified professional. If you are struggling, please reach out to a professional or a local support service.",
    ],
  },
  {
    title: "Community Rules",
    blocks: [
      "SwipeFuture has zero tolerance for objectionable content or abusive users. By creating an account, you agree not to post or display — in your display name, bio, profile photo, speech bubble, or anywhere else in the app — any content that is:",
      [
        "hateful, discriminatory, harassing, bullying, or threatening toward anyone",
        "sexual, pornographic, or sexually suggestive",
        "violent, graphic, or glorifying self-harm",
        "illegal, or promoting illegal activity or drugs",
        "impersonating another person, brand, or the SwipeFuture team",
        "spam, advertising, scams, or links meant to mislead other users",
        "someone else's private information, or anything that infringes someone else's rights",
      ],
      "You can report or block any user directly from their profile. Every report is reviewed by the SwipeFuture team, and we aim to act on reports within 24 hours.",
      "If content or behavior breaks these rules, we may remove the content, hide the profile from the leaderboard and search, or suspend or permanently delete the account — at our discretion and, where necessary to protect other users, without prior notice. Serious or repeated violations lead to permanent deletion of the account and all data tied to it.",
      "Deleting an account this way does not cancel an active App Store subscription; subscriptions are managed and refunded only by Apple, through your Apple ID settings.",
    ],
  },
  {
    title: "Your Content",
    blocks: [
      "What you add, such as your name, bio, photo, or speech bubble, stays yours. You allow us to store it and show it in the app where that is part of the feature, for example on your profile and the leaderboard. This ends when you remove it or delete your account.",
      "Only add things you are allowed to use.",
    ],
  },
  {
    title: "Tokens, Plans & Payment",
    blocks: [
      "Lessons, quizzes, and tests cost tokens the first time you open them. The Free plan includes a daily number of tokens. Go includes more, and Pro has no daily limit. The app shows the current numbers and prices before you buy. Tokens have no money value and don't carry over to the next day.",
      "Go and Pro are subscriptions sold through Apple's App Store. Apple charges your Apple ID when you confirm. A subscription renews automatically until you cancel it, at least 24 hours before the current period ends.",
      "You cancel in your Apple ID settings, not in SwipeFuture. You keep your plan until the end of the period you paid for.",
      "Deleting your account does not cancel your subscription. Please cancel it first, or Apple keeps charging you.",
      "Apple handles refunds: you can request one at reportaproblem.apple.com. Rights you have by law, such as a right of withdrawal, are not affected.",
    ],
  },
  {
    title: "Fair Use",
    blocks: [
      "Please do not:",
      [
        "copy, sell, or republish our lessons, mascots, or other parts of the app without our permission",
        "fake progress, get around token limits, or use other people's accounts",
        "attack or overload the app or its servers, or try to reach other people's data",
      ],
    ],
  },
  {
    title: "Changes and Availability",
    blocks: [
      "We keep working on SwipeFuture, so lessons and features can change. We can't promise that the app is always available or free of errors.",
      "If we change these terms in an important way, we will tell you in the app or in another suitable way before the change applies. If you don't agree, you can delete your account.",
    ],
  },
  {
    title: "Liability",
    blocks: [
      "We are liable for damage we cause intentionally or through gross negligence, and wherever the law does not allow liability to be limited. Beyond that, we are not liable as far as the law allows, in particular not for decisions you make based on a lesson.",
    ],
  },
  {
    title: "Applicable Law",
    blocks: [
      "Swiss law applies. If you are a consumer, you keep the protection and the courts that the law of the country you live in gives you.",
    ],
  },
  {
    title: "Contact",
    blocks: ["Questions about these terms? Email us at swipefuture@icloud.com."],
    link: { label: "Read the Privacy Policy", href: "/privacy-policy-apps" },
  },
];

export default function TermsApps() {
  return (
    <PolicyView
      label="Legal · App"
      title="Terms of Use"
      updated="December 29, 2026"
      intro="These are the rules for using the SwipeFuture app, written to be read. They also contain our community rules and what our lessons are meant for."
      sections={SECTIONS}
    />
  );
}

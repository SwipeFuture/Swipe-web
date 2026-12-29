import PolicyView from "@/components/legal/PolicyView";

// The one privacy policy of the SwipeFuture app (Settings → Privacy Policy and
// the paywall link straight here). Update it whenever the app starts storing
// something new (2026-12-13: character, speech bubble, lesson history,
// advisor plans, mascot accounts). This is a solid starting draft, not legal advice — have an actual
// lawyer review it before relying on it for a real App Store/Play Store
// submission, especially the children's-privacy section.
//
// Each block is either a paragraph (string) or a bullet list (string array),
// rendered in order so sections can mix prose and lists — same shape as the
// website's own general Privacy Policy component.
const SECTIONS: {
  title: string;
  blocks: (string | string[])[];
  link?: { label: string; href: string };
}[] = [
  {
    title: "Introduction",
    blocks: [
      "This Privacy Policy covers the SwipeFuture app for iPhone, with its four learning areas Coding, Finance, Personal Growth, and AI. All areas share one account and one backend, so this single policy applies to the whole app.",
      "This is different from swipefuture.dev's own general Privacy Policy, which covers this website itself, not the apps.",
    ],
  },
  {
    title: "Who Is Responsible for Your Data",
    blocks: [
      "The SwipeFuture app is offered by, and the party responsible for processing your personal data is:",
      ["Roger Sigrist", "Jungfrauweg 4", "3053 Lätti", "Switzerland", "Email: swipefuture@icloud.com"],
      "For any questions about your data or to exercise your rights (see \"Your Rights\" below), contact us at swipefuture@icloud.com.",
    ],
  },
  {
    title: "Information We Collect",
    blocks: [
      "Account information: your email address and password, used only to sign you in (your password is hashed and never visible to us).",
      "Sign in with Apple: if you choose to sign in with Apple, Apple shares a unique account identifier and, if you allow it, your name and email address with us. If you choose \"Hide My Email\", we only receive a private relay address from Apple, never your real one. We also keep a sign-in token from Apple, used only to revoke your Apple sign-in for the SwipeFuture app when you delete your account.",
      "Optional recovery email: a separate email address you can add in Settings, used only to send you a password-reset link if you forget your password.",
      "Optional profile information: display name, bio, profile photo (a picture you upload, or your character in a pose), country, gender, what you're most interested in learning, and one just-for-fun preference question — you choose whether to provide any of this. Gender, interest, and preference answers are never shown to other users; they are used for aggregated statistics about who uses SwipeFuture, and are visible only to the SwipeFuture team for running the service and handling support or moderation requests.",
      "Age group: before you create an account, we ask for your age range (such as 16–20). We never ask for your exact age or birthday. We use it to keep children under 13 from creating an account, to start 13- to 15-year-olds with a hidden profile, and for aggregated statistics. Other users never see it.",
      "Your character: the look you build in the character creator (skin, hair, face, outfit, accessories) and the short sentence your character says in its speech bubble (up to 80 characters). Both are part of your public profile.",
      "Learning data: which lessons, quizzes, and tests you have completed in each area, your stars, XP, and your daily streak, plus the tags you have unlocked and chosen to show.",
      "Lesson history: each time you finish or leave a lesson, chapter quiz, or level test, we save a short entry — when it was (date, hour, and weekday on your device), which track and lesson, whether you finished, passed, or left it, how many answers were right, the stars and XP you got, and how long it took. This powers your Statistics, your Rewind recap, and Miso's speed estimates. It is only ever shown to you.",
      "Advisor plans: up to five learning plans you choose to save with Miso, the in-app advisor (goal, tracks, start level, and target), so they are still there on a new phone. Only you can see them.",
      "Plan and usage data: which plan you're on (Free or a paid plan) and how many daily lesson tokens you have left, used only to apply that plan's daily limit.",
      "App usage time: how much time you spend with the SwipeFuture app open in the foreground, and how often you open it, totaled per month and per area of the app. We do not record what you tap, type, or look at — only these totals.",
      "Reports and blocks: if you report a profile, we store your report (what is wrong, what kind of problem, and any details you write); if you block someone, we store that block so they stay hidden for you.",
    ],
  },
  {
    title: "How We Use Your Information",
    blocks: [
      "To run your account and keep your learning progress in sync across your devices and areas.",
      "To personalize your profile and certificate.",
      "To apply your plan's daily lesson-token limit and let you switch plans.",
      "To show you your own statistics and your Rewind — a recap from the day you started until now (time spent, favourite area, strongest month, what time of day you learn, quiz accuracy, and similar). Your usage time and lesson history are only ever shown to you, never to other users.",
      "To let Miso, the in-app advisor, suggest a learning path, estimate how long a goal takes at your own pace, and keep the plans you save.",
      "To send you a password-reset link if you request one, and a one-time confirmation link when you add a recovery email.",
      "To send you an optional streak-reminder notification if you turn that on in Settings — this is scheduled on your own device and does not involve sending your data anywhere.",
      "We do not use your data for advertising, do not build advertising profiles from it, and do not sell it to anyone.",
    ],
  },
  {
    title: "Public Leaderboard & Other Users",
    blocks: [
      "The app includes leaderboards and a name search so you can see how you compare to other users. If you have a profile, your display name, profile photo, character and its speech bubble, country, bio, tags, and your level/streak/progress in each area are visible to other signed-in SwipeFuture users through this leaderboard and search — that is how these features work.",
      "Your email address, recovery email, password, plan/billing status, survey answers, app usage time, lesson history, and advisor plans are never shown to any other user, on the leaderboard or anywhere else.",
      "To make the leaderboard less empty, it also lists a few official SwipeFuture mascot accounts (like Swipey or Zip). They are clearly marked as mascots, are run by the SwipeFuture team, and are not real users.",
      "You can turn this off completely at any time in Settings → Privacy → \"Show on Leaderboard\" — this does not just remove you from the leaderboard rankings, it removes you from name search too and stops anyone from viewing your public profile at all, at every rank, for every query. With that setting off, it is the same as never having had a public profile in the first place, and you can turn it back on again whenever you want.",
      "You can change or clear your display name, profile photo, character, speech bubble, bio, and country at any time in your profile, and permanently removing your account (Settings → Delete Account) also permanently removes you from the leaderboard and search.",
    ],
  },
  {
    title: "AI and Your Data",
    blocks: [
      "Our lessons are written with AI and checked by AI several times. This happens before a lesson is part of the app and does not involve your data.",
      "The app does not send your personal data to AI services, and we do not use your data to train AI models. Miso, the in-app advisor, is not an AI chatbot: its suggestions come from fixed rules that run inside the app.",
    ],
  },
  {
    title: "Terms of Use & Community Rules",
    blocks: [
      "The rules for using the app, the community rules, and what our lessons are (and are not) meant for are in our Terms of Use.",
    ],
    link: { label: "Read the Terms of Use", href: "/terms-apps" },
  },
  {
    title: "Subscriptions & Payment",
    blocks: [
      "Go and Pro are auto-renewable subscriptions bought through the Apple App Store. All payment is handled entirely by Apple — we never see, receive, or store your card details or any other payment information. We only store which plan you're currently on, so the app can apply the right daily token limit in every area.",
      "We use RevenueCat, a subscription-management service, to verify purchases and keep your plan in sync with your account. RevenueCat receives your SwipeFuture account ID (a random identifier) and your App Store purchase records for the SwipeFuture app — which plan, when it was bought, renewed, or cancelled — but never your name, email address, or payment details.",
      "Managing or cancelling a subscription is done in your Apple ID subscription settings, not within the SwipeFuture app.",
    ],
  },
  {
    title: "Where Your Data Is Stored",
    blocks: [
      "Your data is stored with Supabase, the third-party backend provider that hosts our database, authentication, and file storage, on servers in the European Union (Ireland).",
      "Password-reset and recovery-email confirmation emails are sent through Brevo, a third-party email delivery provider. Brevo receives the address the email is sent to and the email itself, and may record delivery, opens and link clicks for these emails as part of its service.",
      "Subscription purchase records are processed by RevenueCat, as described in \"Subscriptions & Payment\" above.",
      "App updates are delivered by Expo (650 Industries, Inc., USA). When the app checks for an update, Expo may receive your IP address, your device's operating system and a random update token.",
      "To prevent abuse of password-reset and recovery emails, we store scrambled (hashed) versions of email addresses and IP addresses for about a day.",
      "If you sign in with Apple, Apple handles that sign-in under its own privacy policy; when you delete your account, we ask Apple to revoke the SwipeFuture app's access to your Apple ID.",
      "Some of these providers (for example RevenueCat and Expo) may process data outside Switzerland and the European Union, such as in the United States. Where that happens, it is covered by the providers' standard data-protection safeguards (such as the EU Standard Contractual Clauses).",
      "We share data with these providers only to run the app, and they must give your data the same or equal protection as described in this policy. We do not share your data with any other third party.",
    ],
  },
  {
    title: "How We Protect Your Data",
    blocks: [
      "Data travels between the app and our servers over an encrypted connection. Passwords are stored only in hashed form. Rules on the server make sure that a signed-in user can read and change only their own private data, and that nobody can change their own plan.",
      "Only the small SwipeFuture team can access stored data, and only to run the service, fix problems, or handle support, reports, and requests.",
      "No system is perfectly secure. If a data breach is likely to put you at risk, we will inform you and the responsible authorities as the law requires.",
    ],
  },
  {
    title: "How Long We Keep Your Data",
    blocks: [
      "We keep your data for as long as your account exists. When you delete your account (Settings → Delete Account), your profile, character, learning progress, lesson history, advisor plans, usage statistics, survey answers, and profile photo are permanently deleted, and you disappear from the leaderboard and search immediately.",
      "We do not delete accounts automatically just because they are not used. If you no longer want yours, delete it in the app or write to us.",
      "Reports you made about other users, or that others made about you, are deleted together with the account they belong to.",
    ],
  },
  {
    title: "Legal Bases (EU and EEA Users)",
    blocks: [
      "If the EU General Data Protection Regulation applies to you, we rely on these legal bases:",
      [
        "Contract: running your account, your learning progress, your plan, and the features you use, such as your statistics, the Rewind, and saved advisor plans.",
        "Consent: optional profile details and survey answers, and streak reminders. You can withdraw consent at any time by removing the details or turning reminders off in the app.",
        "Legitimate interests: keeping the app secure, preventing abuse, moderating reports, protecting younger users with the age question, and understanding usage in aggregated form.",
        "Legal obligations: where the law requires us to keep or disclose data.",
      ],
    ],
  },
  {
    title: "Your Rights",
    blocks: [
      "Depending on where you live (for example under the Swiss Federal Act on Data Protection or the EU General Data Protection Regulation), you have the right to:",
      [
        "access the personal data we hold about you and get a copy of it",
        "have incorrect data corrected",
        "have your data deleted — you can also do this yourself at any time via Settings → Delete Account",
        "receive the data you gave us in a common, machine-readable format",
        "withdraw a consent you gave, at any time",
        "object to or restrict certain processing of your data",
        "lodge a complaint with a data protection authority, such as the Swiss Federal Data Protection and Information Commissioner (FDPIC) or the authority in your EU country",
      ],
      "To exercise any of these rights, email us at swipefuture@icloud.com. It is free, and we answer within 30 days. We may ask you to confirm that the account is yours, so nobody else can get your data.",
    ],
  },
  {
    title: "Your Choices",
    blocks: [
      "You can edit or remove most profile fields (including your display name, profile photo, character, speech bubble, bio, and country — everything shown on the leaderboard) at any time in the app.",
      "You can delete any saved advisor plan at any time in the Advisor tab.",
      "You can hide your profile from the leaderboard and search entirely, making it completely private, at any time in Settings → Privacy → \"Show on Leaderboard\" — see \"Public Leaderboard & Other Users\" above for exactly what this does.",
      "You can report or block another user directly from their profile if their content is inappropriate; reported profiles are reviewed and can be removed.",
      "You can upgrade your plan in the app, and change or cancel a subscription at any time in your Apple ID subscription settings.",
      "You can turn streak-reminder notifications and lesson sounds on or off at any time in Settings.",
      "You can permanently delete your account and everything tied to it, including removing yourself from the leaderboard and search, at any time via Settings → Delete Account — this cannot be undone.",
    ],
  },
  {
    title: "Children's Privacy",
    blocks: [
      "The SwipeFuture app is made for a general audience. You need to be at least 13 to have an account.",
      "We ask for your age range before an account is created. Anyone who chooses \"Under 13\" cannot create an account with that answer, and the answer is not saved or sent to us. If someone signs in with Apple for the first time and then chooses \"Under 13\", we delete the new account right away. The trial lessons work without an account and store nothing about you on our servers.",
      "For 13- to 15-year-olds, the profile starts hidden from the leaderboard and name search. They can change this in Settings.",
      "In some countries you need a parent's or guardian's permission until you are older than 13 (in parts of the European Union until 16). If that applies to you, please ask them before you create an account.",
      "If you are a parent or guardian and believe your child under 13 has an account, email us at swipefuture@icloud.com and we will delete it.",
    ],
  },
  {
    title: "Changes to This Policy",
    blocks: [
      "We may update this policy from time to time. The date at the top shows the latest version. If a change is important, we will tell you in the app or in another suitable way before it applies.",
    ],
  },
  {
    title: "Contact",
    blocks: ["Questions about this policy? Email us at swipefuture@icloud.com or reach out via swipefuture.dev. If something seems wrong or you're worried about your data, just write to us. We're open to feedback and happy to look into it."],
    link: { label: "Get in touch", href: "/contact" },
  },
];

export default function PrivacyPolicyApps() {
  return (
    <PolicyView
      label="Legal · App"
      title="App Privacy Policy"
      updated="December 29, 2026"
      intro="This page covers the SwipeFuture app and its four areas: Coding, Finance, Personal Growth, and AI, all with one SwipeFuture account. Here's a clear, straightforward explanation of what data we collect, why we collect it, and how you stay in control."
      sections={SECTIONS}
    />
  );
}

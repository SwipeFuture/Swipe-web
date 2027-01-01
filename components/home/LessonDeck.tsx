import DeckCards, { type DeckCard } from "@/components/learn/DeckCards";
import { LEARN_APPS, flatLessons, getTrack } from "@/lib/learn";

// The stack of real cards on the home page, one from each area. Text, tasks and answers come
// straight from content/learn, so a new lesson sync updates them too. If a card gets another
// name in the app, the build stops here: pick a new one.
const PICKS = [
  ["coding", "python", "strings", "The easy way: f-strings"],
  ["finance", "money-basics", "building-a-monthly-budget-step-by-step", "Hugo fills in his food line. Where should the number come from?"],
  ["personal-growth", "habits-and-routines", "the-habit-loop", "Three parts, one loop"],
  ["ai", "ai-fundamentals", "what-training-data-actually-is", "More than a lifetime of reading"],
];

const CARDS: DeckCard[] = PICKS.map(([url, slug, lesson, title]) => {
  const app = LEARN_APPS.find((a) => a.url === url)!;
  const track = getTrack(app, slug);
  const hit = track && flatLessons(track).find((x) => x.lesson.slug === lesson);
  const at = hit ? hit.lesson.blocks.findIndex((b) => b.title === title) : -1;
  const block = hit?.lesson.blocks[at];
  if (!track || !hit || (block?.type !== "explain" && block?.type !== "choose")) throw new Error(`LessonDeck: no card "${title}" in ${url}/${slug}/${lesson}`);
  return { area: app.theme, label: `${track.track}, level ${hit.level}`, href: `/learn/${url}/${slug}/${lesson}`, track: slug, at, of: hit.lesson.blocks.length, block };
});

export default function LessonDeck() {
  return <DeckCards cards={CARDS} />;
}

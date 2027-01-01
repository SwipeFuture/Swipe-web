import type { Metadata } from "next";
import Advisor, { type SiteTrack } from "@/components/tools/advisor/Advisor";
import { LEARN_APPS, flatLessons, getTrack, tracksOf } from "@/lib/learn";

export const metadata: Metadata = {
  alternates: { canonical: "/advisor" },
  title: "What Should I Learn? Free Learning Advisor | SwipeFuture",
  description:
    "Tell Miso your goal in coding, money, personal growth or AI, take a short level test and get a learning path with free lessons. No account needed.",
};

export default function AdvisorPage() {
  const site: SiteTrack[] = LEARN_APPS.flatMap((app) =>
    tracksOf(app).flatMap((e) => {
      const track = getTrack(app, e.slug);
      if (!track) return [];
      const url = `/learn/${app.url}/${e.slug}`;
      const lessons = flatLessons(track);
      // three per level are enough for "Next up"
      const levels = [1, 2].map((n) => lessons.filter((l) => l.level === n).slice(0, 3).map(({ lesson }) => ({ url: `${url}/${lesson.slug}`, title: lesson.title })));
      return [{ track: e.track, url, lessons: e.lessons, levels }];
    })
  );
  return <Advisor site={site} />;
}

import type { Metadata } from "next";
import LearnBanner from "@/components/learn/LearnBanner";
import Blueprint from "@/components/blueprint/Blueprint";
import { LEARN_APPS, tracksOf } from "@/lib/learn";

export const metadata: Metadata = {
  alternates: { canonical: "/blueprint" },
  title: "The Blueprint | SwipeFuture",
  description: "The SwipeFuture Blueprint: the full roadmap of skills in coding, money, personal growth and AI — and how they build on each other.",
};

export default function BlueprintPage() {
  const lessons = LEARN_APPS.flatMap((app) => tracksOf(app)).reduce((n, t) => n + t.lessons, 0);
  return (
    <>
      <Blueprint />
      <div className="mx-auto max-w-5xl px-6 pb-24 sm:px-8">
        <LearnBanner
          accent="growth"
          eyebrow="Put the blueprint into practice"
          title="Start building the skills — for free"
          text="Tell Miso, the learning advisor, what you want to reach. Then start with free lessons in coding, money, personal growth and AI."
          primary={{ href: "/advisor", label: "Find my learning path" }}
          secondary={[
            { href: "/learn", label: `Browse ${lessons} free lessons` },
            { href: "/tools", label: "Free tools & quizzes" },
          ]}
        />
      </div>
    </>
  );
}

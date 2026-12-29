import type { Metadata } from "next";
import TermsApps from "@/components/terms-apps/TermsApps";

export const metadata: Metadata = {
  alternates: { canonical: "/terms-apps" },
  // Opened from inside the app and App Store Connect; not part of the website itself.
  robots: { index: false, follow: false },
  title: "Terms of Use – App | SwipeFuture",
  description: "The rules for using the SwipeFuture app, including the community rules.",
};

export default function TermsAppsPage() {
  return <TermsApps />;
}

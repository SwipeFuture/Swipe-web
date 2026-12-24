// The mascots from the app as small looping pictures (made from the app's own animations, public/mascots).
// Visitors who prefer less motion get the still version.
export type MascotName = "swipey" | "swipey-coding" | "swipey-finance" | "swipey-growth" | "swipey-ai" | "byte" | "coco" | "scout" | "lumi" | "theo" | "miso" | "zip";

// Swipey wears the colour of the area he appears in (swipey-ai = violet …), blue is only for the house.
// Mascots stand next to a phone, never in front of its screen.
// every learning area has its own mascot, same as in the app
export const AREA_MASCOT = { coding: "byte", finance: "coco", growth: "scout", ai: "lumi" } as const;

export default function Mascot({ name, className = "", title, eager = false }: { name: MascotName; className?: string; title?: string; eager?: boolean }) {
  return (
    <picture className={`block ${className}`} aria-hidden={title ? undefined : true}>
      <source srcSet={`/mascots/${name}-still.webp`} media="(prefers-reduced-motion: reduce)" />
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={`/mascots/${name}.webp`} alt={title ?? ""} width={375} height={418} loading={eager ? "eager" : "lazy"} className="block h-auto w-full" />
    </picture>
  );
}

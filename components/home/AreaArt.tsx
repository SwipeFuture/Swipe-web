import PhoneShot from "./PhoneShot";
import Mascot, { AREA_MASCOT } from "./Mascot";

// Flat illustration for the learning-area pages: a real screen of the area with its mascot.
// Replaces the old 3D "liquid glass" renders (2026-11-10 design: one mascot, flat colours).
const AREAS = {
  coding: { bright: "#22E08A", dark: "#127D4D", tint: "#D3F6E4", light: "#B9F5D6" },
  finance: { bright: "#FACC15", dark: "#8F6E00", tint: "#FFF0B8", light: "#FBE58A" },
  growth: { bright: "#FB923C", dark: "#C2410C", tint: "#FFE1C8", light: "#FED2AE" },
  ai: { bright: "#8B5CF6", dark: "#6D28D9", tint: "#E6DDFF", light: "#D6C8FB" },
} as const;

export type ArtArea = keyof typeof AREAS | "all";

export default function AreaArt({ area, className = "" }: { area: ArtArea; className?: string }) {
  if (area === "all") {
    return (
      <div className={`grid aspect-square grid-cols-2 gap-3 rounded-[32px] bg-[#F6F6F4] p-6 ${className}`} aria-hidden>
        {(Object.keys(AREAS) as (keyof typeof AREAS)[]).map((k) => (
          <div key={k} className="grid place-items-center rounded-[22px]" style={{ background: AREAS[k].tint }}>
            <Mascot name={AREA_MASCOT[k]} className="w-[70%]" />
          </div>
        ))}
      </div>
    );
  }
  return (
    <div className={`flex items-end justify-center gap-[3%] ${className}`} aria-hidden>
      <PhoneShot eager src={`/app-screens/v2/${area}-home.webp`} alt="" className="order-2 w-[60%] flex-none" />
      <Mascot eager name={AREA_MASCOT[area]} className="order-1 w-[36%] flex-none" />
    </div>
  );
}

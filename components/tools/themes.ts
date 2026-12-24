// Colour themes per learning area — plain data (no "use client"), so server pages can
// use them too. Tailwind only ships classes it can see, so every class is spelled out.
// 2026-11-10 design: flat colours only. Since 2026-12-24 a page has the light tint of its
// area with white, borderless cards on it, exactly like a lesson in the app. No gradients, blobs or glows: `gradientText` is a solid colour
// that still works with bg-clip-text, and `blobA`/`blobB` hide the old decoration.

export type ToolTheme = "finance" | "growth" | "coding" | "ai" | "neutral";

type Theme = {
  pageBg: string;
  blobA: string;
  blobB: string;
  chip: string;
  accentText: string;
  gradientText: string;
  ring: string;
  bar: string;
  barSoft: string;
  button: string;
  activeChip: string;
  softCard: string;
  /** app colours as plain values, for inline styles */
  bright: string;
  dark: string;
  tint: string;
};

export const THEMES: Record<ToolTheme, Theme> = {
  finance: {
    pageBg: "bg-[#FFF0B8]",
    blobA: "hidden",
    blobB: "hidden",
    chip: "border-transparent bg-[#FFF0B8] text-[#8F6E00]",
    accentText: "text-[#8F6E00]",
    gradientText: "bg-[#8F6E00]",
    ring: "border-[#e6e6e3] focus:border-[#8F6E00] focus:ring-[#FFF0B8]",
    bar: "bg-[#FACC15]",
    barSoft: "bg-[#FBE58A]",
    button: "bg-[#121212] text-white hover:bg-[#2a2a2a]",
    activeChip: "border-[#121212] bg-[#121212] text-white",
    softCard: "border-transparent bg-[#FFF0B8]",
    bright: "#FACC15",
    dark: "#8F6E00",
    tint: "#FFF0B8",
  },
  growth: {
    pageBg: "bg-[#FFE1C8]",
    blobA: "hidden",
    blobB: "hidden",
    chip: "border-transparent bg-[#FFE1C8] text-[#C2410C]",
    accentText: "text-[#C2410C]",
    gradientText: "bg-[#C2410C]",
    ring: "border-[#e6e6e3] focus:border-[#C2410C] focus:ring-[#FFE1C8]",
    bar: "bg-[#FB923C]",
    barSoft: "bg-[#FED2AE]",
    button: "bg-[#121212] text-white hover:bg-[#2a2a2a]",
    activeChip: "border-[#121212] bg-[#121212] text-white",
    softCard: "border-transparent bg-[#FFE1C8]",
    bright: "#FB923C",
    dark: "#C2410C",
    tint: "#FFE1C8",
  },
  coding: {
    pageBg: "bg-[#D3F6E4]",
    blobA: "hidden",
    blobB: "hidden",
    chip: "border-transparent bg-[#D3F6E4] text-[#127D4D]",
    accentText: "text-[#127D4D]",
    gradientText: "bg-[#127D4D]",
    ring: "border-[#e6e6e3] focus:border-[#127D4D] focus:ring-[#D3F6E4]",
    bar: "bg-[#22E08A]",
    barSoft: "bg-[#B9F5D6]",
    button: "bg-[#121212] text-white hover:bg-[#2a2a2a]",
    activeChip: "border-[#121212] bg-[#121212] text-white",
    softCard: "border-transparent bg-[#D3F6E4]",
    bright: "#22E08A",
    dark: "#127D4D",
    tint: "#D3F6E4",
  },
  ai: {
    pageBg: "bg-[#E6DDFF]",
    blobA: "hidden",
    blobB: "hidden",
    chip: "border-transparent bg-[#E6DDFF] text-[#6D28D9]",
    accentText: "text-[#6D28D9]",
    gradientText: "bg-[#6D28D9]",
    ring: "border-[#e6e6e3] focus:border-[#6D28D9] focus:ring-[#E6DDFF]",
    bar: "bg-[#8B5CF6]",
    barSoft: "bg-[#D6C8FB]",
    button: "bg-[#121212] text-white hover:bg-[#2a2a2a]",
    activeChip: "border-[#121212] bg-[#121212] text-white",
    softCard: "border-transparent bg-[#E6DDFF]",
    bright: "#8B5CF6",
    dark: "#6D28D9",
    tint: "#E6DDFF",
  },
  neutral: {
    pageBg: "bg-[#D9E8FF]",
    blobA: "hidden",
    blobB: "hidden",
    chip: "border-transparent bg-[#D9E8FF] text-[#0057C2]",
    accentText: "text-[#0057C2]",
    gradientText: "bg-[#121212]",
    ring: "border-[#e6e6e3] focus:border-[#121212] focus:ring-[#F6F6F4]",
    bar: "bg-[#0072FE]",
    barSoft: "bg-[#dcdcd8]",
    button: "bg-[#121212] text-white hover:bg-[#2a2a2a]",
    activeChip: "border-[#121212] bg-[#121212] text-white",
    softCard: "border-transparent bg-[#D9E8FF]",
    bright: "#0072FE",
    dark: "#121212",
    tint: "#F6F6F4",
  },
};

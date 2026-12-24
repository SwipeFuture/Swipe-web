// A real screenshot from the SwipeFuture app in a simple flat phone frame (no glass, no glare).
// Screens live in public/app-screens/v2/<area>-<page>.webp (840×1820, taken from the app with example data).
export default function PhoneShot({ src, alt, className = "", style, eager = false }: { src: string; alt: string; className?: string; style?: React.CSSProperties; eager?: boolean }) {
  return (
    // all sizes in % / cqw, so the frame looks the same at every width
    <div className={`[container-type:inline-size] ${className}`} style={style}>
      <div className="relative bg-[#121212]" style={{ padding: "3cqw", borderRadius: "16cqw" }}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={src} alt={alt} width={840} height={1821} loading={eager ? "eager" : "lazy"} className="block h-auto w-full" style={{ borderRadius: "13cqw" }} />
        <span aria-hidden className="absolute left-1/2 -translate-x-1/2 rounded-full bg-[#121212]" style={{ top: "5.6cqw", width: "28cqw", height: "8.2cqw" }} />
      </div>
    </div>
  );
}

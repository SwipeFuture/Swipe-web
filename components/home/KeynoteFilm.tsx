// The SwipeFuture keynote (Swipe Werbungen/SwipeKeynote 2.1, 35 s, with music). It never starts on its
// own: the visitor presses play, and nothing is downloaded before that.
export default function KeynoteFilm({ className = "" }: { className?: string }) {
  return (
    <video
      controls
      playsInline
      preload="none"
      poster="/film/poster.webp"
      width={810}
      height={1440}
      aria-label="SwipeFuture keynote: a 35 second film with music that shows the app and its mascots"
      className={`block aspect-[9/16] h-auto w-full rounded-[28px] bg-[#D9E8FF] object-cover ${className}`}
    >
      <source src="/film/swipefuture-keynote.mp4" type="video/mp4" />
    </video>
  );
}

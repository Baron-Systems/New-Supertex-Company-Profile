/** A heart-monitor trace along the bottom edge of the hero image. The ECG beat is a repeating tile that
 *  scrolls in reading direction (see .pulse-* in globals.css); it stands still for reduced motion. */
export default function PulseLine() {
  return (
    <div aria-hidden="true" className="pulse pointer-events-none absolute inset-x-0 bottom-0 z-20 h-14 md:h-16">
      <div className="pulse-track h-full" />
    </div>
  );
}

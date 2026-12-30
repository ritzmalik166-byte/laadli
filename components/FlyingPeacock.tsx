/**
 * The painted peacock itself, flying in with the scroll. scripts/split-peacock.py sets
 * the bird on its mound and cuts them into ground, train, body and wing, each on the
 * same 1536 × 864 box, so stacked unmoved they are the whole picture (assets-src/peacock.png).
 * ScrollMotion sets --p (0 to 1) as the section arrives and globals.css ("visit")
 * plays the flight at that point: it flies in beating its wing, lands on its mound,
 * folds the wing into place, and the living art takes over. Scrolling back reverses it.
 */
const part = (name: string, className: string) => (
  <img className={className} src={`/art/peacock-fly/${name}.webp`} width={1536} height={864} alt="" loading="lazy" decoding="async" />
);

export default function FlyingPeacock() {
  return (
    <div className="flier" aria-hidden>
      {part("ground", "flier-ground")}
      {part("ground-whole", "flier-ground flier-under")}
      {part("shadow", "flier-shadow")}
      <div className="flier-bird">
        {part("wing", "flier-wing far")}
        {part("train", "flier-train")}
        {part("train-whole", "flier-train flier-whole")}
        {part("body", "flier-body")}
        {part("body-whole", "flier-body flier-whole")}
        {part("wing", "flier-wing near")}
      </div>
    </div>
  );
}

const DEFAULT_ITEMS = [
  'EVERY BODY WELCOME',
  'FITNESS · ATMOSPHERE · DESIGN',
  'NO TIME FOR BORING GYMS',
  'TRANSPARENT PLANS',
  'REAL COACHES',
  'OPEN TO ALL',
];

export default function Marquee({ items = DEFAULT_ITEMS }) {
  const track = [...items, ...items];

  return (
    <div
      aria-hidden="true"
      className="relative overflow-hidden border-y border-white/[0.08] bg-[#12151A] py-3.5"
    >
      <div className="animate-marquee items-center gap-8 pr-8 text-[#F5F7FA]">
        {track.map((word, idx) => (
          <span
            key={idx}
            className="inline-flex shrink-0 items-center gap-8 font-display text-xl uppercase tracking-[0.08em] sm:text-2xl"
          >
            <span>{word}</span>
            <span className="h-1.5 w-1.5 rounded-full bg-[var(--accent)]" />
          </span>
        ))}
      </div>
    </div>
  );
}

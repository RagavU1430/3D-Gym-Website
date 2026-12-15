export function GymCardSkeleton() {
  return (
    <div className="overflow-hidden rounded-[20px] border border-white/[0.08] bg-[#17171A] animate-pulse">
      <div className="aspect-[16/10] w-full bg-white/[0.06]" />
      <div className="space-y-3 p-5">
        <div className="h-6 w-2/3 rounded bg-white/[0.08]" />
        <div className="h-4 w-1/2 rounded bg-white/[0.05]" />
        <div className="flex gap-2 pt-1">
          <div className="h-7 w-20 rounded-full bg-white/[0.06]" />
          <div className="h-7 w-20 rounded-full bg-white/[0.06]" />
          <div className="h-7 w-16 rounded-full bg-white/[0.06]" />
        </div>
        <div className="flex items-center justify-between border-t border-white/[0.06] pt-4">
          <div className="h-5 w-24 rounded bg-white/[0.08]" />
          <div className="h-9 w-24 rounded-full bg-white/[0.08]" />
        </div>
      </div>
    </div>
  );
}

export function DetailSkeleton() {
  return (
    <div className="min-h-[100svh] bg-[#0A0A0B] animate-pulse">
      <div className="h-[58svh] w-full bg-white/[0.05]" />
      <div className="mx-auto max-w-7xl space-y-6 px-4 py-8 sm:px-6 lg:px-8">
        <div className="flex gap-3">
          {[1, 2, 3, 4].map((k) => (
            <div key={k} className="h-10 w-24 rounded-full bg-white/[0.07]" />
          ))}
        </div>
        <div className="grid gap-5 md:grid-cols-3">
          {[1, 2, 3].map((k) => (
            <div key={k} className="h-40 rounded-[20px] bg-white/[0.05]" />
          ))}
        </div>
      </div>
    </div>
  );
}

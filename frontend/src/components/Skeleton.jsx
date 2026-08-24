export function SkeletonCard() {
  return (
    <div className="bg-cream border border-ink/10 rounded-sm p-5 animate-pulse">
      <div className="flex items-center justify-between mb-3">
        <div className="h-4 w-20 bg-ink/10 rounded-sm"></div>
        <div className="h-4 w-12 bg-ink/10 rounded-sm"></div>
      </div>
      <div className="h-6 w-3/4 bg-ink/10 rounded-sm mb-2"></div>
      <div className="h-3 w-1/3 bg-ink/10 rounded-sm mb-3"></div>
      <div className="h-4 w-full bg-ink/10 rounded-sm mb-1"></div>
      <div className="h-4 w-5/6 bg-ink/10 rounded-sm"></div>
    </div>
  );
}

export function SkeletonGrid({ count = 6 }) {
  return (
    <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
      {Array.from({ length: count }).map((_, i) => (
        <SkeletonCard key={i} />
      ))}
    </div>
  );
}

export function SkeletonLine({ width = "w-full" }) {
  return <div className={`h-4 ${width} bg-ink/10 rounded-sm animate-pulse`}></div>;
}

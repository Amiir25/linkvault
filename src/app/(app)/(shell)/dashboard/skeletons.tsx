// skeletons.tsx
export function FiltersSkeleton() {
  return (
    <div aria-hidden="true" className="flex animate-pulse flex-col gap-gutter-md pt-gutter-xs">
      <div className="h-11 rounded-full bg-surface-container-high" />
      <div className="flex gap-gutter-sm overflow-hidden">
        {[72, 104, 96, 100, 80].map((w) => (
          <div key={w} style={{ width: w }} className="h-11 shrink-0 rounded-full bg-surface-container-high" />
        ))}
      </div>
    </div>
  );
}

export function ListSkeleton() {
  return (
    <div
      aria-hidden="true"
      className="grid animate-pulse grid-cols-1 gap-gutter-md md:grid-cols-2 lg:grid-cols-3"
    >
      {[0, 1, 2].map((i) => (
        <div key={i} className="h-28 rounded-lg bg-surface-container-high" />
      ))}
    </div>
  );
}
export function SkeletonLoader() {
  return (
    <>
      {[0, 1, 2].map((i) => (
        <li
          key={i}
          className="bg-warm-surface border border-warm-border rounded-lg px-4 py-4 min-h-14 animate-pulse"
        />
      ))}
    </>
  )
}

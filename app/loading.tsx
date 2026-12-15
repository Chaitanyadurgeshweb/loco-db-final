export default function Loading() {
  return (
    <div role="status" aria-live="polite" className="animate-pulse space-y-4">
      <span className="sr-only">Loading…</span>
      <div className="h-8 w-2/3 rounded-industrial bg-elevated" />
      <div className="h-4 w-full max-w-2xl rounded-industrial bg-elevated" />
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        {[0, 1, 2, 3].map(i => <div key={i} className="h-24 rounded-card bg-elevated" />)}
      </div>
      <div className="h-64 rounded-card bg-elevated" />
    </div>
  );
}

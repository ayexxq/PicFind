export default function LoadingView() {
  return (
    <div className="space-y-8" aria-busy="true">
      <div>
        <h1 className="text-3xl font-black tracking-tight sm:text-4xl">Finding matches</h1>
        <p role="status" className="mt-2 text-muted">
          Comparing your image with product photos. This can take a few seconds.
        </p>
      </div>
      <ul className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3" aria-hidden="true">
        {[0, 1, 2].map((i) => (
          <li key={i} className="animate-pulse overflow-hidden rounded-2xl bg-surface ring-1 ring-line">
            <div className="aspect-[4/5] bg-line" />
            <div className="space-y-3 p-4">
              <div className="h-4 w-1/3 rounded bg-line" />
              <div className="h-4 w-3/4 rounded bg-line" />
              <div className="h-3 w-1/2 rounded bg-line" />
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}

export default function RootLoading() {
  return (
    <div className="container-editorial py-16" aria-busy="true" aria-live="polite">
      <div className="skeleton h-3 w-24" />
      <div className="skeleton mt-5 h-10 w-2/3 max-w-xl" />
      <div className="skeleton mt-3 h-4 w-1/2 max-w-md" />
      <div className="mt-10 min-w-0 grid grid-cols-2 gap-4 md:grid-cols-4">
        {Array.from({ length: 4 }).map((_, i) => (
          <div key={i}>
            <div className="skeleton aspect-[4/5] w-full" />
            <div className="skeleton mt-3 h-3 w-2/3" />
            <div className="skeleton mt-2 h-3 w-1/3" />
          </div>
        ))}
      </div>
      <span className="sr-only">Loading</span>
    </div>
  );
}

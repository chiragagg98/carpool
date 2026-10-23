// Threshold is a *minimum to negotiate*, not a cap. Before it, show progress
// toward the number. After it, stop showing a bar that reads like overflow
// and switch to momentum — a bigger pool still means a better discount, so
// the copy keeps encouraging joiners.
export function PoolProgress({
  count,
  threshold,
  size = "default",
}: {
  count: number;
  threshold: number;
  size?: "default" | "compact";
}) {
  const reached = count >= threshold;
  const pct = Math.min(100, threshold > 0 ? (count / threshold) * 100 : 0);
  const over = count - threshold;

  if (reached) {
    return (
      <div>
        <div className="flex items-center justify-between gap-2 text-sm">
          <span className="flex items-center gap-1.5 font-medium text-brand">
            <span className="relative flex h-1.5 w-1.5">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-brand opacity-75" />
              <span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-brand" />
            </span>
            Ready to negotiate
          </span>
          <span className="tabular text-gray-400">
            {count} {count === 1 ? "buyer" : "buyers"}
          </span>
        </div>
        <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-ink-soft">
          <div className="h-full w-full rounded-full bg-gradient-to-r from-brand to-brand-dark shadow-brand" />
        </div>
        {size !== "compact" && (
          <p className="mt-2 text-xs text-gray-500">
            {over > 0
              ? `${over} past the minimum — a bigger pool means a better discount.`
              : "Minimum reached. More buyers still improve the deal."}
          </p>
        )}
      </div>
    );
  }

  return (
    <div>
      <div className="flex items-center justify-between gap-2 text-sm">
        <span className="tabular font-medium text-ink">
          {count}
          <span className="text-gray-500">/{threshold} joined</span>
        </span>
        <span className="text-gray-500">{threshold - count} to go</span>
      </div>
      <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-ink-soft">
        <div
          className="h-full rounded-full bg-gradient-to-r from-brand to-brand-dark transition-all duration-500"
          style={{ width: `${pct}%` }}
        />
      </div>
    </div>
  );
}

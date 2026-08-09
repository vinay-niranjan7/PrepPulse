export default function ProgressBar({ value = 0, showLabel = true, size = 'md' }) {
  const pct = Math.min(100, Math.max(0, Math.round(value)));
  const heights = { sm: 'h-1.5', md: 'h-2.5', lg: 'h-3.5' };
  const h = heights[size] ?? heights.md;

  return (
    <div className="w-full">
      {showLabel && (
        <div className="mb-1.5 flex items-center justify-between">
          <span className="text-xs font-medium text-zinc-400">Progress</span>
          <span className="text-xs font-semibold text-emerald-400">{pct}%</span>
        </div>
      )}
      <div className={`relative w-full overflow-hidden rounded-full bg-ink-700/80 ${h}`}>
        <div
          className="absolute inset-y-0 left-0 rounded-full bg-gradient-to-r from-emerald-500 to-emerald-400 transition-all duration-700 ease-out"
          style={{ width: `${pct}%` }}
        >
          <div className="h-full w-full rounded-full bg-[linear-gradient(110deg,transparent_25%,rgba(255,255,255,0.35)_50%,transparent_75%)] bg-[length:200%_100%] animate-shimmer" />
        </div>
      </div>
    </div>
  );
}

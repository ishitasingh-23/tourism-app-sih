const colorFor = (pct) => {
  if (pct < 35) return "#4c6444"; // moss - low
  if (pct < 65) return "#d98e2b"; // ochre - medium
  return "#a63d2f"; // rust - high
};

export default function CrowdGauge({ percent, label, size = "sm" }) {
  const color = colorFor(percent);
  const height = size === "sm" ? "h-1.5" : "h-2.5";

  return (
    <div className="w-full">
      <div className="flex items-center justify-between text-[10px] font-mono uppercase text-ink/50 mb-1">
        <span>{label || "Crowd capacity"}</span>
        <span style={{ color }}>{percent}%</span>
      </div>
      <div className={`w-full ${height} bg-ink/10 rounded-full overflow-hidden`}>
        <div
          className={`${height} rounded-full transition-all`}
          style={{ width: `${percent}%`, backgroundColor: color }}
        ></div>
      </div>
    </div>
  );
}

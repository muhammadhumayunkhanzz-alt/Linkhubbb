import type { DailyPoint } from "@/lib/types";

function shortDay(date: string): string {
  return new Date(`${date}T00:00:00Z`).toLocaleDateString("en-ZA", {
    day: "numeric",
    month: "short",
    timeZone: "UTC",
  });
}

export function TrendChart({ daily }: { daily: DailyPoint[] }) {
  if (!daily.length) return null;
  const max = Math.max(1, ...daily.map((point) => Math.max(point.views, point.clicks)));
  const first = daily[0];
  const middle = daily[Math.floor((daily.length - 1) / 2)];
  const last = daily[daily.length - 1];
  const totalViews = daily.reduce((sum, point) => sum + point.views, 0);
  const totalClicks = daily.reduce((sum, point) => sum + point.clicks, 0);

  return (
    <div className="trend-chart">
      <div
        className="trend-plot"
        role="img"
        aria-label={`Daily views and clicks over ${daily.length} days: ${totalViews} views and ${totalClicks} clicks in total.`}
      >
        {daily.map((point) => (
          <div key={point.date} className="trend-col" title={`${shortDay(point.date)}: ${point.views} views, ${point.clicks} clicks`}>
            <span className="trend-bar trend-views" style={{ height: `${Math.max(2, (point.views / max) * 100)}%` }} />
            <span className="trend-bar trend-clicks" style={{ height: `${Math.max(2, (point.clicks / max) * 100)}%` }} />
          </div>
        ))}
      </div>
      <div className="trend-axis" aria-hidden="true">
        <span>{shortDay(first.date)}</span>
        <span>{shortDay(middle.date)}</span>
        <span>{shortDay(last.date)}</span>
      </div>
    </div>
  );
}

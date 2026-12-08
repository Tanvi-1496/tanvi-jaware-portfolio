import { formatDate } from "@/lib/format";

export type Day = { date: string; count: number };

const level = (c: number) => (c <= 0 ? 0 : c <= 2 ? 1 : c <= 4 ? 2 : c <= 7 ? 3 : 4);

/** Builds `weeks` columns of 7 days (Sun→Sat) ending today, from a date→count map. */
export function lastWeeks(counts: Record<string, number>, weeks: number, now = new Date()): Day[][] {
  const end = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate()));
  const start = new Date(end);
  start.setUTCDate(end.getUTCDate() - end.getUTCDay() - (weeks - 1) * 7);
  const cols: Day[][] = [];
  for (let w = 0; w < weeks; w++) {
    const col: Day[] = [];
    for (let d = 0; d < 7; d++) {
      const day = new Date(start);
      day.setUTCDate(start.getUTCDate() + w * 7 + d);
      if (day > end) break;
      const key = day.toISOString().slice(0, 10);
      col.push({ date: key, count: counts[key] ?? 0 });
    }
    cols.push(col);
  }
  return cols;
}

export function Heatmap({ weeks, unit, label }: { weeks: Day[][]; unit: string; label: string }) {
  const days = weeks.flat();
  const total = days.reduce((s, d) => s + d.count, 0);
  const active = days.filter((d) => d.count > 0).length;
  const months = new Map<string, number>();
  for (const d of days) months.set(d.date.slice(0, 7), (months.get(d.date.slice(0, 7)) ?? 0) + d.count);

  return (
    <div>
      <div className="overflow-x-auto pb-1">
        <div
          role="img"
          aria-label={`${label}: ${total} ${unit} over ${weeks.length} weeks, on ${active} active days.`}
          className="grid w-max grid-flow-col gap-[3px]"
          style={{ gridTemplateRows: "repeat(7, 10px)" }}
        >
          {weeks.map((col, wi) =>
            col.map((d, di) => (
              <span
                key={d.date}
                title={`${formatDate(`${d.date}T00:00:00Z`)}: ${d.count} ${unit}`}
                className="h-[10px] w-[10px] rounded-[2.5px]"
                style={{ background: `var(--heat-${level(d.count)})`, gridColumn: wi + 1, gridRow: di + 1 }}
              />
            )),
          )}
        </div>
      </div>
      <div className="mt-2 flex flex-wrap items-center justify-between gap-2 font-mono text-[10.5px] text-faint">
        <span>
          {total} {unit} · {active} active days
        </span>
        <span className="flex items-center gap-1" aria-hidden>
          Less
          {[0, 1, 2, 3, 4].map((l) => (
            <span key={l} className="h-[10px] w-[10px] rounded-[2.5px]" style={{ background: `var(--heat-${l})` }} />
          ))}
          More
        </span>
      </div>
      <details className="mt-2 text-xs text-muted">
        <summary className="cursor-pointer font-mono text-[10.5px] text-faint hover:text-fg">View as table</summary>
        <table className="mt-2 w-full max-w-xs text-left">
          <thead>
            <tr className="text-faint">
              <th className="py-1 font-normal">Month</th>
              <th className="py-1 text-right font-normal">{unit}</th>
            </tr>
          </thead>
          <tbody>
            {[...months.entries()].map(([m, c]) => (
              <tr key={m} className="border-t border-line">
                <td className="py-1">{formatDate(`${m}-01T00:00:00Z`, { month: "short", year: "numeric" })}</td>
                <td className="py-1 text-right font-mono">{c}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </details>
    </div>
  );
}

export function MetricCard({ title, value, trend }) {
  return (
    <article className="metric-card glass-card">
      <span className="metric-title">{title}</span>
      <strong className="metric-value">{value}</strong>
      <span className="metric-trend">{trend}</span>
    </article>
  );
}

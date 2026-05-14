import { MetricCard } from '../components/MetricCard.jsx';

export function DashboardPage({ dashboard }) {
  if (!dashboard) {
    return null;
  }

  return (
    <div className="stack-layout">
      <section className="metrics-grid">
        {dashboard.kpis.map((item) => (
          <MetricCard key={item.id} title={item.title} value={item.value} trend={item.trend} />
        ))}
      </section>

      <section className="dashboard-grid">
        <article className="glass-card panel-card">
          <div className="section-head">
            <h3>وضعیت قراردادها</h3>
            <button type="button" className="btn btn-ghost">گزارش قراردادها</button>
          </div>
          <div className="stat-list">
            {dashboard.contractStats.map((item) => (
              <div key={item.label} className="stat-row">
                <span>{item.label}</span>
                <strong>{item.value}</strong>
              </div>
            ))}
          </div>
        </article>

        <article className="glass-card panel-card">
          <div className="section-head">
            <h3>وضعیت پرداخت‌ها</h3>
            <button type="button" className="btn btn-ghost">گزارش مالی</button>
          </div>
          <div className="stat-list">
            {dashboard.financialStats.map((item) => (
              <div key={item.label} className="stat-row">
                <span>{item.label}</span>
                <strong>{item.value}</strong>
              </div>
            ))}
          </div>
        </article>
      </section>

      <section className="dashboard-grid">
        <article className="glass-card panel-card">
          <div className="section-head">
            <h3>هشدارهای مهم</h3>
            <button type="button" className="btn btn-secondary">مشاهده داشبورد</button>
          </div>
          <ul className="alert-list">
            {dashboard.alerts.map((alert) => (
              <li key={alert}>{alert}</li>
            ))}
          </ul>
        </article>

        <article className="glass-card panel-card">
          <div className="section-head">
            <h3>آمادگی ماژول‌ها</h3>
            <button type="button" className="btn btn-secondary">فیلتر بر اساس تاریخ</button>
          </div>
          <div className="module-list">
            {dashboard.moduleReadiness.map((item) => (
              <div key={item.title} className="module-item">
                <div>
                  <strong>{item.title}</strong>
                  <p>{item.description}</p>
                </div>
                <span className="badge">{item.status}</span>
              </div>
            ))}
          </div>
        </article>
      </section>
    </div>
  );
}

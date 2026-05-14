import { StatusBanner } from '../components/StatusBanner.jsx';

export function AppShell({
  sections,
  activeSection,
  onChangeSection,
  title,
  description,
  loading,
  error,
  users,
  currentUserId,
  onChangeCurrentUser,
  children
}) {
  return (
    <div className="app-shell">
      <aside className="sidebar glass-card">
        <div className="brand-block">
          <p className="eyebrow">سامانه یکپارچه</p>
          <h1>مدیریت مرکز رشد</h1>
          <p className="muted">مدیریت قرارداد، کاربران، اعلان و پرداخت</p>
        </div>

        <div className="current-user-box">
          <label className="muted" htmlFor="current-user-select">کاربر جاری</label>
          <select
            id="current-user-select"
            className="text-input"
            value={currentUserId || ''}
            onChange={(event) => onChangeCurrentUser(event.target.value)}
          >
            {users.map((user) => (
              <option key={user.id} value={user.id}>
                {user.name} - {user.role}
              </option>
            ))}
          </select>
        </div>

        <nav className="nav-list" aria-label="منوی اصلی">
          {sections.map((section) => (
            <button
              key={section.id}
              type="button"
              className={`nav-item ${activeSection === section.id ? 'active' : ''}`}
              onClick={() => onChangeSection(section.id)}
            >
              <span>{section.title}</span>
              <small>{section.description}</small>
            </button>
          ))}
        </nav>
      </aside>

      <main className="main-panel">
        <header className="page-header glass-card">
          <div>
            <p className="eyebrow">خانه / {title}</p>
            <h2>{title}</h2>
            <p className="muted">{description}</p>
          </div>

          <div className="hero-note">
            <strong>نسخه عملیاتی پروژه</strong>
            <span>هشدار انقضای قرارداد برای سوپرادمین و شرکت مرتبط فعال است.</span>
          </div>
        </header>

        {loading && <StatusBanner tone="info" title="در حال دریافت اطلاعات" message="داده‌های اولیه از سرور در حال بارگذاری است." />}
        {error && <StatusBanner tone="danger" title="خطا در بارگذاری" message={error} />}

        {!loading && !error && <section className="page-content">{children}</section>}
      </main>
    </div>
  );
}

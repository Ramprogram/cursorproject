export function StatusBanner({ tone, title, message }) {
  return (
    <div className={`status-banner ${tone}`}>
      <div>
        <strong>{title}</strong>
        <p>{message}</p>
      </div>
    </div>
  );
}

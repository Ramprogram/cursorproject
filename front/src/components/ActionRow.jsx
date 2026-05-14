export function ActionRow({
  primaryLabel,
  secondaryLabel,
  ghostLabel,
  onPrimaryClick,
  onSecondaryClick,
  onGhostClick
}) {
  return (
    <div className="action-row">
      <button type="button" className="btn btn-primary" onClick={onPrimaryClick}>{primaryLabel}</button>
      <button type="button" className="btn btn-secondary" onClick={onSecondaryClick}>{secondaryLabel}</button>
      <button type="button" className="btn btn-ghost" onClick={onGhostClick}>{ghostLabel}</button>
    </div>
  );
}

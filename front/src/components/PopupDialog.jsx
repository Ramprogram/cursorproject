export function PopupDialog({
  open,
  title,
  message,
  tone = 'info',
  children,
  primaryLabel = 'متوجه شدم',
  secondaryLabel,
  onPrimaryClick,
  onSecondaryClick,
  onClose
}) {
  if (!open) {
    return null;
  }

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className={`modal-card glass-card popup-${tone}`} onClick={(event) => event.stopPropagation()}>
        <div className="section-head">
          <h3>{title}</h3>
        </div>
        {message ? <p className="popup-message">{message}</p> : null}
        {children}
        <div className="modal-actions">
          {secondaryLabel ? (
            <button type="button" className="btn btn-secondary" onClick={onSecondaryClick}>
              {secondaryLabel}
            </button>
          ) : null}
          <button type="button" className={`btn ${tone === 'danger' ? 'btn-secondary' : 'btn-primary'}`} onClick={onPrimaryClick}>
            {primaryLabel}
          </button>
        </div>
      </div>
    </div>
  );
}

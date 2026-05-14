export function FormModal({ open, title, children, onClose }) {
  if (!open) {
    return null;
  }

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="modal-card glass-card" onClick={(event) => event.stopPropagation()}>
        <div className="section-head">
          <h3>{title}</h3>
          <button type="button" className="btn btn-ghost" onClick={onClose}>بستن</button>
        </div>
        {children}
      </div>
    </div>
  );
}

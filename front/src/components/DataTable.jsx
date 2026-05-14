export function DataTable({ title, columns, rows, actions, selectedRowId, onRowSelect, emptyText = 'داده‌ای برای نمایش وجود ندارد.' }) {
  return (
    <section className="table-card glass-card">
      <div className="section-head">
        <h3>{title}</h3>
        {actions ? <div className="inline-actions">{actions}</div> : null}
      </div>

      <div className="table-wrap">
        <table>
          <thead>
            <tr>
              {columns.map((column) => (
                <th key={column.key}>{column.label}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.length === 0 ? (
              <tr>
                <td colSpan={columns.length}>
                  <div className="empty-state">{emptyText}</div>
                </td>
              </tr>
            ) : rows.map((row) => (
              <tr
                key={row.id}
                className={selectedRowId === row.id ? 'selected-row' : ''}
                onClick={() => onRowSelect?.(row)}
              >
                {columns.map((column) => (
                  <td key={column.key}>{row[column.key]}</td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}

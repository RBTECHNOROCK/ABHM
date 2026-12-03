"use client";

interface Column<T> {
  key: string;
  label: string;
  render?: (row: T) => React.ReactNode;
  width?: string;
}

interface Props<T> {
  columns: Column<T>[];
  rows: T[];
  rowKey: (row: T) => string;
  loading?: boolean;
  empty?: React.ReactNode;
  onRowClick?: (row: T) => void;
}

export default function DataTable<T>({
  columns, rows, rowKey, loading, empty, onRowClick,
}: Props<T>) {
  return (
    <div style={{
      background: "#fff", border: "1px solid #e5e7eb", borderRadius: 12,
      overflow: "hidden",
    }}>
      <div style={{ overflowX: "auto" }}>
        <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 14 }}>
          <thead>
            <tr style={{ background: "#f8fafc", borderBottom: "1px solid #e5e7eb" }}>
              {columns.map((c) => (
                <th key={c.key} style={{
                  textAlign: "left", padding: "12px 16px",
                  fontSize: 12, fontWeight: 600, color: "#475569",
                  textTransform: "uppercase", letterSpacing: 0.4,
                  width: c.width,
                }}>
                  {c.label}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr><td colSpan={columns.length} style={{ padding: 32, textAlign: "center", color: "#64748b" }}>Loading…</td></tr>
            ) : rows.length === 0 ? (
              <tr><td colSpan={columns.length} style={{ padding: 32, textAlign: "center", color: "#64748b" }}>{empty ?? "No records"}</td></tr>
            ) : (
              rows.map((row) => (
                <tr key={rowKey(row)}
                    onClick={onRowClick ? () => onRowClick(row) : undefined}
                    style={{ borderBottom: "1px solid #f1f5f9",
                             cursor: onRowClick ? "pointer" : "default" }}>
                  {columns.map((c) => (
                    <td key={c.key} style={{ padding: "12px 16px", color: "#0f172a" }}>
                      {c.render ? c.render(row) : (row as any)[c.key]}
                    </td>
                  ))}
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
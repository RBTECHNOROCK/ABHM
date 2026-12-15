
"use client";

import type { ReactNode } from "react";

export interface Column<T> {
  key: keyof T | string;
  header: string;
  render?: (row: T) => ReactNode;
}

interface DataTableProps<T extends { _id?: string; id?: string }> {
  columns: Column<T>[];
  rows: T[];
  loading?: boolean;
  emptyText?: string;
}

export default function DataTable<
  T extends { _id?: string; id?: string }
>({
  columns,
  rows,
  loading = false,
  emptyText = "No records found.",
}: DataTableProps<T>) {
  return (
    <div className="admin-table-container">
      <div className="admin-table-scroll">
        <table className="admin-table">
          <thead>
            <tr>
              {columns.map((column) => (
                <th key={String(column.key)}>
                  {column.header}
                </th>
              ))}
            </tr>
          </thead>

          <tbody>
            {loading ? (
              <tr>
                <td colSpan={columns.length}>
                  <div className="admin-loading-state">
                    <span className="admin-spinner" />
                    <p>Loading records...</p>
                  </div>
                </td>
              </tr>
            ) : rows.length === 0 ? (
              <tr>
                <td colSpan={columns.length}>
                  <div className="admin-empty-state">
                    {emptyText}
                  </div>
                </td>
              </tr>
            ) : (
              rows.map((row, index) => (
                <tr key={row._id || row.id || index}>
                  {columns.map((column) => {
                    const value = (
                      row as Record<string, unknown>
                    )[String(column.key)];

                    return (
                      <td key={String(column.key)}>
                        {column.render
                          ? column.render(row)
                          : String(value ?? "—")}
                      </td>
                    );
                  })}
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}

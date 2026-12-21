"use client";

import Link from "next/link";
import { ArrowRight, ClipboardList } from "lucide-react";

interface Props {
  data?: any[];
}

export default function RecentApplications({ data = [] }: Props) {
  const rows = data.slice(0, 6);

  return (
    <div className="admin-card">
      <div className="admin-card-header">
        <div>
          <h3 className="admin-card-title">Recent Applications</h3>
          <p className="admin-card-description">
            Latest membership applications awaiting review.
          </p>
        </div>
        <Link
          href="/admin/applications"
          className="admin-btn admin-btn-outline"
          style={{ display: "inline-flex", alignItems: "center", gap: 6 }}
        >
          View all <ArrowRight size={13} />
        </Link>
      </div>

      {rows.length === 0 ? (
        <div className="admin-empty-state">
          <ClipboardList size={28} color="#94a3b8" />
          <h3>No recent applications</h3>
          <p>New applications will appear here.</p>
        </div>
      ) : (
        <div className="admin-table-container">
          <table className="admin-table">
            <thead>
              <tr>
                <th>Applicant</th>
                <th>Plan</th>
                <th>Status</th>
                <th>Payment</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((row) => (
                <tr key={row._id || row.id}>
                  <td>
                    <div className="admin-table-name">
                      {row.fullName || row.name}
                    </div>
                    <span className="admin-table-secondary">{row.email}</span>
                  </td>
                  <td>{row.planSnapshot?.name || row.planName || "—"}</td>
                  <td>
                    <span className="admin-badge admin-badge-warning">
                      {row.status || "PENDING"}
                    </span>
                  </td>
                  <td>
                    <span
                      className={`admin-badge ${
                        row.paymentStatus === "PAID"
                          ? "admin-badge-success"
                          : "admin-badge-warning"
                      }`}
                    >
                      {row.paymentStatus || "PENDING"}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
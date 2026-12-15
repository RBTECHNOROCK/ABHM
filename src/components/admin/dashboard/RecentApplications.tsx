
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { api } from "@/lib/api";
import DataTable, { type Column } from "../DataTable";

interface Application {
  _id: string;
  applicationNo?: string;
  fullName?: string;
  name?: string;
  email?: string;
  status?: string;
  createdAt?: string;
}

function extractRows<T>(response: any): T[] {
  if (Array.isArray(response?.data)) return response.data;
  if (Array.isArray(response?.data?.items)) return response.data.items;
  if (Array.isArray(response?.items)) return response.items;
  return [];
}

function getStatusClass(status?: string) {
  switch (status?.toUpperCase()) {
    case "APPROVED":
      return "admin-badge-success";
    case "REJECTED":
      return "admin-badge-danger";
    case "PENDING":
      return "admin-badge-warning";
    default:
      return "admin-badge";
  }
}

export default function RecentApplications() {
  const [rows, setRows] = useState<Application[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    api
      .get<unknown>("/admin/applications")
      .then((response) => setRows(extractRows<Application>(response)))
      .catch((err) =>
        setError(err.message || "Could not load applications.")
      )
      .finally(() => setLoading(false));
  }, []);

  const columns: Column<Application>[] = [
    {
      key: "applicationNo",
      header: "Application ID",
      render: (row) => row.applicationNo || row._id,
    },
    {
      key: "fullName",
      header: "Applicant",
      render: (row) => row.fullName || row.name || "—",
    },
    {
      key: "email",
      header: "Email",
      render: (row) => row.email || "—",
    },
    {
      key: "status",
      header: "Status",
      render: (row) => (
        <span className={`admin-badge ${getStatusClass(row.status)}`}>
          {row.status || "Unknown"}
        </span>
      ),
    },
  ];

  return (
    <section className="admin-card">
      <div className="admin-card-header">
        <div>
          <h2 className="admin-card-title">Recent applications</h2>
          <p className="admin-card-description">
            Latest membership applications received.
          </p>
        </div>

        <Link
          href="/admin/applications"
          className="admin-btn admin-btn-outline"
        >
          View all <ArrowRight size={15} />
        </Link>
      </div>

      {error ? (
        <div className="admin-toast admin-toast-error" role="alert">
          {error}
        </div>
      ) : (
        <div className="admin-table-container">
          <DataTable
            columns={columns}
            rows={rows.slice(0, 5)}
            loading={loading}
            emptyText="No applications available."
          />
        </div>
      )}
    </section>
  );
}

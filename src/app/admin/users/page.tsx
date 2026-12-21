"use client";

import AdminModulePage, { type FieldConfig } from "@/components/admin/AdminModulePage";
import type { Column } from "@/components/admin/DataTable";

interface Row {
  _id?: string;
  id?: string;
  [key: string]: unknown;
}

const columns: Column<Row>[] = [
  { key: "name", header: "Name" },
  { key: "email", header: "Email" },
  { key: "role", header: "Login role" },
  { key: "status", header: "Status" },
];

// Create / edit / delete is SUPER_ADMIN only (enforced by the backend).
const fields: FieldConfig[] = [
  { name: "name", label: "Name", type: "text", required: true },
  { name: "email", label: "Email", type: "text", required: true },
  {
    name: "password",
    label: "Password",
    type: "password",
    help: "Min 8 characters. Required for a new user; leave blank to keep the current password.",
  },
  {
    name: "role",
    label: "Role",
    type: "select",
    options: [
      { value: "ADMIN", label: "Admin" },
      { value: "SUPER_ADMIN", label: "Super Admin" },
    ],
  },
  {
    name: "status",
    label: "Status",
    type: "select",
    options: [
      { value: "active", label: "Active" },
      { value: "inactive", label: "Inactive (login blocked)" },
    ],
  },
];

export default function UsersPage() {
  return (
    <AdminModulePage
      title="Users"
      description="Manage administrator accounts and access permissions."
      endpoint="/admin/users"
      columns={columns}
      fields={fields}
    />
  );
}

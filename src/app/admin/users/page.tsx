import AdminModulePage from "@/components/admin/AdminModulePage";
import type { Column } from "@/components/admin/DataTable";

interface Row {
  _id?: string;
  id?: string;
  [key: string]: unknown;
}

const columns: Column<Row>[] = [{ key: "name", header: "Name" }, { key: "email", header: "Email" }, { key: "role", header: "Login role" }, { key: "status", header: "Status" }];

export default function UsersPage() {
  return (
    <AdminModulePage
      title="Users"
      description="Manage administrator accounts and access permissions."
      endpoint="/admin/users"
      columns={columns}
    />
  );
}

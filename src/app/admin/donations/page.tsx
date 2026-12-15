import AdminModulePage from "@/components/admin/AdminModulePage";
import type { Column } from "@/components/admin/DataTable";

interface Row {
  _id?: string;
  id?: string;
  [key: string]: unknown;
}

const columns: Column<Row>[] = [{ key: "donorName", header: "Donor" }, { key: "amount", header: "Amount" }, { key: "paymentMethod", header: "Method" }, { key: "status", header: "Status" }];

export default function DonationsPage() {
  return (
    <AdminModulePage
      title="Donations"
      description="Review donation records and payment status."
      endpoint="/admin/donations"
      columns={columns}
    />
  );
}

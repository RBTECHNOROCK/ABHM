import type { Metadata } from "next";
import "./admin.css";
import AdminLayoutClient from "@/components/admin/AdminLayoutClient";

export const metadata: Metadata = {
  title: "ABHM Admin Portal",
  description: "Akhil Bharatiya Hindu Mahasabha Administration",
};

export default function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <AdminLayoutClient>{children}</AdminLayoutClient>;
}

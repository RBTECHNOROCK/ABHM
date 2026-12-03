"use client";

import { Building2 } from "lucide-react";
import PageHeader from "@/components/admin/PageHeader";

export default function OrganizationPage() {
  return (
    <div>
      <PageHeader title="Organization" subtitle="State / District / Block hierarchy" />
      <div style={{ background: "#fff", border: "1px solid #e5e7eb",
                    borderRadius: 12, padding: 40, textAlign: "center",
                    color: "#64748b" }}>
        <Building2 size={32} style={{ marginBottom: 12, opacity: 0.5 }} />
        <p style={{ margin: 0 }}>Organization hierarchy will appear here.</p>
        <p style={{ margin: "8px 0 0", fontSize: 13 }}>
          Requires new endpoints for states / districts / blocks.
        </p>
      </div>
    </div>
  );
}
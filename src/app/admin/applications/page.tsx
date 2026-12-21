"use client";

import { useEffect, useState } from "react";
import { Eye, CheckCircle, XCircle, CreditCard } from "lucide-react";
import PageHeader from "@/components/admin/PageHeader";
import DataTable, { type Column } from "@/components/admin/DataTable";
import { api, ApiError } from "@/lib/api";

// ---------- Types ----------
interface ApplicationRow {
  _id: string;
  applicationNo: string;
  fullName: string;
  guardianName?: string;
  email: string;
  phone: string;
  state?: string;
  district?: string;
  block?: string;
  pincode?: string;
  dateOfBirth?: string;
  occupation?: string;
  purpose?: string;
  status: string;
  paymentStatus: string;
  paymentMethod?: string;
  planSnapshot?: {
    name?: string;
    amount?: number;
    currency?: string;
    validityDays?: number | null;
  };
  paymentProof?: { url?: string; publicId?: string };
  member?: string | { _id?: string; approvalStatus?: string; memberNo?: string } | null;
  reviewNote?: string;
  reviewedAt?: string;
  reviewedBy?: string;
  createdAt?: string;
  [key: string]: unknown;
}

const STATUS_BADGE: Record<string, string> = {
  APPROVED: "admin-badge-success",
  REJECTED: "admin-badge-danger",
  UNDER_REVIEW: "admin-badge-warning",
  PENDING: "admin-badge-neutral",
  PAYMENT_PENDING: "admin-badge-warning",
  PAYMENT_REVIEW: "admin-badge-info",
  CANCELLED: "admin-badge-neutral",
};

const PAYMENT_BADGE: Record<string, string> = {
  PAID: "admin-badge-success",
  PENDING: "admin-badge-warning",
  SUBMITTED: "admin-badge-info",
  PROCESSING: "admin-badge-info",
  FAILED: "admin-badge-danger",
  REJECTED: "admin-badge-danger",
  REFUNDED: "admin-badge-neutral",
};

const PURPOSE_LABELS: Record<string, string> = {
  seva: "समाज सेवा",
  dharma: "धर्म एवं संस्कृति संरक्षण",
  youth: "युवा जागरूकता एवं नेतृत्व",
  education: "शिक्षा एवं जागरूकता",
  organization: "संगठन विस्तार",
};

// ---------- Role catalogue with categories ----------
// Each top-level group becomes an <optgroup> in the dropdown.
// Add or rename groups/roles here — the UI picks them up automatically.
const ROLE_CATEGORIES: {
  key: string;
  label: string;
  roles: { value: string; label: string }[];
}[] = [
  {
    key: "membership",
    label: "सदस्यता योजनाएँ / Membership Plans",
    roles: [
      { value: "general-membership", label: "सामान्य सदस्य / General Membership" },
      { value: "active-membership", label: "सक्रिय सदस्य / Active Membership" },
      { value: "lifetime-membership", label: "आजीवन सदस्य / Lifetime Membership" },
    ],
  },
  {
    key: "national",
    label: "राष्ट्रीय / National",
    roles: [
      { value: "national-president", label: "राष्ट्रीय अध्यक्ष" },
      { value: "national-vice-president", label: "राष्ट्रीय उपाध्यक्ष" },
      { value: "national-general-secretary", label: "राष्ट्रीय महामंत्री" },
      { value: "national-executive", label: "राष्ट्रीय कार्यकारिणी सदस्य" },
    ],
  },
  {
    key: "state",
    label: "प्रदेश / State",
    roles: [
      { value: "state-president", label: "प्रदेश अध्यक्ष" },
      { value: "state-vice-president", label: "प्रदेश उपाध्यक्ष" },
      { value: "state-general-secretary", label: "प्रदेश महामंत्री" },
    ],
  },
  {
    key: "district",
    label: "जिला / District",
    roles: [
      { value: "district-president", label: "जिला अध्यक्ष" },
      { value: "district-vice-president", label: "जिला उपाध्यक्ष" },
    ],
  },
  {
    key: "block",
    label: "ब्लॉक / Block",
    roles: [
      { value: "block-president", label: "ब्लॉक अध्यक्ष" },
      { value: "block-vice-president", label: "ब्लॉक उपाध्यक्ष" },
    ],
  },
];

export default function ApplicationsPage() {
  const [rows, setRows] = useState<ApplicationRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [viewing, setViewing] = useState<ApplicationRow | null>(null);
  const [reviewing, setReviewing] = useState<ApplicationRow | null>(null);
  const [reviewBusy, setReviewBusy] = useState(false);
  const [reviewError, setReviewError] = useState("");
  const [markingPaid, setMarkingPaid] = useState(false);

  const [roleSlug, setRoleSlug] = useState<string>("");
  const [reviewNote, setReviewNote] = useState<string>("");

  async function load() {
    setLoading(true);
    setError("");
    try {
      const res = await api.get<{ data: ApplicationRow[] }>("/admin/applications");
      setRows(res.data ?? []);
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Unable to load applications.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  function openReview(row: ApplicationRow) {
    setReviewing(row);
    setRoleSlug("");
    setReviewNote(row.reviewNote ?? "");
    setReviewError("");
  }

  async function submitReview(status: "APPROVED" | "REJECTED" | "UNDER_REVIEW") {
    if (!reviewing) return;
    setReviewBusy(true);
    setReviewError("");
    try {
      const payload: Record<string, unknown> = { status, reviewNote };
      if (status === "APPROVED" && roleSlug) {
        payload.roleSlug = roleSlug;
      }
      await api.patch(`/admin/applications/${reviewing._id}/review`, payload);
      setReviewing(null);
      await load();
    } catch (err) {
      setReviewError(err instanceof ApiError ? err.message : "Review failed.");
    } finally {
      setReviewBusy(false);
    }
  }

  async function markPaymentPaid(app: ApplicationRow) {
    setMarkingPaid(true);
    setReviewError("");
    try {
      // Review only accepts APPROVED/REJECTED/UNDER_REVIEW — payment has its own endpoint
      await api.patch(`/admin/payments/${app._id}/manual-review`, {
        status: "PAID",
      });
      await load();
      // refresh the modal's row
      setReviewing((prev) =>
        prev ? { ...prev, paymentStatus: "PAID" } : prev
      );
    } catch (err) {
      setReviewError(
        err instanceof ApiError ? err.message : "Unable to mark payment paid."
      );
    } finally {
      setMarkingPaid(false);
    }
  }

  const columns: Column<ApplicationRow>[] = [
    { key: "applicationNo", header: "Application ID" },
    {
      key: "fullName",
      header: "Applicant",
      render: (row) => (
        <div>
          <div style={{ fontWeight: 600 }}>{row.fullName}</div>
          <div style={{ fontSize: 11, color: "var(--muted)" }}>{row.email}</div>
        </div>
      ),
    },
    { key: "phone", header: "Phone" },
    {
      key: "planSnapshot",
      header: "Plan",
      render: (row) => (
        <span>
          {row.planSnapshot?.name ?? "—"}
          {row.planSnapshot?.amount != null ? ` · ₹${row.planSnapshot.amount}` : ""}
        </span>
      ),
    },
    {
      key: "paymentStatus",
      header: "Payment",
      render: (row) => (
        <span
          className={`admin-badge ${
            PAYMENT_BADGE[row.paymentStatus] ?? "admin-badge-neutral"
          }`}
        >
          {row.paymentStatus}
        </span>
      ),
    },
    {
      key: "status",
      header: "Status",
      render: (row) => (
        <span
          className={`admin-badge ${
            STATUS_BADGE[row.status] ?? "admin-badge-neutral"
          }`}
        >
          {row.status}
        </span>
      ),
    },
    {
      key: "__actions",
      header: "Actions",
      render: (row) => (
        <div style={{ display: "flex", gap: 6 }}>
          <button
            type="button"
            className="admin-btn admin-btn-outline"
            onClick={() => setViewing(row)}
            title="View full profile"
            style={{ padding: "4px 8px" }}
          >
            <Eye size={14} />
          </button>
          <button
            type="button"
            className="admin-btn admin-btn-accent"
            onClick={() => openReview(row)}
            title="Review"
            style={{ padding: "4px 8px" }}
          >
            <CheckCircle size={14} />
          </button>
        </div>
      ),
    },
  ];

  return (
    <div className="admin-page">
      <PageHeader
        title="Applications"
        description="Review membership applications, verify payment, and assign hierarchy role on approval."
      />

      {error && (
        <p className="admin-form-error" role="alert">
          {error}
        </p>
      )}

      <DataTable columns={columns} rows={rows} loading={loading} />

      {/* ============ FULL PROFILE VIEW MODAL ============ */}
      {viewing && (
        <div
          className="admin-modal-overlay"
          role="dialog"
          aria-modal="true"
          onClick={() => setViewing(null)}
        >
          <div
            className="admin-modal"
            style={{ maxWidth: 720 }}
            onClick={(e) => e.stopPropagation()}
          >
            <div className="admin-modal-header">
              <h2 className="admin-modal-title">Full Profile</h2>
              <button
                type="button"
                className="admin-btn admin-btn-outline"
                onClick={() => setViewing(null)}
              >
                Close
              </button>
            </div>

            <div
              className="admin-modal-body"
              style={{ maxHeight: "75vh", overflowY: "auto" }}
            >
              <div
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                  marginBottom: 16,
                  padding: 12,
                  background: "#f8fafc",
                  borderRadius: 8,
                }}
              >
                <div>
                  <div style={{ fontSize: 11, color: "var(--muted)" }}>Application No</div>
                  <div style={{ fontWeight: 700, fontSize: 16 }}>
                    {viewing.applicationNo}
                  </div>
                </div>
                <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
                  <span
                    className={`admin-badge ${
                      PAYMENT_BADGE[viewing.paymentStatus] ?? "admin-badge-neutral"
                    }`}
                  >
                    Payment: {viewing.paymentStatus}
                  </span>
                  <span
                    className={`admin-badge ${
                      STATUS_BADGE[viewing.status] ?? "admin-badge-neutral"
                    }`}
                  >
                    {viewing.status}
                  </span>
                </div>
              </div>

              {viewing.member && (
                <div
                  style={{
                    marginBottom: 16,
                    padding: "10px 12px",
                    background: "#eff6ff",
                    border: "1px solid #bfdbfe",
                    borderRadius: 8,
                    fontSize: 13,
                    color: "#1e40af",
                  }}
                >
                  <strong>Member account linked.</strong> The member can already
                  log in and see a pending-approval banner. Approving this
                  application unlocks full features.
                </div>
              )}

              <ProfileSection title="व्यक्तिगत जानकारी / Personal">
                <ProfileRow label="पूरा नाम" value={viewing.fullName} />
                <ProfileRow label="पिता / पति का नाम" value={viewing.guardianName} />
                <ProfileRow label="ईमेल" value={viewing.email} />
                <ProfileRow label="मोबाइल नंबर" value={viewing.phone} />
                <ProfileRow label="जन्म तिथि" value={formatDate(viewing.dateOfBirth)} />
                <ProfileRow label="व्यवसाय" value={viewing.occupation} />
                <ProfileRow
                  label="उद्देश्य"
                  value={
                    viewing.purpose
                      ? PURPOSE_LABELS[viewing.purpose] ?? viewing.purpose
                      : undefined
                  }
                />
              </ProfileSection>

              <ProfileSection title="स्थान / Location">
                <ProfileRow label="राज्य" value={viewing.state} />
                <ProfileRow label="जिला" value={viewing.district} />
                <ProfileRow label="ब्लॉक / तहसील" value={viewing.block} />
                <ProfileRow label="पिन कोड" value={viewing.pincode} />
              </ProfileSection>

              <ProfileSection title="सदस्यता योजना / Membership Plan">
                <ProfileRow label="Plan" value={viewing.planSnapshot?.name} />
                <ProfileRow
                  label="Amount"
                  value={
                    viewing.planSnapshot?.amount != null
                      ? `₹${viewing.planSnapshot.amount} ${
                          viewing.planSnapshot.currency ?? "INR"
                        }`
                      : undefined
                  }
                />
                <ProfileRow
                  label="Validity"
                  value={
                    viewing.planSnapshot?.validityDays == null
                      ? "Lifetime"
                      : `${viewing.planSnapshot.validityDays} days`
                  }
                />
              </ProfileSection>

              <ProfileSection title="भुगतान / Payment">
                <ProfileRow label="Payment Method" value={viewing.paymentMethod} />
                <ProfileRow label="Payment Status" value={viewing.paymentStatus} />
                {viewing.paymentProof?.url && (
                  <div style={{ gridColumn: "1 / -1", marginTop: 8 }}>
                    <div
                      style={{
                        fontSize: 12,
                        color: "var(--muted)",
                        marginBottom: 6,
                      }}
                    >
                      Payment Proof
                    </div>
                    <a
                      href={viewing.paymentProof.url}
                      target="_blank"
                      rel="noreferrer"
                    >
                      <img
                        src={viewing.paymentProof.url}
                        alt="Payment proof"
                        style={{
                          maxWidth: "100%",
                          maxHeight: 240,
                          borderRadius: 8,
                          border: "1px solid var(--border)",
                        }}
                      />
                    </a>
                  </div>
                )}
              </ProfileSection>

              {(viewing.reviewNote || viewing.reviewedAt) && (
                <ProfileSection title="समीक्षा / Review">
                  <ProfileRow label="Review Note" value={viewing.reviewNote} />
                  <ProfileRow
                    label="Reviewed At"
                    value={formatDateTime(viewing.reviewedAt)}
                  />
                </ProfileSection>
              )}

              <ProfileSection title="Timestamps">
                <ProfileRow
                  label="Submitted"
                  value={formatDateTime(viewing.createdAt)}
                />
              </ProfileSection>
            </div>

            <div className="admin-modal-footer">
              <button
                type="button"
                className="admin-btn admin-btn-outline"
                onClick={() => setViewing(null)}
              >
                Close
              </button>
              <button
                type="button"
                className="admin-btn admin-btn-accent"
                onClick={() => {
                  const row = viewing;
                  setViewing(null);
                  openReview(row);
                }}
              >
                Review this application
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ============ REVIEW MODAL ============ */}
      {reviewing && (
        <div
          className="admin-modal-overlay"
          role="dialog"
          aria-modal="true"
          onClick={() => setReviewing(null)}
        >
          <div
            className="admin-modal"
            style={{ maxWidth: 560 }}
            onClick={(e) => e.stopPropagation()}
          >
            <div className="admin-modal-header">
              <h2 className="admin-modal-title">Review Application</h2>
              <button
                type="button"
                className="admin-btn admin-btn-outline"
                onClick={() => setReviewing(null)}
              >
                Close
              </button>
            </div>

            <div className="admin-modal-body">
              <p style={{ marginTop: 0 }}>
                <strong>{reviewing.fullName}</strong> — {reviewing.applicationNo}
              </p>
              <p style={{ fontSize: 13, color: "var(--muted)" }}>
                Payment: <strong>{reviewing.paymentStatus}</strong>
              </p>

              {reviewing.paymentStatus !== "PAID" && (
                <div
                  style={{
                    background: "#fef3c7",
                    border: "1px solid #fcd34d",
                    borderRadius: 8,
                    padding: "10px 12px",
                    marginBottom: 12,
                    fontSize: 13,
                    color: "#92400e",
                  }}
                >
                  <div style={{ fontWeight: 700, marginBottom: 6 }}>
                    Payment not verified yet
                  </div>
                  <div style={{ marginBottom: 8 }}>
                    Backend blocks approval until payment is marked{" "}
                    <strong>PAID</strong>.
                  </div>
                  <button
                    type="button"
                    className="admin-btn admin-btn-outline"
                    onClick={() => markPaymentPaid(reviewing)}
                    disabled={markingPaid || reviewBusy}
                  >
                    <CreditCard size={14} style={{ marginRight: 4 }} />
                    {markingPaid ? "Marking…" : "Mark Payment PAID"}
                  </button>
                </div>
              )}

              <div className="admin-form-group">
                <label className="admin-form-label">Review Note</label>
                <textarea
                  className="admin-form-input"
                  rows={2}
                  value={reviewNote}
                  onChange={(e) => setReviewNote(e.target.value)}
                  placeholder="Optional note for the applicant"
                />
              </div>

              {/* Role assignment — grouped by category */}
              <div
                style={{
                  border: "1px solid var(--border)",
                  borderRadius: 8,
                  padding: 12,
                  marginTop: 12,
                  background: "#f8fafc",
                }}
              >
                <div style={{ fontWeight: 600, marginBottom: 8 }}>
                  Role assignment (on approval)
                </div>
                <div className="admin-form-group">
                  <label className="admin-form-label">Role / Category</label>
                  <select
                    className="admin-form-select"
                    value={roleSlug}
                    onChange={(e) => setRoleSlug(e.target.value)}
                  >
                    <option value="">— Optional —</option>
                    {ROLE_CATEGORIES.map((cat) => (
                      <optgroup key={cat.key} label={cat.label}>
                        {cat.roles.map((r) => (
                          <option key={r.value} value={r.value}>
                            {r.label}
                          </option>
                        ))}
                      </optgroup>
                    ))}
                  </select>
                  <div
                    style={{
                      fontSize: 11,
                      color: "var(--muted)",
                      marginTop: 4,
                    }}
                  >
                    Leave as &quot;Optional&quot; to approve without assigning a
                    specific role.
                  </div>
                </div>
              </div>

              {reviewError && (
                <p
                  className="admin-form-error"
                  role="alert"
                  style={{ marginTop: 12 }}
                >
                  {reviewError}
                </p>
              )}
            </div>

            <div className="admin-modal-footer admin-modal-footer-grid">
              <button
                type="button"
                className="admin-btn admin-btn-outline"
                onClick={() => setReviewing(null)}
                disabled={reviewBusy}
              >
                Cancel
              </button>
              <button
                type="button"
                className="admin-btn admin-btn-outline"
                onClick={() => submitReview("UNDER_REVIEW")}
                disabled={reviewBusy}
              >
                Under Review
              </button>
              <button
                type="button"
                className="admin-btn admin-btn-danger"
                onClick={() => submitReview("REJECTED")}
                disabled={reviewBusy}
              >
                <XCircle size={14} />
                Reject
              </button>
              <button
                type="button"
                className="admin-btn admin-btn-accent"
                onClick={() => submitReview("APPROVED")}
                disabled={reviewBusy || reviewing.paymentStatus !== "PAID"}
                title={
                  reviewing.paymentStatus !== "PAID"
                    ? "Mark payment PAID first"
                    : undefined
                }
              >
                <CheckCircle size={14} />
                {reviewBusy ? "Approving…" : "Approve"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

// ---------- Small presentational helpers ----------

function ProfileSection({
  title,
  children,
}: {
  title: string;
  children: React.ReactNode;
}) {
  return (
    <div style={{ marginBottom: 18 }}>
      <h3
        style={{
          fontSize: 13,
          textTransform: "uppercase",
          letterSpacing: "0.04em",
          color: "var(--muted)",
          margin: "0 0 8px",
          borderBottom: "1px solid var(--border)",
          paddingBottom: 6,
        }}
      >
        {title}
      </h3>
      <dl
        style={{
          display: "grid",
          gridTemplateColumns: "160px 1fr",
          gap: "8px 16px",
          margin: 0,
          fontSize: 13,
        }}
      >
        {children}
      </dl>
    </div>
  );
}

function ProfileRow({
  label,
  value,
}: {
  label: string;
  value?: string | null;
}) {
  return (
    <>
      <dt style={{ color: "var(--muted)", fontWeight: 600 }}>{label}</dt>
      <dd style={{ margin: 0 }}>{value || "—"}</dd>
    </>
  );
}

function formatDate(d?: string) {
  if (!d) return undefined;
  const dt = new Date(d);
  if (isNaN(dt.getTime())) return d;
  return dt.toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

function formatDateTime(d?: string) {
  if (!d) return undefined;
  const dt = new Date(d);
  if (isNaN(dt.getTime())) return d;
  return dt.toLocaleString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}
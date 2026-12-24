"use client";

import { useEffect, useState } from "react";
import {
  Plus, CheckCircle, XCircle, Trash2, Pencil, MapPin,
} from "lucide-react";
import PageHeader from "@/components/admin/PageHeader";
import DataTable, { type Column } from "@/components/admin/DataTable";
import { api, ApiError } from "@/lib/api";

interface AppointmentRow extends Record<string, unknown> {
  _id?: string;
  id?: string;
  member?: { _id: string; name: string; memberNo?: string; email?: string; phone?: string; photoUrl?: string };
  role?: string;
  roleHi?: string;
  customRole?: string;
  customRoleHi?: string;
  level?: string;
  levelHi?: string;
  state?: string;
  stateHi?: string;
  district?: string;
  districtHi?: string;
  startDate?: string;
  endDate?: string;
  status?: "PENDING" | "ACTIVE" | "REVOKED" | "EXPIRED";
  note?: string;
  letterNo?: string;
  letterIssuedAt?: string;
  createdAt?: string;
}

interface RoleOption {
  value: string;
  label: string;
  labelHi: string;
}

interface MemberOption {
  _id: string;
  name: string;
  memberNo?: string;
  email?: string;
}

function extractRows(response: any): AppointmentRow[] {
  if (Array.isArray(response?.data)) return response.data;
  if (Array.isArray(response?.data?.items)) return response.data.items;
  if (Array.isArray(response?.data?.appointments)) return response.data.appointments;
  return [];
}

function normalizeMembers(res: any): MemberOption[] {
  const d = res?.data ?? res;
  let list: any[] = [];
  if (Array.isArray(d)) list = d;
  else if (Array.isArray(d?.items)) list = d.items;
  else if (Array.isArray(d?.members)) list = d.members;
  else if (Array.isArray(res?.items)) list = res.items;

  return list
    .map((m: any) => ({
      _id: String(m._id ?? m.id ?? ""),
      name: String(m.name ?? m.fullName ?? "Unnamed"),
      memberNo: m.memberNo ?? m.memberNumber,
      email: m.email,
    }))
    .filter((m) => m._id);
}

function roleDisplay(row: AppointmentRow): { en: string; hi: string } {
  if (row.role === "OTHER") {
    return {
      en: String(row.customRole ?? ""),
      hi: String(row.customRoleHi ?? row.customRole ?? ""),
    };
  }
  return {
    en: String(row.role ?? ""),
    hi: String(row.roleHi ?? row.role ?? ""),
  };
}

const columns: Column<AppointmentRow>[] = [
  {
    key: "member",
    header: "Member",
    render: (row) => {
      const m = row.member;
      if (!m) return "—";
      return (
        <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
          {m.photoUrl && (
            <img
              src={m.photoUrl}
              alt=""
              style={{ width: 32, height: 32, borderRadius: "50%", objectFit: "cover" }}
            />
          )}
          <div>
            <div style={{ fontWeight: 600 }}>{m.name}</div>
            {m.memberNo && (
              <div style={{ fontSize: 11, color: "var(--muted)" }}>{m.memberNo}</div>
            )}
          </div>
        </div>
      );
    },
  },
  {
    key: "role",
    header: "Role",
    render: (row) => {
      const { en, hi } = roleDisplay(row);
      return (
        <div>
          <div>{hi || en || "—"}</div>
          {en && (
            <div style={{ fontSize: 11, color: "var(--muted)" }}>{en}</div>
          )}
          {row.role === "OTHER" && (
            <div style={{ fontSize: 10, color: "var(--muted)" }}>custom</div>
          )}
        </div>
      );
    },
  },
  {
    key: "level",
    header: "Level",
    render: (row) => (
      <span className="admin-badge admin-badge-neutral">
        {String(row.level ?? "—")}
      </span>
    ),
  },
  {
    key: "location",
    header: "Location",
    render: (row) => {
      const parts = [
        row.districtHi || row.district,
        row.stateHi || row.state,
      ].filter(Boolean);
      return (
        <span style={{ display: "flex", alignItems: "center", gap: 4 }}>
          <MapPin size={12} />
          {parts.join(", ") || "—"}
        </span>
      );
    },
  },
  {
    key: "status",
    header: "Status",
    render: (row) => {
      const s = String(row.status ?? "PENDING");
      const cls =
        s === "ACTIVE"
          ? "admin-badge-success"
          : s === "REVOKED" || s === "EXPIRED"
          ? "admin-badge-danger"
          : "admin-badge-warning";
      return <span className={`admin-badge ${cls}`}>{s}</span>;
    },
  },
];

export default function AppointmentsPage() {
  const [rows, setRows] = useState<AppointmentRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [creating, setCreating] = useState(false);
  const [editing, setEditing] = useState<AppointmentRow | null>(null);
  const [busyId, setBusyId] = useState<string | null>(null);

  async function load() {
    setLoading(true);
    setError("");
    try {
      const result = await api.get<unknown>("/admin/appointments");
      setRows(extractRows(result));
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Unable to load appointments.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  async function handleApprove(row: AppointmentRow) {
    const id = String(row._id ?? row.id ?? "");
    if (!id) return;
    setBusyId(id);
    try {
      await api.patch(`/admin/appointments/${id}/approve`, {});
      await load();
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Approve failed.");
    } finally {
      setBusyId(null);
    }
  }

  async function handleRevoke(row: AppointmentRow) {
    const id = String(row._id ?? row.id ?? "");
    if (!id) return;
    const reason = window.prompt("Revocation reason (optional):", "");
    if (reason === null) return;
    setBusyId(id);
    try {
      await api.patch(`/admin/appointments/${id}/revoke`, { reason });
      await load();
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Revoke failed.");
    } finally {
      setBusyId(null);
    }
  }

  async function handleDelete(row: AppointmentRow) {
    const id = String(row._id ?? row.id ?? "");
    if (!id) return;
    if (!window.confirm("Delete this appointment? This cannot be undone.")) return;
    setBusyId(id);
    try {
      await api.delete(`/admin/appointments/${id}`);
      await load();
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Delete failed.");
    } finally {
      setBusyId(null);
    }
  }

  const tableColumns: Column<AppointmentRow>[] = [
    ...columns,
    {
      key: "__actions",
      header: "Actions",
      render: (row) => {
        const id = String(row._id ?? row.id ?? "");
        const busy = busyId === id;
        const isActive = row.status === "ACTIVE";
        const isPending = row.status === "PENDING";

        return (
          <div style={{ display: "flex", gap: 6 }}>
            {isPending && (
              <button
                type="button"
                className="admin-btn admin-btn-success"
                disabled={busy}
                onClick={() => handleApprove(row)}
                title="Approve — unlocks member's ID card and issues letter"
                style={{ padding: "4px 8px", fontSize: 11 }}
              >
                <CheckCircle size={13} /> Approve
              </button>
            )}
            {isActive && (
              <button
                type="button"
                className="admin-btn admin-btn-danger"
                disabled={busy}
                onClick={() => handleRevoke(row)}
                title="Revoke — re-locks the card"
                style={{ padding: "4px 8px", fontSize: 11 }}
              >
                <XCircle size={13} /> Revoke
              </button>
            )}
            <button
              type="button"
              className="admin-btn admin-btn-outline"
              onClick={() => setEditing(row)}
              style={{ padding: "4px 8px" }}
              title="Edit"
            >
              <Pencil size={13} />
            </button>
            <button
              type="button"
              className="admin-btn admin-btn-danger"
              disabled={busy}
              onClick={() => handleDelete(row)}
              style={{ padding: "4px 8px" }}
              title="Delete"
            >
              <Trash2 size={13} />
            </button>
          </div>
        );
      },
    },
  ];

  return (
    <div className="admin-page">
      <PageHeader
        title="Appointments"
        description="Assign roles to members. Approved appointments unlock the member's ID card and generate an appointment letter."
      />

      {error && (
        <p className="admin-form-error" role="alert">
          {error}
        </p>
      )}

      <div className="admin-toolbar" style={{ justifyContent: "flex-end" }}>
        <button
          type="button"
          className="admin-btn admin-btn-accent"
          onClick={() => setCreating(true)}
        >
          <Plus size={14} style={{ marginRight: 6 }} />
          New appointment
        </button>
      </div>

      <DataTable columns={tableColumns} rows={rows} loading={loading} />

      {creating && (
        <AppointmentFormModal
          mode="create"
          onClose={() => setCreating(false)}
          onSaved={async () => {
            setCreating(false);
            await load();
          }}
        />
      )}

      {editing && (
        <AppointmentFormModal
          mode="edit"
          initial={editing}
          onClose={() => setEditing(null)}
          onSaved={async () => {
            setEditing(null);
            await load();
          }}
        />
      )}
    </div>
  );
}

// ---------------------------------------------------------------------------
// Form modal
// ---------------------------------------------------------------------------
function AppointmentFormModal({
  mode,
  initial,
  onClose,
  onSaved,
}: {
  mode: "create" | "edit";
  initial?: AppointmentRow;
  onClose: () => void;
  onSaved: () => void;
}) {
  const [memberId, setMemberId] = useState<string>(
    String((initial as any)?.member?._id ?? "")
  );
  const [role, setRole] = useState(String(initial?.role ?? ""));
  const [roleHi, setRoleHi] = useState(String(initial?.roleHi ?? ""));
  const [customRole, setCustomRole] = useState(String(initial?.customRole ?? ""));
  const [customRoleHi, setCustomRoleHi] = useState(String(initial?.customRoleHi ?? ""));
  const [level, setLevel] = useState(String(initial?.level ?? "District"));
  const [levelHi, setLevelHi] = useState(String(initial?.levelHi ?? ""));
  const [state, setState] = useState(String(initial?.state ?? ""));
  const [stateHi, setStateHi] = useState(String(initial?.stateHi ?? ""));
  const [district, setDistrict] = useState(String(initial?.district ?? ""));
  const [districtHi, setDistrictHi] = useState(String(initial?.districtHi ?? ""));
  const [startDate, setStartDate] = useState(
    initial?.startDate ? new Date(String(initial.startDate)).toISOString().slice(0, 10) : ""
  );
  const [endDate, setEndDate] = useState(
    initial?.endDate ? new Date(String(initial.endDate)).toISOString().slice(0, 10) : ""
  );
  const [note, setNote] = useState(String(initial?.note ?? ""));

  const [roleOptions, setRoleOptions] = useState<RoleOption[]>([]);
  const [members, setMembers] = useState<MemberOption[]>([]);
  const [membersLoading, setMembersLoading] = useState(false);
  const [membersError, setMembersError] = useState<string | null>(null);

  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Load role options (for the dropdown)
  useEffect(() => {
    api
      .get<unknown>("/admin/appointments/roles")
      .then((r: any) => {
        const list = r?.data?.data ?? r?.data ?? [];
        if (Array.isArray(list)) setRoleOptions(list);
      })
      .catch(() => {});
  }, []);

  // Load members — uses api client (Bearer auth) and normalizes every shape
  useEffect(() => {
    if (mode !== "create") return;

    let cancelled = false;
    setMembersLoading(true);
    setMembersError(null);

    api
      .get<unknown>("/admin/members/list")
      .then((res) => {
        if (cancelled) return;
        setMembers(normalizeMembers(res));
      })
      .catch((err) => {
        if (cancelled) return;
        setMembersError(
          err instanceof ApiError ? err.message : "Unable to load members."
        );
      })
      .finally(() => {
        if (!cancelled) setMembersLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [mode]);

  // When a fixed role is picked, sync roleHi to its Hindi label
  useEffect(() => {
    if (role === "OTHER" || !role) return;
    const opt = roleOptions.find((o) => o.value === role);
    if (opt) {
      setRoleHi(opt.labelHi);
    }
  }, [role, roleOptions]);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!memberId && mode === "create") {
      setError("Member is required.");
      return;
    }
    if (!role.trim()) {
      setError("Role is required.");
      return;
    }
    if (role === "OTHER" && !customRole.trim()) {
      setError("Please enter a custom role.");
      return;
    }
    setSaving(true);
    setError(null);

    const selected = roleOptions.find((o) => o.value === role);

    const payload: Record<string, unknown> = {
      role,
      roleHi: role === "OTHER" ? "" : selected?.labelHi || roleHi,
      customRole: role === "OTHER" ? customRole.trim() : undefined,
      customRoleHi:
        role === "OTHER" ? (customRoleHi.trim() || customRole.trim()) : undefined,
      level,
      levelHi,
      state,
      stateHi,
      district,
      districtHi,
      startDate: startDate ? new Date(startDate) : new Date(),
      endDate: endDate ? new Date(endDate) : null,
      note,
    };
    if (mode === "create") payload.member = memberId;

    try {
      if (mode === "create") {
        await api.post("/admin/appointments", payload);
      } else {
        const id = String(initial?._id ?? initial?.id ?? "");
        if (!id) throw new Error("Missing record ID");
        await api.patch(`/admin/appointments/${id}`, payload);
      }
      onSaved();
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Save failed.");
      setSaving(false);
    }
  }

  return (
    <div className="admin-modal-overlay" role="dialog" aria-modal="true">
      <div className="admin-modal" style={{ maxWidth: 720 }}>
        <div className="admin-modal-header">
          <h2 className="admin-modal-title">
            {mode === "create" ? "New appointment" : "Edit appointment"}
          </h2>
        </div>
        <form
          className="admin-modal-body admin-form"
          onSubmit={handleSubmit}
          style={{ maxHeight: "80vh", overflowY: "auto" }}
        >
          {mode === "create" && (
            <div className="admin-form-group">
              <label className="admin-form-label" htmlFor="memberId">
                Member *
              </label>

              {membersLoading && (
                <p className="admin-form-help">Loading members…</p>
              )}
              {membersError && (
                <p className="admin-form-error" role="alert">{membersError}</p>
              )}
              {!membersLoading && !membersError && members.length === 0 && (
                <p className="admin-form-error" role="alert">
                  No members found.
                </p>
              )}

              <select
                id="memberId"
                className="admin-form-select"
                value={memberId}
                onChange={(e) => setMemberId(e.target.value)}
                required
                disabled={membersLoading || members.length === 0}
              >
                <option value="">
                  {members.length === 0
                    ? "— No members available —"
                    : "— Select a member —"}
                </option>
                {members.map((m) => (
                  <option key={m._id} value={m._id}>
                    {m.name}
                    {m.memberNo ? ` (${m.memberNo})` : ""}
                    {m.email ? ` — ${m.email}` : ""}
                  </option>
                ))}
              </select>
            </div>
          )}

          <div className="admin-form-group">
            <label className="admin-form-label" htmlFor="role">
              Role *
            </label>
            <select
              id="role"
              className="admin-form-select"
              value={role}
              onChange={(e) => setRole(e.target.value)}
              required
            >
              <option value="">— Select a role —</option>
              {roleOptions.map((o) => (
                <option key={o.value} value={o.value}>
                  {o.label} — {o.labelHi}
                </option>
              ))}
            </select>
            <p className="admin-form-help">
              Pick a standard role, or choose <strong>Other</strong> to type a custom role.
            </p>
          </div>

          {role === "OTHER" && (
            <>
              <div className="admin-form-group">
                <label className="admin-form-label" htmlFor="customRole">
                  Custom role (English) *
                </label>
                <input
                  id="customRole"
                  className="admin-form-input"
                  value={customRole}
                  onChange={(e) => setCustomRole(e.target.value)}
                  placeholder="e.g. Media In-charge"
                  required
                />
              </div>
              <div className="admin-form-group">
                <label className="admin-form-label" htmlFor="customRoleHi">
                  Custom role (Hindi)
                </label>
                <input
                  id="customRoleHi"
                  className="admin-form-input"
                  value={customRoleHi}
                  onChange={(e) => setCustomRoleHi(e.target.value)}
                  placeholder="e.g. मीडिया प्रभारी"
                />
              </div>
            </>
          )}

          <div className="admin-form-group">
            <label className="admin-form-label" htmlFor="level">
              Level *
            </label>
            <select
              id="level"
              className="admin-form-select"
              value={level}
              onChange={(e) => setLevel(e.target.value)}
              required
            >
              <option value="National">National</option>
              <option value="State">State</option>
              <option value="District">District</option>
              <option value="Block">Block</option>
            </select>
          </div>
          <div className="admin-form-group">
            <label className="admin-form-label" htmlFor="levelHi">
              Level (Hindi)
            </label>
            <input
              id="levelHi"
              className="admin-form-input"
              value={levelHi}
              onChange={(e) => setLevelHi(e.target.value)}
              placeholder="राष्ट्रीय, राज्य, जिला, ब्लॉक"
            />
          </div>

          <div className="admin-form-group">
            <label className="admin-form-label" htmlFor="state">
              State (English)
            </label>
            <input
              id="state"
              className="admin-form-input"
              value={state}
              onChange={(e) => setState(e.target.value)}
              placeholder="Haryana"
            />
          </div>
          <div className="admin-form-group">
            <label className="admin-form-label" htmlFor="stateHi">
              State (Hindi)
            </label>
            <input
              id="stateHi"
              className="admin-form-input"
              value={stateHi}
              onChange={(e) => setStateHi(e.target.value)}
              placeholder="हरियाणा"
            />
          </div>

          <div className="admin-form-group">
            <label className="admin-form-label" htmlFor="district">
              District (English)
            </label>
            <input
              id="district"
              className="admin-form-input"
              value={district}
              onChange={(e) => setDistrict(e.target.value)}
              placeholder="Faridabad"
            />
          </div>
          <div className="admin-form-group">
            <label className="admin-form-label" htmlFor="districtHi">
              District (Hindi)
            </label>
            <input
              id="districtHi"
              className="admin-form-input"
              value={districtHi}
              onChange={(e) => setDistrictHi(e.target.value)}
              placeholder="फरीदाबाद"
            />
          </div>

          <div className="admin-form-group">
            <label className="admin-form-label" htmlFor="startDate">
              Start date
            </label>
            <input
              id="startDate"
              type="date"
              className="admin-form-input"
              value={startDate}
              onChange={(e) => setStartDate(e.target.value)}
            />
          </div>
          <div className="admin-form-group">
            <label className="admin-form-label" htmlFor="endDate">
              End date (leave empty for ongoing)
            </label>
            <input
              id="endDate"
              type="date"
              className="admin-form-input"
              value={endDate}
              onChange={(e) => setEndDate(e.target.value)}
            />
          </div>

          <div className="admin-form-group">
            <label className="admin-form-label" htmlFor="note">
              Note (optional, admin-only)
            </label>
            <textarea
              id="note"
              className="admin-form-textarea"
              value={note}
              onChange={(e) => setNote(e.target.value)}
              style={{ minHeight: 70 }}
            />
          </div>

          {mode === "create" && (
            <p className="admin-form-help">
              The appointment will be created in <strong>PENDING</strong> status.
              Approve it from the list to unlock the member's ID card and issue the
              appointment letter.
            </p>
          )}

          {error && <p className="admin-form-error" role="alert">{error}</p>}

          <div className="admin-modal-footer" style={{ padding: 0 }}>
            <button
              type="button"
              className="admin-btn admin-btn-outline"
              onClick={onClose}
              disabled={saving}
            >
              Cancel
            </button>
            <button
              type="submit"
              className="admin-btn admin-btn-accent"
              disabled={saving}
            >
              {saving ? "Saving…" : mode === "create" ? "Create" : "Save changes"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
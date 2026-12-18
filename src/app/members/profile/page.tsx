"use client";

import { useEffect, useState } from "react";
import { api, ApiError } from "@/lib/api";
import { User, Phone, Mail, MapPin, Save, Upload } from "lucide-react";

interface Profile {
  name: string;
  email: string;
  phone: string;
  district: string;
  state: string;
  designation: string;
  photoUrl?: string;
}

export default function MemberProfilePage() {
  const [profile, setProfile] = useState<Profile | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    api
      .get<{ success: boolean; data: Profile }>("/auth/me")
      .then((res) => {
        if (res?.success && res.data) {
          setProfile({
            name: res.data.name || "",
            email: res.data.email || "",
            phone: res.data.phone || "",
            district: res.data.district || "",
            state: res.data.state || "",
            designation: res.data.designation || "",
            photoUrl: res.data.photoUrl,
          });
        }
      })
      .catch((err) => setError(err?.message || "Failed to load"))
      .finally(() => setLoading(false));
  }, []);

  async function handlePhotoUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 1024 * 1024) {
      setError("Photo must be under 1 MB.");
      return;
    }
    setUploading(true);
    setError(null);
    try {
      const fd = new FormData();
      fd.append("image", file);
      const res = await api.upload<{ success: boolean; data: { url: string; publicId: string } }>(
        "/members/me/upload",
        fd
      );
      if (res?.data?.url) {
        setProfile((p) => (p ? { ...p, photoUrl: res.data.url } : p));
        setMessage("Photo uploaded. Save to apply.");
      }
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Upload failed");
    } finally {
      setUploading(false);
    }
  }

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    if (!profile) return;
    setSaving(true);
    setError(null);
    setMessage(null);
    try {
      await api.patch("/members/me", {
        name: profile.name,
        phone: profile.phone,
        district: profile.district,
        state: profile.state,
        designation: profile.designation,
        photoUrl: profile.photoUrl,
      });
      setMessage("Profile updated successfully.");
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Update failed");
    } finally {
      setSaving(false);
    }
  }

  if (loading) {
    return <p style={{ textAlign: "center", padding: 60 }}>Loading...</p>;
  }
  if (!profile) {
    return <p style={{ textAlign: "center", padding: 60 }}>Profile not found.</p>;
  }

  return (
    <div style={{ maxWidth: 720, margin: "0 auto" }}>
      <h1 style={{ fontSize: 22, color: "#15274B", marginBottom: 24 }}>My Profile</h1>

      {message && (
        <div style={{ background: "#dcfce7", color: "#166534", padding: "10px 14px", borderRadius: 8, marginBottom: 16, fontSize: 13, fontWeight: 600 }}>
          {message}
        </div>
      )}
      {error && (
        <div style={{ background: "#fee2e2", color: "#b91c1c", padding: "10px 14px", borderRadius: 8, marginBottom: 16, fontSize: 13, fontWeight: 600 }}>
          {error}
        </div>
      )}

      <form
        onSubmit={handleSave}
        style={{ background: "#fff", border: "1px solid #e5eaf1", borderRadius: 14, padding: 28, display: "flex", flexDirection: "column", gap: 20 }}
      >
        {/* Photo */}
        <div style={{ display: "flex", alignItems: "center", gap: 20 }}>
          <div
            style={{
              width: 96,
              height: 96,
              borderRadius: "50%",
              background: "#f1f5f9",
              overflow: "hidden",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            {profile.photoUrl ? (
              <img src={profile.photoUrl} alt="" style={{ width: "100%", height: "100%", objectFit: "cover" }} />
            ) : (
              <User size={36} color="#94a3b8" />
            )}
          </div>
          <div>
            <input
              type="file"
              accept="image/*"
              id="photo-upload"
              hidden
              onChange={handlePhotoUpload}
              disabled={uploading}
            />
            <label
              htmlFor="photo-upload"
              style={{
                display: "inline-flex",
                alignItems: "center",
                gap: 8,
                padding: "8px 16px",
                background: "#15274B",
                color: "#fff",
                borderRadius: 8,
                cursor: uploading ? "wait" : "pointer",
                fontSize: 13,
                fontWeight: 700,
              }}
            >
              <Upload size={14} />
              {uploading ? "Uploading..." : "Upload Photo"}
            </label>
            <p style={{ fontSize: 11, color: "#94a3b8", margin: "6px 0 0" }}>
              JPG/PNG, under 1 MB
            </p>
          </div>
        </div>

        <FormField label="Name" icon={<User size={14} />} value={profile.name} onChange={(v) => setProfile({ ...profile, name: v })} required />
        <FormField label="Email (read-only)" icon={<Mail size={14} />} value={profile.email} disabled />
        <FormField label="Phone" icon={<Phone size={14} />} value={profile.phone} onChange={(v) => setProfile({ ...profile, phone: v })} required />
        <FormField label="Designation" icon={<User size={14} />} value={profile.designation} onChange={(v) => setProfile({ ...profile, designation: v })} placeholder="e.g. सदस्य" />
        <FormField label="District" icon={<MapPin size={14} />} value={profile.district} onChange={(v) => setProfile({ ...profile, district: v })} />
        <FormField label="State" icon={<MapPin size={14} />} value={profile.state} onChange={(v) => setProfile({ ...profile, state: v })} />

        <button
          type="submit"
          disabled={saving}
          style={{
            display: "inline-flex",
            alignItems: "center",
            justifyContent: "center",
            gap: 8,
            padding: "12px 20px",
            background: "#E87B27",
            color: "#fff",
            border: 0,
            borderRadius: 10,
            fontSize: 14,
            fontWeight: 700,
            cursor: saving ? "wait" : "pointer",
            opacity: saving ? 0.6 : 1,
            marginTop: 8,
          }}
        >
          <Save size={16} />
          {saving ? "Saving..." : "Save Changes"}
        </button>
      </form>
    </div>
  );
}

function FormField({
  label,
  icon,
  value,
  onChange,
  disabled,
  required,
  placeholder,
}: {
  label: string;
  icon: React.ReactNode;
  value: string;
  onChange?: (v: string) => void;
  disabled?: boolean;
  required?: boolean;
  placeholder?: string;
}) {
  return (
    <div>
      <label style={{ fontSize: 12, fontWeight: 700, color: "#334155", display: "block", marginBottom: 6 }}>
        {label}
        {required && <span style={{ color: "#dc2626" }}> *</span>}
      </label>
      <div style={{ position: "relative" }}>
        <span style={{ position: "absolute", left: 12, top: "50%", transform: "translateY(-50%)", color: "#94a3b8" }}>
          {icon}
        </span>
        <input
          type="text"
          value={value}
          onChange={(e) => onChange?.(e.target.value)}
          disabled={disabled}
          required={required}
          placeholder={placeholder}
          style={{
            width: "100%",
            height: 44,
            padding: "0 12px 0 36px",
            border: "1px solid #dbe2ec",
            borderRadius: 8,
            fontSize: 14,
            outline: "none",
            background: disabled ? "#f8fafc" : "#fff",
            boxSizing: "border-box",
          }}
        />
      </div>
    </div>
  );
}
"use client";
import { useState } from "react";
import { PageHero } from "@/components/providers/PageHero";
import { ContentSection } from "@/components/providers/ContentSection";
import { api, ApiError } from "@/lib/api";

// ---------- Purpose options (single-select via <select>) ----------
const PURPOSE_OPTIONS = [
  { value: "seva",         label: "समाज सेवा" },
  { value: "dharma",       label: "धर्म एवं संस्कृति संरक्षण" },
  { value: "youth",        label: "युवा जागरण एवं नेतृत्व" },
  { value: "education",    label: "शिक्षा एवं जागरूकता" },
  { value: "organization", label: "संगठन विस्तार" },
] as const;

const PERSONAL_FIELDS = [
  { label: "पूरा नाम *", name: "name", type: "text" },
  { label: "पिता / पति का नाम *", name: "guardian", type: "text" },
  { label: "मोबाइल नंबर *", name: "mobile", type: "tel" },
  { label: "जन्म तिथि", name: "dob", type: "date" },
  { label: "राज्य *", name: "state", type: "text" },
  { label: "जिला *", name: "district", type: "text" },
  { label: "ब्लॉक / तहसील", name: "block", type: "text" },
] as const;

interface CreateApplicationResponse {
  success: boolean;
  data?: {
    id: string;
    applicationNo: string;
    plan?: { id: string; slug: string; name: string; amount: number };
  };
  message?: string;
}

export default function JoinUsPage() {
  const [sent, setSent] = useState(false);
  const [applicationNo, setApplicationNo] = useState<string>("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  const [form, setForm] = useState({
    name: "",
    guardian: "",
    mobile: "",
    dob: "",
    state: "",
    district: "",
    block: "",
    pincode: "",
    email: "",
    password: "",
    confirmPassword: "",
    membershipPlanSlug: "",
    occupation: "",
    purpose: "",
    agree: false,
  });

  function set<K extends keyof typeof form>(key: K, value: (typeof form)[K]) {
    setForm((f) => ({ ...f, [key]: value }));
  }

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");

    // --- client-side validation ---
    if (form.password.length < 8) {
      return setError("पासवर्ड कम से कम 8 अक्षरों का होना चाहिए।");
    }
    if (form.password !== form.confirmPassword) {
      return setError("पासवर्ड और पुष्टि पासवर्ड मेल नहीं खाते।");
    }
    if (!form.purpose) {
      return setError("कृपया संगठन से जुड़ने का उद्देश्य चुनें।");
    }
    if (!form.membershipPlanSlug) {
      return setError("कृपया सदस्यता श्रेणी चुनें।");
    }
    if (form.pincode && !/^\d{6}$/.test(form.pincode)) {
      return setError("पिन कोड 6 अंकों का होना चाहिए।");
    }
    if (!form.agree) {
      return setError("कृपया पुष्टि करें कि दी गई जानकारी सही है।");
    }

    setBusy(true);
    try {
      const res = await api.post<CreateApplicationResponse>("/applications", {
        // identity (backend accepts both new + legacy names)
        fullName: form.name,
        guardianName: form.guardian,
        phone: form.mobile,
        dateOfBirth: form.dob || undefined,
        email: form.email,
        password: form.password,

        // location
        state: form.state,
        district: form.district,
        block: form.block,
        pincode: form.pincode || undefined,
        occupation: form.occupation,

        // membership
        membershipPlanSlug: form.membershipPlanSlug,
        purpose: form.purpose,

        // required by controller
        paymentMethod: "MANUAL",
      });

      setApplicationNo(res?.data?.applicationNo ?? "");
      setSent(true);
    } catch (err) {
      if (err instanceof ApiError) {
        setError(err.message);
      } else {
        setError("सबमिशन विफल रहा। कृपया पुनः प्रयास करें।");
      }
    } finally {
      setBusy(false);
    }
  }

  return (
    <>
      <PageHero
        title="सदस्यता एवं पंजीकरण"
        description="सदस्यता आवेदन के लिए अपनी जानकारी प्रस्तुत करें। आवेदन की अंतिम स्वीकृति अधिकृत संगठनात्मक प्रक्रिया के अनुसार होगी।"
      />
      <ContentSection cream>
        <div className="two-col">
          <aside
            className="content-card"
            style={{ background: "var(--navy)", color: "white" }}
          >
            <div className="eyebrow" style={{ color: "#ffc16a" }}>
              JOIN THE ORGANIZATION
            </div>
            <h2 style={{ color: "white" }}>संगठन का हिस्सा बनें</h2>
            <p style={{ color: "#d0d9e5" }}>
              आवेदन की जाँच और स्वीकृति अधिकृत पदाधिकारी द्वारा की जाएगी।
              स्वीकृति के बाद आप इसी ईमेल/पासवर्ड से लॉगिन कर सकेंगे।
            </p>
            <ul style={{ color: "#e8edf4", fontSize: 12 }}>
              <li>व्यक्तिगत जानकारी</li>
              <li>राज्य, जिला और ब्लॉक विवरण</li>
              <li>सदस्यता श्रेणी</li>
              <li>आवेदन की समीक्षा और स्वीकृति</li>
              <li>स्वीकृति के बाद ID कार्ड</li>
            </ul>
          </aside>

          <form className="content-card" onSubmit={onSubmit}>
            <h2>सदस्यता आवेदन फॉर्म</h2>

            {error && (
              <p className="admin-form-error" role="alert">
                {error}
              </p>
            )}

            {/* When submitted successfully, replace the form with the confirmation */}
            {sent ? (
              <div
                style={{
                  border: "1px solid #22c55e",
                  background: "#f0fdf4",
                  borderRadius: 10,
                  padding: 20,
                }}
              >
                <h3 style={{ margin: 0, color: "#166534" }}>
                  ✅ आवेदन सफलतापूर्वक जमा हुआ
                </h3>
                {applicationNo && (
                  <p style={{ margin: "8px 0", fontWeight: 600 }}>
                    आवेदन संख्या: {applicationNo}
                  </p>
                )}
                <p style={{ fontSize: 13, color: "var(--muted)", marginBottom: 12 }}>
                  समीक्षा के बाद आपके ईमेल पर सूचना भेजी जाएगी। स्वीकृति के बाद
                  आप इसी ईमेल/पासवर्ड से लॉगिन कर सकेंगे।
                </p>
                <button
                  type="button"
                  className="btn"
                  onClick={() => {
                    setSent(false);
                    setApplicationNo("");
                    setForm({
                      name: "", guardian: "", mobile: "", dob: "",
                      state: "", district: "", block: "", pincode: "",
                      email: "", password: "", confirmPassword: "",
                      membershipPlanSlug: "", occupation: "", purpose: "",
                      agree: false,
                    });
                  }}
                >
                  नया आवेदन भरें
                </button>
              </div>
            ) : (
              <>
                <div className="form-grid">
                  {PERSONAL_FIELDS.map((f) => (
                    <div className="field" key={f.name}>
                      <label>{f.label}</label>
                      <input
                        name={f.name}
                        type={f.type}
                        value={(form as any)[f.name]}
                        onChange={(e) => set(f.name, e.target.value)}
                        required={f.label.includes("*")}
                      />
                    </div>
                  ))}

                  {/* PIN code — before occupation */}
                  <div className="field">
                    <label>पिन कोड</label>
                    <input
                      value={form.pincode}
                      onChange={(e) => set("pincode", e.target.value)}
                      inputMode="numeric"
                      maxLength={6}
                      placeholder="6 अंकों का पिन कोड"
                    />
                  </div>

                  <div className="field">
                    <label>व्यवसाय</label>
                    <input
                      value={form.occupation}
                      onChange={(e) => set("occupation", e.target.value)}
                    />
                  </div>

                  <div className="field">
                    <label>सदस्यता श्रेणी *</label>
                    <select
                      required
                      value={form.membershipPlanSlug}
                      onChange={(e) => set("membershipPlanSlug", e.target.value)}
                    >
                      <option value="">चुनें</option>
                      <option value="general-membership">सामान्य सदस्य</option>
                      <option value="active-membership">सक्रिय सदस्य</option>
                      <option value="lifetime-membership">आजीवन सदस्य</option>
                    </select>
                  </div>

                  {/* PURPOSE — native select dropdown */}
                  <div className="field full">
                    <label>संगठन से जुड़ने का उद्देश्य *</label>
                    <select
                      required
                      value={form.purpose}
                      onChange={(e) => set("purpose", e.target.value)}
                    >
                      <option value="">उद्देश्य चुनें</option>
                      {PURPOSE_OPTIONS.map((opt) => (
                        <option key={opt.value} value={opt.value}>
                          {opt.label}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <h3 style={{ margin: "24px 0 8px", fontSize: 16 }}>
                  खाता बनाएँ (लॉगिन के लिए)
                </h3>
                <p style={{ fontSize: 12, color: "var(--muted)", marginBottom: 12 }}>
                  स्वीकृति के बाद आप इसी ईमेल और पासवर्ड से सदस्य लॉगिन कर सकेंगे।
                </p>
                <div className="form-grid">
                  <div className="field full">
                    <label>ईमेल *</label>
                    <input
                      type="email"
                      name="email"
                      value={form.email}
                      onChange={(e) => set("email", e.target.value)}
                      required
                      autoComplete="email"
                    />
                  </div>
                  <div className="field">
                    <label>पासवर्ड * (कम से कम 8 अक्षर)</label>
                    <input
                      type="password"
                      name="password"
                      value={form.password}
                      onChange={(e) => set("password", e.target.value)}
                      required
                      minLength={8}
                      autoComplete="new-password"
                    />
                  </div>
                  <div className="field">
                    <label>पासवर्ड की पुष्टि करें *</label>
                    <input
                      type="password"
                      name="confirmPassword"
                      value={form.confirmPassword}
                      onChange={(e) => set("confirmPassword", e.target.value)}
                      required
                      minLength={8}
                      autoComplete="new-password"
                    />
                  </div>
                </div>

                <label
                  className="form-note"
                  style={{ display: "flex", gap: 8, margin: "14px 0" }}
                >
                  <input
                    type="checkbox"
                    required
                    checked={form.agree}
                    onChange={(e) => set("agree", e.target.checked)}
                  />
                  मैं पुष्टि करता/करती हूँ कि दी गई जानकारी सही है।
                </label>

                <button className="btn" type="submit" disabled={busy}>
                  {busy ? "जमा हो रहा है…" : "आवेदन जमा करें →"}
                </button>
              </>
            )}
          </form>
        </div>
      </ContentSection>
    </>
  );
}
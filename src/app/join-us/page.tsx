"use client";
import { useState } from "react";
import { PageHero } from "@/components/providers/PageHero";
import { ContentSection } from "@/components/providers/ContentSection";
export default function JoinUsPage() {
  const [sent, setSent] = useState(false);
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
              स्वीकृति के बाद सदस्यता क्रमांक, पहचान पत्र और संगठनात्मक भूमिका
              आवंटित की जा सकती है।
            </p>
            <ul style={{ color: "#e8edf4", fontSize: 12 }}>
              <li>व्यक्तिगत जानकारी</li>
              <li>राज्य, जिला और ब्लॉक विवरण</li>
              <li>सदस्यता श्रेणी</li>
              <li>आवेदन की समीक्षा और स्वीकृति</li>
              <li>स्वीकृति के बाद ID कार्ड</li>
            </ul>
          </aside>
          <form
            className="content-card"
            onSubmit={(e) => {
              e.preventDefault();
              setSent(true);
            }}
          >
            <h2>सदस्यता आवेदन फॉर्म</h2>
            <div className="form-grid">
              {[
                { label: "पूरा नाम *", name: "name", type: "text" },
                {
                  label: "पिता / पति का नाम *",
                  name: "guardian",
                  type: "text",
                },
                { label: "मोबाइल नंबर *", name: "mobile", type: "tel" },
                { label: "ईमेल", name: "email", type: "email" },
                { label: "जन्म तिथि", name: "dob", type: "date" },
                { label: "राज्य *", name: "state", type: "text" },
                { label: "जिला *", name: "district", type: "text" },
                { label: "ब्लॉक / तहसील", name: "block", type: "text" },
              ].map((f) => (
                <div className="field" key={f.name}>
                  <label>{f.label}</label>
                  <input
                    name={f.name}
                    type={f.type}
                    required={f.label.includes("*")}
                  />
                </div>
              ))}
              <div className="field">
                <label>सदस्यता श्रेणी *</label>
                <select required>
                  <option value="">चुनें</option>
                  <option>सामान्य सदस्य</option>
                  <option>सक्रिय सदस्य</option>
                  <option>आजीवन सदस्य</option>
                </select>
              </div>
              <div className="field">
                <label>व्यवसाय</label>
                <input name="occupation" />
              </div>
              <div className="field full">
                <label>पूरा पता *</label>
                <textarea required />
              </div>
              <div className="field full">
                <label>संगठन से जुड़ने का उद्देश्य</label>
                <textarea />
              </div>
            </div>
            <label
              className="form-note"
              style={{ display: "flex", gap: 8, margin: "14px 0" }}
            >
              <input type="checkbox" required /> मैं पुष्टि करता/करती हूँ कि दी
              गई जानकारी सही है।
            </label>
            <button className="btn" type="submit">
              आवेदन जमा करें →
            </button>
            <p
              className="success-message"
              style={{ display: sent ? "block" : "none" }}
            >
              डेमो फॉर्म सत्यापन सफल। वास्तविक आवेदन जमा करने के लिए API/backend
              integration आवश्यक है।
            </p>
          </form>
        </div>
      </ContentSection>
    </>
  );
}

"use client";
import { useState } from "react";
import { PageHero } from "@/components/providers/PageHero";
import { ContentSection } from "@/components/providers/ContentSection";
export default function ContactPage() {
  const [sent, setSent] = useState(false);
  return (
    <>
      <PageHero
        title="संपर्क करें"
        description="संगठन से संपर्क, सुझाव या सामान्य पूछताछ के लिए संदेश भेजें।"
      />
      <ContentSection>
        <div className="two-col">
          <article className="content-card">
            <h2>संपर्क जानकारी</h2>
            <p>
              <b>कार्यालय:</b> आधिकारिक पता यहाँ जोड़ें
            </p>
            <p>
              <b>फोन:</b> आधिकारिक नंबर यहाँ जोड़ें
            </p>
            <p>
              <b>ईमेल:</b> आधिकारिक ईमेल यहाँ जोड़ें
            </p>
            <p className="form-note">
              प्रकाशित करने से पहले सभी संपर्क विवरण सत्यापित करें।
            </p>
          </article>
          <form
            className="content-card contact-form"
            onSubmit={(e) => {
              e.preventDefault();
              setSent(true);
            }}
          >
            <h2>अपना संदेश भेजें</h2>
            <div className="form-grid">
              <div className="field">
                <label>नाम *</label>
                <input required />
              </div>
              <div className="field">
                <label>मोबाइल / ईमेल *</label>
                <input required />
              </div>
              <div className="field full">
                <label>विषय</label>
                <input />
              </div>
              <div className="field full">
                <label>संदेश *</label>
                <textarea required />
              </div>
            </div>
            <button className="btn" style={{ marginTop: 14 }}>
              संदेश भेजें →
            </button>
            <p
              className="success-message"
              style={{ display: sent ? "block" : "none" }}
            >
              डेमो संदेश सत्यापित। संदेश भेजने के लिए backend integration आवश्यक
              है।
            </p>
          </form>
        </div>
      </ContentSection>
    </>
  );
}

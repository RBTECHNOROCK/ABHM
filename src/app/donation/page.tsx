"use client";

import { PageHero } from "@/components/providers/PageHero";
import { ContentSection } from "@/components/providers/ContentSection";
import { useLanguage } from "@/components/providers/LanguageProvider";
import { ShieldCheck, Building, Smartphone, HeartHandshake } from "lucide-react";

export default function DonationPage() {
  const { locale, t } = useLanguage();

  const uiText = {
    title: t("सहयोग एवं योगदान", "Support & Contribution"),
    desc: t("संगठन के अधिकृत सेवा कार्यों के लिए योगदान संबंधी जानकारी।", "Information regarding contributions for the organization's official service activities."),
    
    // Left Side
    donateTitle: t("योगदान करें", "Make a Contribution"),
    donateDesc: t("दान / योगदान की सुविधा केवल सत्यापित संगठनात्मक बैंक खाते या अधिकृत भुगतान माध्यम के माध्यम से उपलब्ध कराएँ।", "Donations/contributions should only be made through verified organizational bank accounts or official payment methods."),
    note: t("प्रकाशित करने से पहले बैंक खाता, प्राप्तकर्ता का नाम और भुगतान QR को अधिकृत रूप से सत्यापित करें।", "Please verify the bank account, recipient name, and payment QR officially before publishing."),
    
    // Bank Details
    bankTitle: t("बैंक हस्तांतरण", "Bank Transfer"),
    accName: t("खाता नाम", "Account Name"),
    accNo: t("खाता संख्या", "Account Number"),
    ifsc: t("आईएफएससी कोड", "IFSC Code"),
    bankName: t("बैंक का नाम", "Bank Name"),
    
    // Right Side
    qrTitle: t("आधिकारिक भुगतान विवरण", "Official Payment Details"),
    qrDesc: t("UPI के माध्यम से सुरक्षित भुगतान करने के लिए इस QR कोड को स्कैन करें।", "Scan this QR code to make a secure payment via UPI."),
    secureNote: t("100% सुरक्षित और सत्यापित", "100% Secure & Verified"),
  };

  return (
    <>
      <PageHero title={uiText.title} description={uiText.desc} />
      
      <ContentSection cream>
        <div style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(350px, 1fr))",
          gap: "32px",
          maxWidth: "1100px",
          margin: "0 auto"
        }}>
          
          {/* Left Column: Bank Details */}
          <div style={{
            background: "#fff",
            borderRadius: "16px",
            padding: "40px",
            border: "1px solid var(--line)",
            boxShadow: "0 4px 12px rgba(0,0,0,0.03)",
            display: "flex",
            flexDirection: "column"
          }}>
            <div style={{ display: "flex", alignItems: "center", gap: "16px", marginBottom: "24px" }}>
              <div style={{ background: "#fff0e9", color: "var(--orange)", padding: "12px", borderRadius: "12px" }}>
                <HeartHandshake size={28} />
              </div>
              <h2 style={{ fontSize: "24px", fontWeight: 800, color: "var(--navy)", margin: 0 }}>
                {uiText.donateTitle}
              </h2>
            </div>
            
            <p style={{ fontSize: "15px", color: "#64748b", lineHeight: 1.7, marginBottom: "24px" }}>
              {uiText.donateDesc}
            </p>

            <div style={{ 
              background: "#f8fafc", 
              borderRadius: "12px", 
              padding: "24px",
              border: "1px solid var(--line)",
              flex: 1
            }}>
              <h3 style={{ fontSize: "18px", fontWeight: 700, color: "var(--navy)", marginBottom: "20px", display: "flex", alignItems: "center", gap: "8px" }}>
                <Building size={20} /> {uiText.bankTitle}
              </h3>
              
              <div style={{ display: "flex", flexDirection: "column", gap: "16px" }}>
                <div>
                  <span style={{ fontSize: "13px", color: "#64748b", fontWeight: 600 }}>{uiText.accName}</span>
                  <div style={{ fontSize: "16px", fontWeight: 600, color: "var(--navy)" }}>Akhil Bharatiya Hindu Mahasabha</div>
                </div>
                <div>
                  <span style={{ fontSize: "13px", color: "#64748b", fontWeight: 600 }}>{uiText.accNo}</span>
                  <div style={{ fontSize: "16px", fontWeight: 600, color: "var(--navy)" }}>1234 5678 9012 3456</div>
                </div>
                <div>
                  <span style={{ fontSize: "13px", color: "#64748b", fontWeight: 600 }}>{uiText.ifsc}</span>
                  <div style={{ fontSize: "16px", fontWeight: 600, color: "var(--navy)" }}>SBIN0001234</div>
                </div>
                <div>
                  <span style={{ fontSize: "13px", color: "#64748b", fontWeight: 600 }}>{uiText.bankName}</span>
                  <div style={{ fontSize: "16px", fontWeight: 600, color: "var(--navy)" }}>State Bank of India</div>
                </div>
              </div>
            </div>

            <p style={{ fontSize: "13px", color: "#94a3b8", marginTop: "24px", fontStyle: "italic", lineHeight: 1.6 }}>
              * {uiText.note}
            </p>
          </div>

          {/* Right Column: QR Code */}
          <div style={{
            background: "#fff",
            borderRadius: "16px",
            padding: "40px",
            border: "1px solid var(--line)",
            boxShadow: "0 4px 12px rgba(0,0,0,0.03)",
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            textAlign: "center"
          }}>
            <div style={{ background: "#eef2f6", color: "var(--navy)", padding: "12px", borderRadius: "12px", marginBottom: "24px" }}>
              <Smartphone size={28} />
            </div>
            
            <h2 style={{ fontSize: "24px", fontWeight: 800, color: "var(--navy)", marginBottom: "12px" }}>
              {uiText.qrTitle}
            </h2>
            <p style={{ fontSize: "15px", color: "#64748b", marginBottom: "32px", lineHeight: 1.6 }}>
              {uiText.qrDesc}
            </p>

            {/* Dummy QR Image Section */}
            <div style={{
              background: "#fff",
              padding: "16px",
              borderRadius: "20px",
              border: "2px solid var(--line)",
              boxShadow: "0 8px 24px rgba(0,0,0,0.08)",
              marginBottom: "24px",
              position: "relative"
            }}>
              <img 
                src="/images/QR Code_Croped.jpeg" 
                alt="Payment QR Code" 
                style={{ width: "220px", height: "220px", display: "block" }}
              />
              
              {/* Logo overlay in center of QR (Optional decorative) */}
              <div style={{
                position: "absolute",
                top: "50%",
                left: "50%",
                transform: "translate(-50%, -50%)",
                background: "#fff",
                padding: "8px",
                borderRadius: "50%",
                border: "2px solid var(--line)"
              }}>
                <img src="/images/logo/logo_trans.png" alt="Logo" style={{ width: "32px", height: "32px", objectFit: "contain" }} />
              </div>
            </div>

            <div style={{ 
              display: "inline-flex", 
              alignItems: "center", 
              gap: "8px", 
              background: "#ecfdf5", 
              color: "#047857", 
              padding: "8px 16px", 
              borderRadius: "30px",
              fontSize: "14px",
              fontWeight: 600
            }}>
              <ShieldCheck size={18} /> {uiText.secureNote}
            </div>
          </div>

        </div>
      </ContentSection>
    </>
  );
}
"use client";

import { PageHero } from "@/components/providers/PageHero";
import { ContentSection } from "@/components/providers/ContentSection";
import { useLanguage } from "@/components/providers/LanguageProvider";
import { donationDetails } from "@/data/donation";
import {
  ShieldCheck,
  Building,
  Smartphone,
  HeartHandshake,
} from "lucide-react";
import styles from "./Donation.module.css";

export default function DonationPage() {
  const { locale, t } = useLanguage();

  const uiText = {
    title: t("सहयोग एवं योगदान", "Support & Contribution"),
    desc: t(
      "संगठन के अधिकृत सेवा कार्यों के लिए योगदान संबंधी जानकारी।",
      "Information regarding contributions for the organization's official service activities.",
    ),

    donateTitle: t("योगदान करें", "Make a Contribution"),
    donateDesc: t(
      "दान / योगदान की सुविधा केवल सत्यापित संगठनात्मक बैंक खाते या अधिकृत भुगतान माध्यम के माध्यम से उपलब्ध कराएँ।",
      "Donations/contributions should only be made through verified organizational bank accounts or official payment methods.",
    ),
    note: t(
      "प्रकाशित करने से पहले बैंक खाता, प्राप्तकर्ता का नाम और भुगतान QR को अधिकृत रूप से सत्यापित करें।",
      "Please verify the bank account, recipient name, and payment QR officially before publishing.",
    ),

    bankTitle: t("बैंक हस्तांतरण", "Bank Transfer"),
    accName: t("खाता नाम", "Account Name"),
    accNo: t("खाता संख्या", "Account Number"),
    ifsc: t("आईएफएससी कोड", "IFSC Code"),
    bankName: t("बैंक का नाम", "Bank Name"),

    qrTitle: t("आधिकारिक भुगतान विवरण", "Official Payment Details"),
    qrDesc: t(
      "UPI के माध्यम से सुरक्षित भुगतान करने के लिए इस QR कोड को स्कैन करें।",
      "Scan this QR code to make a secure payment via UPI.",
    ),
    secureNote: t("100% सुरक्षित और सत्यापित", "100% Secure & Verified"),
  };

  return (
    <>
      <PageHero title={uiText.title} description={uiText.desc} />

      <ContentSection cream>
        <div className={styles.grid}>
          {/* Left Column: Bank Details */}
          <div className={styles.card}>
            <div className={styles.headerRow}>
              <div className={styles.iconBoxOrange}>
                <HeartHandshake size={28} />
              </div>
              <h2 className={styles.title}>{uiText.donateTitle}</h2>
            </div>

            <p className={styles.description}>{uiText.donateDesc}</p>

            <div className={styles.bankInfoBox}>
              <h3 className={styles.bankTitle}>
                <Building size={20} /> {uiText.bankTitle}
              </h3>

              <div className={styles.detailsList}>
                <div>
                  <span className={styles.label}>{uiText.accName}</span>
                  <div className={styles.value}>
                    {donationDetails.accountName}
                  </div>
                </div>
                <div>
                  <span className={styles.label}>{uiText.accNo}</span>
                  <div className={styles.value}>
                    {donationDetails.accountNumber}
                  </div>
                </div>
                <div>
                  <span className={styles.label}>{uiText.ifsc}</span>
                  <div className={styles.value}>{donationDetails.ifscCode}</div>
                </div>
                <div>
                  <span className={styles.label}>{uiText.bankName}</span>
                  <div className={styles.value}>{donationDetails.bankName}</div>
                </div>
              </div>
            </div>

            <p className={styles.note}>* {uiText.note}</p>
          </div>

          {/* Right Column: QR Code */}
          <div className={styles.cardCenter}>
            <div className={styles.iconBoxNavy}>
              <Smartphone size={28} />
            </div>

            <h2 className={styles.title}>{uiText.qrTitle}</h2>
            <p className={styles.qrDescription}>{uiText.qrDesc}</p>

            <div className={styles.qrWrapper}>
              {/* <img 
                src={donationDetails.qrCodeImage} 
                alt="Payment QR Code" 
                className={styles.qrImage}
                onError={(e) => {
                  e.currentTarget.src = "https://api.qrserver.com/v1/create-qr-code/?size=220x220&data=upi://pay?pa=abhm@upi&pn=AkhilBharatiyaHinduMahasabha";
                }}
              />
              
              <div className={styles.qrLogoOverlay}>
                <img src={donationDetails.logoImage} alt="Logo" className={styles.qrLogo} />
              </div> */}
              <div className="qr-code">
                <img
                  src="/images/QR Code_Croped.jpeg"
                  alt="Donation QR"
                />
              </div>
            </div>

            <div className={styles.secureBadge}>
              <ShieldCheck size={18} /> {uiText.secureNote}
            </div>
          </div>
        </div>
      </ContentSection>
    </>
  );
}

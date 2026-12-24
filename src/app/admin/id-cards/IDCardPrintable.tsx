"use client";

import { useEffect } from "react";

export interface IDCardData {
  id: string;
  cardNo: string;
  name: string;
  designation: string;
  district: string;
  state: string;
  mobile: string;
  issueDate: string;
  validUntil: string;
  photoUrl?: string;
  level?: string;
  isOrgRole: boolean;
}

const CONTACT_NUMBERS = "9410446096 | 9457336010";
const TAGLINE = "धर्मो रक्षति रक्षितः";
const ORG_NAME = "अखिल भारतीय हिन्दू महासभा";
const CARD_TITLE = "पदाधिकारी पहचान पत्र";
const FOOTER_FRONT = "हिन्दू समाज संगठित हो, राष्ट्र सशक्त हो";
const FOOTER_BACK = "जय हिन्द! जय भारत!";

const INSTRUCTIONS = [
  "यह पहचान पत्र संगठन के अधिकृत पदाधिकारी की पहचान हेतु जारी किया गया है।",
  "इस पहचान पत्र का किसी भी प्रकार से दुरुपयोग करना वर्जित है।",
  "पद समाप्त होने अथवा नियुक्ति निरस्त होने पर यह पहचान पत्र अमान्य होगा।",
  "यह पहचान पत्र सरकारी पहचान पत्र नहीं है।",
];

export default function IDCardPrintable({ data }: { data: IDCardData }) {
  useEffect(() => {
    const id = "abhm-idcard-print-css";

    if (document.getElementById(id)) return;

    const style = document.createElement("style");
    style.id = id;

    style.textContent = `
      @media print {
        body * {
          visibility: hidden !important;
        }

        #abhm-idcard-root,
        #abhm-idcard-root * {
          visibility: visible !important;
        }

        #abhm-idcard-root {
          position: absolute;
          left: 0;
          top: 0;
          width: 100%;
          margin: 0;
          padding: 0;
        }

        .admin-modal-overlay {
          position: static !important;
          background: white !important;
          display: block !important;
          padding: 0 !important;
          overflow: visible !important;
        }

        .admin-modal {
          max-width: none !important;
          max-height: none !important;
          overflow: visible !important;
          box-shadow: none !important;
          border: 0 !important;
        }

        .admin-modal-header,
        .admin-modal-footer,
        button {
          display: none !important;
        }

        .admin-modal-body {
          padding: 0 !important;
          background: white !important;
        }

        @page {
          size: A4;
          margin: 10mm;
        }
      }

      #abhm-idcard-root {
        display: flex;
        flex-wrap: wrap;
        gap: 16px;
        justify-content: center;
        align-items: flex-start;
      }

      .abhm-id-card {
        width: 90mm;
        height: 54mm;
        box-sizing: border-box;
        border-radius: 2mm;
        background: #ffffff;
        box-shadow: 0 2mm 6mm rgba(15, 23, 42, 0.15);
        overflow: hidden;
        position: relative;
        font-family: "Noto Sans Devanagari", "Mangal", Arial, sans-serif;
        display: flex;
        flex-direction: column;
        page-break-inside: avoid;
        -webkit-print-color-adjust: exact;
        print-color-adjust: exact;
      }

      /* HEADER */

      .ic-header {
        background: #fff7ed;
        border-bottom: 0.5mm solid #E87B27;
        padding: 1.2mm 2.5mm;
        display: flex;
        align-items: center;
        gap: 2mm;
        min-height: 11mm;
        flex-shrink: 0;
      }

      .ic-logo {
        width: 9mm;
        height: 9mm;
        flex-shrink: 0;
        border-radius: 50%;
        border: 0.4mm solid #E87B27;
        background: #ffffff;
        display: flex;
        align-items: center;
        justify-content: center;
        overflow: hidden;
        color: #E87B27;
        font-weight: 800;
        font-size: 3mm;
        line-height: 1;
      }

      .ic-logo img {
        width: 100%;
        height: 100%;
        object-fit: contain;
      }

      .ic-header-center {
        flex: 1;
        text-align: center;
        line-height: 1.12;
      }

      .ic-tagline {
        font-size: 2mm;
        color: #E87B27;
        font-weight: 600;
        letter-spacing: 0.2px;
      }

      .ic-org-name {
        font-size: 4.2mm;
        font-weight: 800;
        color: #E87B27;
        letter-spacing: 0.2px;
      }

      .ic-card-title {
        font-size: 2.6mm;
        font-weight: 700;
        color: #15274B;
        margin-top: 0.2mm;
      }

      /* MEMBER DETAILS */

      
/* Photo and details section */
.ic-body {
  flex: 0 0 25mm;
  box-sizing: border-box;
  display: flex;
  align-items: flex-start;
  gap: 2.2mm;
  padding: 1.5mm 2.5mm;
  min-height: 25mm;
  overflow: visible;
}

/* Complete portrait photo frame */
.ic-photo-box {
  width: 20mm;
  height: 22mm;
  min-width: 20mm;
  flex: 0 0 20mm;
  box-sizing: border-box;
  border: 0.4mm solid #15274B;
  border-radius: 1mm;
  background: #eef2f7;
  display: flex;
  align-items: center;
  justify-content: center;
  overflow: hidden;
  position: relative;
  margin: 0;
  padding: 0;
}

.ic-photo-box img {
  display: block;
  width: 100%;
  height: 100%;
  object-fit: cover;
  object-position: center top;
  border-radius: 0;
  margin: 0;
  padding: 0;
}

.ic-photo-placeholder {
  width: 100%;
  height: 100%;
  display: flex;
  align-items: center;
  justify-content: center;
  background: #eef2f7;
  color: #94a3b8;
  font-size: 2.2mm;
  font-weight: 600;
}


      .ic-photo-empty {
        width: 100%;
        height: 100%;
        display: flex;
        align-items: center;
        justify-content: center;
        font-size: 2.5mm;
        font-weight: 600;
        color: #94a3b8;
        background: #f1f5f9;
        text-align: center;
      }

      .ic-fields {
        flex: 1;
        display: flex;
        flex-direction: column;
        justify-content: flex-start;
        gap: 0.9mm;
        font-size: 2.4mm;
        color: #0f172a;
        line-height: 1.15;
        min-width: 0;
        overflow: hidden;
      }

      .ic-field-row {
        display: flex;
        align-items: baseline;
        gap: 0.8mm;
        min-width: 0;
      }

      .ic-field-label {
        font-weight: 700;
        color: #15274B;
        white-space: nowrap;
        min-width: 10mm;
        font-size: 2.3mm;
      }

      .ic-field-value {
        flex: 1;
        min-width: 0;
        border-bottom: 0.25mm dotted #94a3b8;
        padding-bottom: 0.3mm;
        font-weight: 600;
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
        font-size: 2.4mm;
      }

      /* CARD BOTTOM META */

      .ic-meta {
        display: flex;
        justify-content: space-between;
        align-items: flex-end;
        padding: 0 2.5mm 1mm;
        font-size: 2.2mm;
        color: #15274B;
        gap: 2mm;
        flex-shrink: 0;
      }

      .ic-meta-left {
        line-height: 1.3;
        min-width: 0;
      }

      .ic-meta-left strong {
        font-weight: 800;
      }

      /* AUTHORITY SIGNATURE AND SEAL */

      .ic-meta-right {
        text-align: center;
        flex-shrink: 0;
        width: 27mm;
        min-width: 27mm;
        display: flex;
        flex-direction: column;
        align-items: center;
        justify-content: flex-end;
      }

      .ic-signature {
        position: relative;
        width: 25mm;
        height: 13mm;
        display: flex;
        align-items: center;
        justify-content: center;
        margin: 0 auto 0.4mm;
        flex-shrink: 0;
      }

      /* Official seal */

      .ic-seal {
        position: absolute;
        width: 12mm;
        height: 12mm;
        left: 1mm;
        top: 0.5mm;
        z-index: 1;
        object-fit: contain;
      }

      /* Authorized signature */

      .ic-sign {
        position: absolute;
        width: 21mm;
        height: 9mm;
        right: 0;
        top: 1.5mm;
        z-index: 2;
        object-fit: contain;
      }

      .ic-meta-right span {
        display: block;
        width: 100%;
        font-size: 1.8mm;
        font-weight: 700;
        color: #15274B;
        white-space: nowrap;
        text-align: center;
        line-height: 1.3;
      }

      /* FOOTER */

      .ic-footer {
        background: #15274B;
        color: #ffffff;
        text-align: center;
        font-size: 2.5mm;
        font-weight: 700;
        padding: 0.9mm 2mm;
        letter-spacing: 0.3px;
        flex-shrink: 0;
      }

      /* BACK SIDE */

      .ic-back-body {
        flex: 1;
        padding: 2mm 3mm;
        display: flex;
        flex-direction: column;
        gap: 1.2mm;
      }

      .ic-back-title {
        font-size: 3mm;
        font-weight: 800;
        color: #15274B;
        border-bottom: 0.4mm solid #E87B27;
        padding-bottom: 0.6mm;
      }

      .ic-instructions {
        margin: 0;
        padding-left: 3.5mm;
        font-size: 2.2mm;
        line-height: 1.35;
        color: #0f172a;
      }

      .ic-instructions li {
        margin-bottom: 0.5mm;
      }

      .ic-back-contact {
        margin-top: auto;
        text-align: center;
        font-size: 2.4mm;
        font-weight: 700;
        color: #15274B;
        line-height: 1.35;
        border-top: 0.3mm dotted #94a3b8;
        padding-top: 1mm;
      }

      @media screen and (max-width: 480px) {
        #abhm-idcard-root {
          justify-content: flex-start;
          overflow-x: auto;
        }

        .abhm-id-card {
          flex-shrink: 0;
        }
      }
    `;

    document.head.appendChild(style);

    return () => {
      // Keep injected styles available for print dialogs.
    };
  }, []);

  return (
    <div id="abhm-idcard-root">
      {/* FRONT SIDE */}

      <div className="abhm-id-card" id="abhm-id-card-front">
        <div className="ic-header">
          <div className="ic-logo">
            <img
              src="/images/logo/logo_trans.png"
              alt="ABHM"
              onError={(e) => {
                e.currentTarget.style.display = "none";
              }}
            />
          </div>

          <div className="ic-header-center">
            <div className="ic-tagline">{TAGLINE}</div>
            <div className="ic-org-name">{ORG_NAME}</div>
            <div className="ic-card-title">{CARD_TITLE}</div>
          </div>

          <div style={{ width: "9mm", flexShrink: 0 }} />
        </div>

        <div className="ic-body">
          <div className="ic-photo-box">
            {data.photoUrl ? (
              <img
                src={data.photoUrl}
                alt={data.name}
                onError={(e) => {
                  const img = e.currentTarget;
                  const parent = img.parentElement;
                  if (parent) {
                    img.style.display = "none";
                    const fallback = document.createElement("div");
                    fallback.className = "ic-photo-empty";
                    fallback.textContent = "फोटो";
                    parent.appendChild(fallback);
                  }
                }}
              />
            ) : (
              <div className="ic-photo-placeholder">फोटो</div>
            )}
          </div>

          <div className="ic-fields">
            <div className="ic-field-row">
              <span className="ic-field-label">नाम :</span>
              <span className="ic-field-value">{data.name}</span>
            </div>

            <div className="ic-field-row">
              <span className="ic-field-label">पद :</span>
              <span className="ic-field-value">{data.designation}</span>
            </div>

            <div className="ic-field-row">
              <span className="ic-field-label">जिला :</span>
              <span className="ic-field-value">{data.district || "—"}</span>
            </div>

            <div className="ic-field-row">
              <span className="ic-field-label">प्रदेश :</span>
              <span className="ic-field-value">{data.state || "—"}</span>
            </div>

            <div className="ic-field-row">
              <span className="ic-field-label">मोबाइल :</span>
              <span className="ic-field-value">{data.mobile || "—"}</span>
            </div>
          </div>
        </div>

        <div className="ic-meta">
          <div className="ic-meta-left">
            <div>
              पहचान पत्र क्र.: <strong>{data.cardNo}</strong>
            </div>

            <div>
              जारी तिथि : {data.issueDate || "—"} &nbsp;|&nbsp; वैधता :{" "}
              {data.validUntil || "—"}
            </div>
          </div>

          {/* AUTHORITY SEAL + SIGNATURE */}

          <div className="ic-meta-right">
            <div className="ic-signature">
              <img
                src="/images/signature/seal.png"
                alt="मुहर"
                className="ic-seal"
                onError={(e) => {
                  e.currentTarget.style.display = "none";
                }}
              />

              <img
                src="/images/signature/signature.png"
                alt="हस्ताक्षर"
                className="ic-sign"
                onError={(e) => {
                  e.currentTarget.style.display = "none";
                }}
              />
            </div>

            <span>अधिकृत हस्ताक्षर</span>
          </div>
        </div>

        <div className="ic-footer">{FOOTER_FRONT}</div>
      </div>

      {/* BACK SIDE */}

      <div className="abhm-id-card" id="abhm-id-card-back">
        <div className="ic-back-body">
          <div className="ic-back-title">महत्वपूर्ण निर्देश</div>

          <ol className="ic-instructions">
            {INSTRUCTIONS.map((text, i) => (
              <li key={i}>{text}</li>
            ))}
          </ol>

          <div className="ic-back-contact">
            <div>{ORG_NAME} • दिल्ली मुख्यालय</div>
            <div>सम्पर्क सूत्र : {CONTACT_NUMBERS}</div>
          </div>
        </div>

        <div className="ic-footer">{FOOTER_BACK}</div>
      </div>
    </div>
  );
}
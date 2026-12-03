"use client";

import { HandCoins, ArrowRight } from "lucide-react";
import { useLanguage } from "@/components/providers/LanguageProvider";

export function DonationCard() {
  const { tr } = useLanguage();

  return (
    <section className="donation-section">
      <div className="container">
        <div className="donation-card">
          <div className="donation-header">
            <HandCoins size={18} /> {tr("donation.card.header")}
          </div>
          <div className="donation-body">
            <div className="qr-code">
              <img
                src="https://api.qrserver.com/v1/create-qr-code/?size=150x150&data=HinduMahasabhaDonation"
                alt="Donation QR"
              />
            </div>
            <div className="bank-details">
              <p>
                <strong>{tr("donation.card.bank")}:</strong> State Bank of India
              </p>
              <p>
                <strong>A/C No:</strong> 123456789012
              </p>
              <p>
                <strong>IFSC:</strong> SBIN0001234
              </p>
              <p>
                <strong>{tr("donation.card.branch")}:</strong> New Delhi
              </p>
            </div>
          </div>
          <div className="donation-footer">
            <a href="/donation" className="btn btn-primary">
              {tr("donation.card.cta")} <ArrowRight size={16} />
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}
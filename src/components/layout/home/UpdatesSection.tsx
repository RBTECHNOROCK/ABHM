"use client";

import { ArrowRight, Bell, Download, FileText, Heart } from "lucide-react";
import Image from "next/image"; // ✅ Import Next Image
import Link from "next/link"; // ✅ Import Next Link
import { useLanguage } from "@/components/providers/LanguageProvider";

export function UpdatesSection() {
  const { tr } = useLanguage();

  return (
    <section className="updates-section section-pad">
      <div className="container updates-grid">
        <div className="notice-panel">
          <div className="panel-heading">
            <h2>
              <Bell size={19} /> {tr("updates.noticeBoard")}
            </h2>
            <Link href="/notices">
              {tr("updates.allNotices")} <ArrowRight size={14} />
            </Link>
          </div>
          <div className="notice-list">
            {[0, 1, 2].map((i) => (
              <Link href="/notices" className="notice-row" key={i}>
                <span className="pdf-icon">
                  <FileText size={18} />
                </span>
                <span className="notice-text">
                  {/* ✅ Fixed: Use titleHi/titleEn directly since your data uses those keys, not .hi/.en */}
                  <strong>{tr(`updates.noticesList.${i}.titleHi`)}</strong>
                  <small>{tr(`updates.noticesList.${i}.category`)}</small>
                </span>
                <time>{tr(`updates.noticesList.${i}.date`)}</time>
                <Download className="download-icon" size={16} />
              </Link>
            ))}
          </div>
          <p className="demo-note">{tr("updates.demoNote")}</p>
        </div>

        <div className="donation-panel">
          <div className="panel-heading">
            <h2>
              <Heart size={19} /> {tr("updates.support")}
            </h2>
          </div>
          <div className="donation-content">
            
            {/* ✅ Replaced placeholder with actual QR Image */}
            <div className="qr-image-wrap">
              <Image
                src="/images/QR Code_Croped.jpeg"
                alt="Donation QR Code"
                width={180}
                height={180}
                className="qr-image"
              />
              <small>{tr("updates.qrPlaceholder")}</small>
            </div>

            <div className="donation-copy">
              <span className="donation-leaf">✦</span>
              <h3>
                {tr("updates.service")}
                <br />
                {tr("updates.strength")}
              </h3>
              <p>{tr("updates.donationDesc")}</p>
              <Link className="btn btn-orange btn-small" href="/donation">
                {tr("updates.contributionDetails")} <ArrowRight size={14} />
              </Link>
            </div>
          </div>
          <p className="demo-note">{tr("updates.paymentNote")}</p>
        </div>
      </div>
    </section>
  );
}
"use client";

import { useState } from "react";
import { MessageCircle, X } from "lucide-react";
import { useLanguage } from "@/components/providers/LanguageProvider";
import styles from "./WhatsAppWidget.module.css";

export default function WhatsAppWidget() {
  const [isOpen, setIsOpen] = useState(false);
  const { tr } = useLanguage();

  const phoneNumber = "919654667173";

  const handleChat = () => {
    const url = `https://wa.me/${phoneNumber}?text=${encodeURIComponent(tr("whatsapp.defaultMessage"))}`;
    window.open(url, "_blank");
  };

  return (
    <div className={styles.widgetContainer}>
      {isOpen && (
        <div className={styles.chatBox}>
          <div className={styles.chatHeader}>
            <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
              <div className={styles.avatar}>
                <img src="/images/logo/logo_trans.png" alt="Logo" style={{ width: "46px", height: "46px", objectFit: "contain" }} />
              </div>
              <div>
                <strong style={{ display: "block", fontSize: "14px", color: "#0f172a" }}>
                  {tr("whatsapp.support")}
                </strong>
                <span style={{ fontSize: "12px", color: "#10b981", display: "flex", alignItems: "center", gap: "4px" }}>
                  <span style={{ width: "8px", height: "8px", background: "#10b981", borderRadius: "50%", display: "inline-block" }}></span>
                  {tr("whatsapp.online")}
                </span>
              </div>
            </div>
            <button onClick={() => setIsOpen(false)} className={styles.closeBtn} aria-label="Close chat">
              <X size={18} />
            </button>
          </div>

          <div className={styles.chatBody}>
            <div className={styles.messageBubble}>
              <p>{tr("whatsapp.greeting")}</p>
              <p>{tr("whatsapp.helpPrompt")}</p>
            </div>
          </div>

          <div className={styles.chatFooter}>
            <button onClick={handleChat} className={styles.startChatBtn}>
              {tr("whatsapp.startChat")}
            </button>
          </div>
        </div>
      )}

      <button onClick={() => setIsOpen(!isOpen)} className={styles.floatingBtn} aria-label="Chat on WhatsApp">
        {isOpen ? <X size={28} /> : <MessageCircle size={32} />}
      </button>
    </div>
  );
}
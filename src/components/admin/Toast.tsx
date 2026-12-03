"use client";
import { useEffect } from "react";

export default function Toast({
  message, tone = "success", onClose,
}: { message: string | null; tone?: "success" | "error"; onClose: () => void }) {
  useEffect(() => {
    if (!message) return;
    const t = setTimeout(onClose, 4000);
    return () => clearTimeout(t);
  }, [message, onClose]);

  if (!message) return null;

  return (
    <div style={{
      position: "fixed", bottom: 24, right: 24, zIndex: 100,
      background: tone === "success" ? "#065f46" : "#991b1b",
      color: "#fff", padding: "12px 18px", borderRadius: 10,
      fontSize: 14, boxShadow: "0 10px 25px rgba(0,0,0,0.15)",
      maxWidth: 360,
    }}>
      {message}
    </div>
  );
}
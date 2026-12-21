"use client";

import { usePathname } from "next/navigation";

// Hide public site chrome (Header, Footer, BackButton, JoinStrip, WhatsApp)
// on these route prefixes. Member portal + admin panel have their own shells.
const HIDDEN_PREFIXES = [
  "/admin",
  "/login",
  "/members/dashboard",
  "/members/profile",
  "/members/appointments",
  "/members/id-card",
  "/members/plans",
  "/members/notices",
];

export default function HideOnAdmin({
  children,
}: {
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const hidden = HIDDEN_PREFIXES.some(
    (p) => pathname === p || pathname.startsWith(p + "/")
  );
  if (hidden) return null;
  return <>{children}</>;
}
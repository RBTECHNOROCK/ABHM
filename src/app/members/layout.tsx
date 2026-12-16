"use client";

import { usePathname } from "next/navigation";
import MemberAuthGuard from "@/components/member/MemberAuthGuard";

export default function MemberLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const pathname = usePathname();

  // /members/login is public — no guard
  if (pathname === "/members/login") {
    return <>{children}</>;
  }

  return <MemberAuthGuard>{children}</MemberAuthGuard>;
}
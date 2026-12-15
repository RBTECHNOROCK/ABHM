"use client";

import IDCardPrintable, {
  type IDCardData,
} from "@/app/admin/id-cards/IDCardPrintable";

// ---------------------------------------------------------------------------
// IdCardMember — the type the member-facing page imports
// ---------------------------------------------------------------------------
export interface IdCardMember {
  memberNo: string;
  name: string;
  email?: string;
  phone?: string;
  state?: string;
  district?: string;
  planName?: string;
  validFrom?: string;
  validUntil?: string | null;
  roleLabel?: string;
  level?: string;
  photoUrl?: string;
}

// ---------------------------------------------------------------------------
// IdCard — default export component
// Wraps IDCardPrintable and maps IdCardMember → IDCardData
// ---------------------------------------------------------------------------
export default function IdCard({ member }: { member: IdCardMember }) {
  const cardData: IDCardData = {
    id: member.memberNo || "",
    cardNo: member.memberNo
      ? `ABHM/BH/${String(member.memberNo).replace(/^ABHM-/, "")}`
      : "ABHM/BH/____",
    name: member.name || "",
    designation: member.roleLabel || "सदस्य",
    district: member.district || "",
    state: member.state || "",
    mobile: member.phone || "",
    issueDate: formatCardDate(member.validFrom),
    validUntil: member.validUntil
      ? formatCardDate(member.validUntil)
      : "आजीवन",
    photoUrl: member.photoUrl,
    level: member.level || "Member",
    isOrgRole: false,
  };

  return <IDCardPrintable data={cardData} />;
}

// ---------------------------------------------------------------------------
// Date helper for card display
// ---------------------------------------------------------------------------
function formatCardDate(d: string | undefined | null): string {
  if (!d) return "";
  const date = new Date(d);
  if (isNaN(date.getTime())) return "";
  return new Intl.DateTimeFormat("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  }).format(date);
}
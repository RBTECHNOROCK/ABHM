export type Locale = "hi" | "en";

export type OrgLevel = "National" | "State" | "District" | "Block";

export interface Notice {
  id: string;
  titleHi: string;
  titleEn: string;
  date: string;
  pdfUrl?: string;
  category: "Notice" | "Circular" | "Event";
}

export interface Highlight {
  icon: string;
  titleHi: string;
  titleEn: string;
  descHi: string;
  descEn: string;
}

export interface GalleryImage {
  id: string;
  src: string;
  captionHi: string;
  captionEn: string;
  album: string;
}

export interface Member {
  id: string;
  name: string;
  district: string;
  level: OrgLevel;
  status: "Approved" | "Pending" | "Under review";
}

export interface NavLink {
  labelHi: string;
  labelEn: string;
  href: string;
}
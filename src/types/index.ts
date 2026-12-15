// ==================== ROLES / ENUMS ====================
export type UserRole = "ADMIN";
export type PlanCode = "GENERAL" | "ACTIVE" | "LIFETIME";
export type ScopeLevel = "NATIONAL" | "STATE" | "DISTRICT" | "BLOCK";
export type ApplicationStatus = "PENDING" | "APPROVED" | "REJECTED";
export type PaymentStatus = "CREATED" | "PAID" | "FAILED" | "WAIVED";
export type MembershipStatus = "ACTIVE" | "INACTIVE" | "EXPIRED";
export type ContactStatus = "NEW" | "IN_PROGRESS" | "RESOLVED";
export type DocumentType = "ID_CARD" | "APPOINTMENT_LETTER";
export type MovementStatus = "UPCOMING" | "ONGOING" | "COMPLETED";

// ==================== USER / AUTH ====================
export interface Scope {
  level: ScopeLevel;
  state?: string | null;
  district?: string | null;
  block?: string | null;
}

export interface User {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  isSuperAdmin: boolean;
  scope: Scope;
  isActive: boolean;
  lastLogin?: string | null;
  createdAt?: string;
}

export interface LoginResponse {
  token: string;
  user: User;
}

// ==================== PLAN ====================
export interface MembershipPlan {
  _id: string;
  code: PlanCode;
  nameEn: string;
  nameHi: string;
  descriptionEn: string;
  descriptionHi: string;
  amount: number;
  durationMonths: number;
  benefitsEn: string[];
  benefitsHi: string[];
  isPopular: boolean;
  isActive: boolean;
  order: number;
  isLifetime?: boolean;
}

// ==================== APPLICATION ====================
export interface MembershipApplication {
  _id: string;
  applicationNumber: string;
  fullName: string;
  email: string;
  phone: string;
  fatherName?: string;
  gender?: "MALE" | "FEMALE" | "OTHER";
  dateOfBirth?: string;
  address?: string;
  desiredDesignation: string;
  photoPath?: string | null;
  planId: string | MembershipPlan;
  planCode: PlanCode;
  amount: number;
  paymentStatus: PaymentStatus;
  razorpayOrderId?: string | null;
  razorpayPaymentId?: string | null;
  paidAt?: string | null;
  scope: Scope;
  status: ApplicationStatus;
  rejectionReason?: string;
  reviewedBy?: string;
  reviewedAt?: string;
  memberId?: string;
  createdAt: string;
  updatedAt: string;
}

// ==================== MEMBER ====================
export interface Member {
  _id: string;
  membershipNumber: string;
  fullName: string;
  email?: string;
  phone: string;
  fatherName?: string;
  gender?: string;
  dateOfBirth?: string;
  address?: string;
  designation: string;
  photoPath?: string | null;
  bloodGroup?: string;
  planCode: PlanCode;
  planName: string;
  membershipStatus: MembershipStatus;
  membershipStartedAt: string;
  membershipExpiresAt: string | null;
  scope: Scope;
  isActive: boolean;
  joinedAt: string;
  createdAt: string;
}

// ==================== NOTICE ====================
export interface Notice {
  _id: string;
  title: string;
  content: string;
  category: string;
  attachmentPath?: string | null;
  isPublished: boolean;
  publishedAt?: string | null;
  createdBy?: string;
  createdAt: string;
}

// ==================== GALLERY ====================
export interface GalleryItem {
  _id: string;
  title: string;
  description?: string;
  imagePath: string;
  album: string;
  isPublished: boolean;
  order: number;
  createdAt: string;
}

// ==================== MOVEMENT ====================
export interface Movement {
  _id: string;
  title: string;
  description?: string;
  location?: string;
  startDate?: string;
  endDate?: string;
  coverImagePath?: string | null;
  status: MovementStatus;
  isPublished: boolean;
  createdAt: string;
}

// ==================== DONATION ====================
export interface Donation {
  _id: string;
  donationNumber: string;
  donorName: string;
  donorEmail?: string;
  donorPhone?: string;
  amount: number;
  currency: string;
  purpose: string;
  status: PaymentStatus;
  razorpayOrderId?: string;
  razorpayPaymentId?: string;
  verifiedAt?: string;
  createdAt: string;
}

// ==================== CONTACT ====================
export interface Contact {
  _id: string;
  name: string;
  email: string;
  phone?: string;
  subject?: string;
  message: string;
  status: ContactStatus;
  resolvedBy?: string;
  resolvedAt?: string;
  createdAt: string;
}

// ==================== DOCUMENT ====================
export interface DocumentRecord {
  _id: string;
  documentNumber: string;
  type: DocumentType;
  memberId: string | Member;
  filePath: string;
  verificationCode?: string;
  verifyUrl?: string;
  designationType?: string;
  tenureStart?: string;
  tenureEnd?: string;
  issuedAt: string;
  createdAt: string;
}

// ==================== AUDIT ====================
export interface AuditLog {
  _id: string;
  userId?: { _id: string; name: string; email: string } | string;
  action: string;
  entity?: string;
  entityId?: string;
  details?: Record<string, any>;
  ip?: string;
  userAgent?: string;
  createdAt: string;
}

// ==================== DASHBOARD ====================
export interface PlanBreakdownItem {
  _id: PlanCode;
  count: number;
}

export interface DashboardStats {
  // whatever your backend returns — do NOT delete existing fields
  totalMembers?: number;
  pendingApplications?: number;
  totalApplications?: number;
  totalRevenue?: number;
  monthlyRevenue?: number;
  totalDonations?: number;
  // these are what RecentApplications / ActivityFeed need:
  recentApplications?: Array<{
    _id: string;
    fullName: string;
    email: string;
    planName?: string;
    status: string;
    createdAt: string;
  }>;
  revenueTrend?: Array<{ month: string; revenue: number; donations: number }>;
  membershipBreakdown?: Array<{ plan: string; count: number }>;
}

// ==================== API WRAPPER ====================
export interface ApiResponse<T> {
  success: boolean;
  message: string;
  data: T;
}

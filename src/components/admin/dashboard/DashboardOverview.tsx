"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  Users,
  ClipboardList,
  BadgeCheck,
  IndianRupee,
  Bell,
  Megaphone,
  RefreshCw,
  TrendingUp,
  AlertTriangle,
} from "lucide-react";

import { api } from "@/lib/api";
import RecentApplications from "./RecentApplications";
import QuickActions from "./QuickActions";
import ActivityFeed from "./ActivityFeed";

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------
interface DashboardStats {
  totalMembers?: number;
  pendingApplications?: number;
  approvedMembers?: number;
  totalDonations?: number;
  publishedNotices?: number;
  activeCampaigns?: number;
}

interface StatItem {
  label: string;
  value: number;
  icon: React.ElementType;
  tone: "navy" | "orange" | "green" | "red";
  hint?: string;
}

interface DashboardBundle {
  stats: DashboardStats;
  recentApplications: any[];
  activity: any[];
}

const CACHE_KEY = "abhm_admin_dashboard_cache_v1";
const CACHE_TTL_MS = 30_000; // 30 seconds — stale-while-revalidate

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------
function readStats(response: any): DashboardStats {
  return response?.data?.stats ?? response?.data ?? response?.stats ?? {};
}

function readList(response: any): any[] {
  if (Array.isArray(response)) return response;
  return response?.data?.applications ?? response?.data ?? response?.applications ?? [];
}

function readActivity(response: any): any[] {
  if (Array.isArray(response)) return response;
  return response?.data?.activities ?? response?.data ?? response?.activities ?? [];
}

function readCache(): { bundle: DashboardBundle; at: number } | null {
  try {
    const raw = sessionStorage.getItem(CACHE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (!parsed?.bundle || !parsed?.at) return null;
    return parsed;
  } catch {
    return null;
  }
}

function writeCache(bundle: DashboardBundle) {
  try {
    sessionStorage.setItem(CACHE_KEY, JSON.stringify({ bundle, at: Date.now() }));
  } catch {
    // quota / private mode — ignore
  }
}

// ---------------------------------------------------------------------------
// Component
// ---------------------------------------------------------------------------
export default function DashboardOverview() {
  const [stats, setStats] = useState<DashboardStats>({});
  const [recentApplications, setRecentApplications] = useState<any[]>([]);
  const [activity, setActivity] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState("");
  const [lastFetchedAt, setLastFetchedAt] = useState<number | null>(null);

  const didInit = useRef(false);

  // ── Core fetcher — runs all 3 endpoints in parallel ─────────────────────
  const fetchAll = useCallback(async (opts: { force?: boolean } = {}) => {
    const { force } = opts;

    // Cache hit?
    if (!force) {
      const cached = readCache();
      if (cached && Date.now() - cached.at < CACHE_TTL_MS) {
        setStats(cached.bundle.stats);
        setRecentApplications(cached.bundle.recentApplications);
        setActivity(cached.bundle.activity);
        setLastFetchedAt(cached.at);
        setLoading(false);
        // Revalidate silently in the background
        void fetchAll({ force: true });
        return;
      }
    }

    setError("");
    if (!didInit.current) setLoading(true);
    else setRefreshing(true);

    try {
      const [statsRes, appsRes, activityRes] = await Promise.allSettled([
        api.get<unknown>("/admin/dashboard"),
        api.get<unknown>("/admin/applications?limit=10"),
        api.get<unknown>("/admin/applications?limit=20&sortBy=updatedAt"),
      ]);

      const nextStats =
        statsRes.status === "fulfilled" ? readStats(statsRes.value) : {};
      const nextApps =
        appsRes.status === "fulfilled" ? readList(appsRes.value) : [];
      const nextActivity =
        activityRes.status === "fulfilled" ? readActivity(activityRes.value) : [];

      setStats(nextStats);
      setRecentApplications(nextApps);
      setActivity(nextActivity);
      setLastFetchedAt(Date.now());

      const bundle: DashboardBundle = {
        stats: nextStats,
        recentApplications: nextApps,
        activity: nextActivity,
      };
      writeCache(bundle);

      // If stats failed but list succeeded, still show partial data
      if (statsRes.status === "rejected") {
        const msg =
          (statsRes.reason as any)?.message || "Unable to load dashboard statistics.";
        setError(msg);
      }
    } catch (err: any) {
      setError(err?.message || "Unable to load dashboard data.");
    } finally {
      setLoading(false);
      setRefreshing(false);
      didInit.current = true;
    }
  }, []);

  // Initial load
  useEffect(() => {
    void fetchAll({ force: false });
  }, [fetchAll]);

  // ── Manual refresh — no full page reload ────────────────────────────────
  const handleRefresh = useCallback(() => {
    void fetchAll({ force: true });
  }, [fetchAll]);

  // ── Memoized cards — only recompute when stats change ──────────────────
  const cards: StatItem[] = useMemo(
    () => [
      {
        label: "Total Members",
        value: stats.totalMembers ?? 0,
        icon: Users,
        tone: "navy",
        hint: "Registered members",
      },
      {
        label: "Pending Applications",
        value: stats.pendingApplications ?? 0,
        icon: ClipboardList,
        tone: "orange",
        hint: "Awaiting review",
      },
      {
        label: "Approved Members",
        value: stats.approvedMembers ?? 0,
        icon: BadgeCheck,
        tone: "green",
        hint: "Verified",
      },
      {
        label: "Total Donations",
        value: stats.totalDonations ?? 0,
        icon: IndianRupee,
        tone: "orange",
        hint: "₹ received",
      },
      {
        label: "Published Notices",
        value: stats.publishedNotices ?? 0,
        icon: Bell,
        tone: "navy",
        hint: "Live on site",
      },
      {
        label: "Active Campaigns",
        value: stats.activeCampaigns ?? 0,
        icon: Megaphone,
        tone: "green",
        hint: "Running now",
      },
    ],
    [stats]
  );

  const ToneStyles: Record<StatItem["tone"], { bg: string; color: string }> = {
    navy: { bg: "#eef3fb", color: "#15274B" },
    orange: { bg: "#fff0e2", color: "#E87B27" },
    green: { bg: "#dcfce7", color: "#15803d" },
    red: { bg: "#fee2e2", color: "#dc2626" },
  };

  return (
    <div className="admin-page">
      {/* PAGE HEADER */}
      <div className="admin-page-header">
        <div>
          <div className="admin-breadcrumb">
            <span>Administration</span>
            <span>/</span>
            <span>Dashboard</span>
          </div>

          <h1 className="admin-page-title">Dashboard Overview</h1>

          <p className="admin-page-description">
            Monitor membership, applications and organization activities from one place.
          </p>
        </div>

        <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
          {lastFetchedAt && (
            <span style={{ fontSize: 11.5, color: "#64748b", fontWeight: 600 }}>
              Updated {new Date(lastFetchedAt).toLocaleTimeString("en-IN")}
            </span>
          )}
          <button
            type="button"
            className="admin-btn admin-btn-outline"
            onClick={handleRefresh}
            disabled={refreshing || loading}
            style={{ display: "inline-flex", alignItems: "center", gap: 6 }}
          >
            <RefreshCw
              size={14}
              style={{
                animation: refreshing ? "abhm-spin 0.8s linear infinite" : "none",
              }}
            />
            {refreshing ? "Refreshing..." : "Refresh"}
          </button>
        </div>
      </div>

      {/* ERROR */}
      {error && (
        <div className="admin-toast admin-toast-error" role="alert">
          <AlertTriangle size={14} style={{ marginRight: 6, verticalAlign: -2 }} />
          {error}
        </div>
      )}

      {/* SKELETON / STATS */}
      {loading ? (
        <div className="admin-stats-grid">
          {Array.from({ length: 6 }).map((_, i) => (
            <div
              key={i}
              className="admin-stat-card"
              style={{ height: 120, opacity: 0.6 }}
            >
              <div
                style={{
                  width: "55%",
                  height: 12,
                  background: "#e5eaf1",
                  borderRadius: 6,
                  marginBottom: 14,
                }}
              />
              <div
                style={{
                  width: "35%",
                  height: 24,
                  background: "#e5eaf1",
                  borderRadius: 6,
                }}
              />
            </div>
          ))}
        </div>
      ) : (
        <div className="admin-stats-grid">
          {cards.map((card) => {
            const Icon = card.icon;
            const tone = ToneStyles[card.tone];

            return (
              <div
                className="admin-stat-card"
                key={card.label}
                style={{ transition: "transform 0.15s ease, box-shadow 0.15s ease" }}
              >
                <div className="admin-stat-top">
                  <span className="admin-stat-label">{card.label}</span>
                  <div
                    className="admin-stat-icon"
                    style={{ background: tone.bg, color: tone.color }}
                  >
                    <Icon size={20} />
                  </div>
                </div>
                <div className="admin-stat-value">
                  {card.label === "Total Donations"
                    ? `₹${card.value.toLocaleString("en-IN")}`
                    : card.value.toLocaleString("en-IN")}
                </div>
                {card.hint && (
                  <div
                    style={{
                      fontSize: 11,
                      color: "#94a3b8",
                      fontWeight: 600,
                      marginTop: 2,
                      display: "flex",
                      alignItems: "center",
                      gap: 4,
                    }}
                  >
                    <TrendingUp size={11} />
                    {card.hint}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}

      {/* DASHBOARD CONTENT — parallel data passed as props */}
      <div className="admin-dashboard-grid">
        <div className="admin-dashboard-column">
          <RecentApplications data={recentApplications} />
        </div>

        <div className="admin-dashboard-column">
          <QuickActions />
          <ActivityFeed data={activity} />
        </div>
      </div>

      <style jsx>{`
        @keyframes abhm-spin {
          to {
            transform: rotate(360deg);
          }
        }
      `}</style>
    </div>
  );
}
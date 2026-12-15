
"use client";

import { useEffect, useState } from "react";
import {
  Users,
  ClipboardList,
  BadgeCheck,
  IndianRupee,
  Bell,
  Megaphone,
} from "lucide-react";

import { api } from "@/lib/api";
import RecentApplications from "./RecentApplications";
import QuickActions from "./QuickActions";
import ActivityFeed from "./ActivityFeed";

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
}

function readStats(response: any): DashboardStats {
  return (
    response?.data?.stats ??
    response?.data ??
    response?.stats ??
    {}
  );
}

export default function DashboardOverview() {
  const [stats, setStats] = useState<DashboardStats>({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;

    api
      .get<unknown>("/admin/dashboard")
      .then((response) => {
        if (active) {
          setStats(readStats(response));
        }
      })
      .catch((err) => {
        if (active) {
          setError(
            err.message || "Unable to load dashboard statistics."
          );
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  const cards: StatItem[] = [
    {
      label: "Total Members",
      value: stats.totalMembers ?? 0,
      icon: Users,
    },
    {
      label: "Pending Applications",
      value: stats.pendingApplications ?? 0,
      icon: ClipboardList,
    },
    {
      label: "Approved Members",
      value: stats.approvedMembers ?? 0,
      icon: BadgeCheck,
    },
    {
      label: "Total Donations",
      value: stats.totalDonations ?? 0,
      icon: IndianRupee,
    },
    {
      label: "Published Notices",
      value: stats.publishedNotices ?? 0,
      icon: Bell,
    },
    {
      label: "Active Campaigns",
      value: stats.activeCampaigns ?? 0,
      icon: Megaphone,
    },
  ];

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

          <h1 className="admin-page-title">
            Dashboard Overview
          </h1>

          <p className="admin-page-description">
            Monitor membership, applications and organization
            activities from one place.
          </p>
        </div>

        <button
          type="button"
          className="admin-btn admin-btn-outline"
          onClick={() => window.location.reload()}
        >
          Refresh Dashboard
        </button>
      </div>

      {/* ERROR MESSAGE */}
      {error && (
        <div className="admin-toast admin-toast-error" role="alert">
          {error}
        </div>
      )}

      {/* STATISTICS */}
      {loading ? (
        <div className="admin-card admin-loading-state">
          <div className="admin-spinner" />
          <p>Loading dashboard statistics...</p>
        </div>
      ) : (
        <div className="admin-stats-grid">
          {cards.map((card) => {
            const Icon = card.icon;

            return (
              <div className="admin-stat-card" key={card.label}>
                <div className="admin-stat-top">
                  <span className="admin-stat-label">
                    {card.label}
                  </span>

                  <div className="admin-stat-icon">
                    <Icon size={21} />
                  </div>
                </div>

                <div className="admin-stat-value">
                  {card.value.toLocaleString("en-IN")}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* DASHBOARD CONTENT */}
      <div className="admin-dashboard-grid">

        <div className="admin-dashboard-column">
          <RecentApplications />
        </div>

        <div className="admin-dashboard-column">
          <QuickActions />
          <ActivityFeed />
        </div>

      </div>
    </div>
  );
}

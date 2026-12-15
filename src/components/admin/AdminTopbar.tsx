"use client";

import { useEffect, useState } from "react";
import {
  Menu,
  Bell,
  ChevronDown,
  LogOut,
  UserCircle2,
} from "lucide-react";
import { useRouter } from "next/navigation";
import {
  getCurrentUser,
  logout,
  type SessionUser,
} from "@/lib/auth";

interface AdminTopbarProps {
  onMenuClick: () => void;
}

function AdminTopbar({ onMenuClick }: AdminTopbarProps) {
  const router = useRouter();

  const [user, setUser] = useState<SessionUser | null>(null);
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    let active = true;

    getCurrentUser()
      .then((currentUser) => {
        if (active) setUser(currentUser);
      })
      .catch(() => {
        if (active) setUser(null);
      });

    return () => {
      active = false;
    };
  }, []);

  async function handleLogout() {
    setMenuOpen(false);

    try {
      await logout();
    } catch (error) {
      console.error("Logout failed:", error);
    } finally {
      router.replace("/admin/login");
      router.refresh();
    }
  }

  const initials =
    user?.name?.trim().slice(0, 2).toUpperCase() || "AD";

  return (
    <header className="admin-topbar">
      <div className="admin-topbar-left">
        <button
          type="button"
          onClick={onMenuClick}
          className="admin-menu-toggle"
          aria-label="Open navigation"
        >
          <Menu size={20} />
        </button>

        <div className="admin-topbar-heading">
          <p className="admin-topbar-title">Administration</p>
          <p className="admin-topbar-subtitle">
            Akhil Bharatiya Hindu Mahasabha
          </p>
        </div>
      </div>

      <div className="admin-topbar-right">
        <button
          type="button"
          className="admin-icon-button admin-notification-button"
          aria-label="Notifications"
        >
          <Bell size={18} />
        </button>

        <div className="admin-profile-wrapper">
          <button
            type="button"
            onClick={() => setMenuOpen((value) => !value)}
            className="admin-profile-button"
            aria-expanded={menuOpen}
          >
            <span className="admin-avatar">{initials}</span>

            <span className="admin-profile-info">
              <span className="admin-profile-name">
                {user?.name || "Administrator"}
              </span>
              <span className="admin-profile-role">
                {user?.role || "Admin"}
              </span>
            </span>

            <ChevronDown
              size={15}
              className={`admin-profile-chevron ${
                menuOpen ? "rotated" : ""
              }`}
            />
          </button>

          {menuOpen && (
            <>
              <button
                type="button"
                className="admin-dropdown-dismiss"
                aria-label="Close profile menu"
                onClick={() => setMenuOpen(false)}
              />

              <div className="admin-profile-dropdown">
                <div className="admin-dropdown-user">
                  <span className="admin-dropdown-avatar">
                    <UserCircle2 size={20} />
                  </span>
                  <div>
                    <strong>{user?.name || "Administrator"}</strong>
                    <span>{user?.email || "Admin account"}</span>
                  </div>
                </div>

                <div className="admin-dropdown-divider" />

                <button
                  type="button"
                  onClick={handleLogout}
                  className="admin-logout-button"
                >
                  <LogOut size={17} />
                  Sign out
                </button>
              </div>
            </>
          )}
        </div>
      </div>
    </header>
  );
}

export default AdminTopbar;
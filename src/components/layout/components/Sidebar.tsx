import { useEffect, useState } from "react";
import { NavLink } from "react-router-dom";
import {
  LayoutDashboard,
  ClipboardList,
  ScrollText,
  Settings,
  Users,
  Rss,
  PanelLeftOpen,
  PanelLeftClose,
  ListChecks,
  type LucideIcon,
} from "lucide-react";

import { Tooltip } from "@/components/ui";
import { useAuth } from "@/features/auth";
import { ROLE_CONFIG, type UserRole } from "@/features/auth/roles";

//-----------------------------------------------------------
// TYPES
//-----------------------------------------------------------

export interface SidebarItem {
  key: string;
  label: string;
  icon: LucideIcon;
  path: string;
}

export interface SidebarProps {
  items?: SidebarItem[];
  role?: UserRole;
  collapsed?: boolean;
  onToggle?: () => void;
}

type NavDef = Omit<SidebarItem, "path"> & { to: string };

//-----------------------------------------------------------
// CONSTANTS
//-----------------------------------------------------------

const ANALYST_NAV: NavDef[] = [
  { key: "dashboard",     label: "Dashboard",       icon: LayoutDashboard, to: "dashboard"   },
  { key: "my-pias",       label: "My PIAs",         icon: ClipboardList,   to: "my-pias"     },
  { key: "my-activity",   label: "My Activity",     icon: Rss,             to: "my-activity" },
  { key: "settings",      label: "Settings",        icon: Settings,        to: "settings"    },
];

const REVIEWER_NAV: NavDef[] = [
  { key: "dashboard",    label: "Dashboard",     icon: LayoutDashboard, to: "dashboard"    },
  { key: "review-queue", label: "Review Queue",  icon: ListChecks,      to: "review-queue" },
  { key: "my-activity",  label: "My Activity",   icon: Rss,             to: "my-activity"  },
  { key: "settings",     label: "Settings",      icon: Settings,        to: "settings"     },
];

const ADMIN_NAV: NavDef[] = [
  { key: "dashboard",       label: "Dashboard",        icon: LayoutDashboard, to: "dashboard"      },
  { key: "user-management", label: "User Management", icon: Users,           to: "users-roles"    },
  { key: "review-queue",    label: "Review Queue",     icon: ListChecks,      to: "review-queue"   },
  { key: "pia-management",  label: "PIA Management",   icon: ClipboardList,   to: "pia-management" },
  { key: "activity-log",    label: "Activity Log",     icon: ScrollText,      to: "activity-log"   },
  { key: "settings",        label: "Settings",         icon: Settings,        to: "settings"       },
];

// Reviewer reuses the analyst pages today (same route children in App.tsx)
const NAV_BY_ROLE: Record<UserRole, NavDef[]> = {
  admin: ADMIN_NAV,
  reviewer: REVIEWER_NAV,
  analyst: ANALYST_NAV,
};

function buildItems(role: UserRole): SidebarItem[] {
  const base = ROLE_CONFIG[role].basePath;
  return NAV_BY_ROLE[role].map(({ to, ...rest }) => ({ ...rest, path: `${base}/${to}` }));
}

//-----------------------------------------------------------
// HOOK
//-----------------------------------------------------------

function useIsNarrow(maxWidth = 960) {
  const query = `(max-width: ${maxWidth}px)`;
  const [matches, setMatches] = useState(
    () => typeof window !== "undefined" && window.matchMedia(query).matches,
  );

  useEffect(() => {
    const mql = window.matchMedia(query);
    const onChange = () => setMatches(mql.matches);
    onChange();
    mql.addEventListener("change", onChange);
    return () => mql.removeEventListener("change", onChange);
  }, [query]);

  return matches;
}

//-----------------------------------------------------------
// SIDEBAR
//-----------------------------------------------------------

export default function Sidebar({ items, collapsed = false, onToggle }: SidebarProps) {

  const { user } = useAuth();
  const isNarrow = useIsNarrow();
  const iconOnly = collapsed || isNarrow;

  const role = user?.activeRole ?? null;
  const resolvedItems = items ?? (role ? buildItems(role) : []);

  return (
    <nav
      aria-label="Primary"
      className={`
        h-[calc(100vh-56px)] bg-bg
        border-r border-border
        py-4 px-3
        shrink-0
        flex flex-col overflow-hidden
        transition-[width] duration-200 ease-out
        max-[960px]:w-17 max-[960px]:py-4 max-[960px]:px-2
        ${collapsed ? "w-17" : "w-58"}
      `}
    >
      <div className="flex-1 min-h-0 overflow-y-auto">
        <ul className="list-none flex flex-col gap-1">
          {resolvedItems.map(({ key, label, icon: Icon, path }) => (
            <li key={key}>
              <Tooltip content={label} side="right" delay={150} disabled={!iconOnly} className="flex w-full">
                <NavLink to={path} end aria-label={iconOnly ? label : undefined} className="block w-full">
                  {({ isActive }) => (
                    <div
                      className={`
                        group flex items-center gap-3 h-10
                        px-3 rounded-md
                        no-underline font-body text-sm font-medium
                        transition
                        max-[960px]:justify-center max-[960px]:px-0
                        ${collapsed ? "justify-center px-0" : ""}
                        ${
                          isActive
                            ? "bg-selected text-selected-text font-semibold"
                            : "text-text-secondary hover:bg-surface-2 hover:text-text-primary"
                        }
                      `}
                    >
                      <Icon
                        size={18}
                        strokeWidth={1.9}
                        className={`
                          shrink-0 transition
                          ${isActive ? "text-accent in-data-[theme='light']:text-text-primary" : "text-text-muted group-hover:text-text-primary"}
                        `}
                      />
                      <span className={`max-[960px]:hidden ${collapsed ? "hidden" : ""}`}>
                        {label}
                      </span>
                    </div>
                  )}
                </NavLink>
              </Tooltip>
            </li>
          ))}
        </ul>
      </div>

      {onToggle && (
        <Tooltip content="Expand sidebar" side="right" delay={150} disabled={!collapsed} className="flex w-full max-[960px]:hidden">
          <button
            type="button"
            onClick={onToggle}
            aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
            aria-expanded={!collapsed}
            title={collapsed ? "Expand sidebar" : "Collapse sidebar"}
            className={`
              group flex items-center gap-3 h-10 px-3 rounded-md w-full
              bg-transparent border-none cursor-pointer
              font-body text-sm font-medium text-text-muted
              hover:bg-surface-2 hover:text-text-primary
              transition
              max-[960px]:hidden
              ${collapsed ? "justify-center px-0" : ""}
            `}
          >
            {collapsed ? (
              <PanelLeftOpen size={18} strokeWidth={1.9} className="shrink-0" />
            ) : (
              <PanelLeftClose size={18} strokeWidth={1.9} className="shrink-0" />
            )}
            {!collapsed && <span>Collapse</span>}
          </button>
        </Tooltip>
      )}
    </nav>
  );
}
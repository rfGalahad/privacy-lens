export const ROLES = ["admin", "analyst", "reviewer"] as const;
export type UserRole = (typeof ROLES)[number];


type RoleConfig = {
  basePath: string;
  label: string;
  priority: number;
  source: "staff" | "tenant";
  requiresSubscription: boolean;
  dotClass: string;
  badgeClass: string;
};

export const ROLE_CONFIG: Record<UserRole, RoleConfig> = {
  admin: {
    basePath: "/admin", label: "Admin", priority: 0,
    source: "staff", requiresSubscription: false,
    dotClass: "bg-[#f76f19]",
    badgeClass: "bg-[#f76f19]/15 text-[#f76f19]",
  },
  reviewer: {
    basePath: "/reviewer", label: "Reviewer", priority: 1,
    source: "staff", requiresSubscription: false,
    dotClass: "bg-[#a78bfa]",
    badgeClass: "bg-[#a78bfa]/15 text-[#a78bfa]",
  },
  analyst: {
    basePath: "/analyst", label: "Analyst", priority: 2,
    source: "tenant", requiresSubscription: true,
    dotClass: "bg-[#4f9dff]",
    badgeClass: "bg-[#4f9dff]/15 text-[#4f9dff]",
  },
};

export const roleHome = (role: UserRole) => `${ROLE_CONFIG[role].basePath}/dashboard`;
export const isUserRole = (v: unknown): v is UserRole => ROLES.includes(v as UserRole);

// Non-role destinations
export const AUTH_ROUTES = { 
  noRole: "/subscribe", 
  error: "/auth/error" 
} as const;
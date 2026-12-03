import { useSubscription } from "@/features/subscription/hooks/useSubscription";
import { getPlan } from "@/features/subscription/constants/plans";
import { Link } from "react-router-dom";

//-----------------------------------------------------------
// TYPES
//-----------------------------------------------------------

interface TopbarPlanProps {
  to: string;
}

//-----------------------------------------------------------
// CONSTANTS
//-----------------------------------------------------------

const STATUS_DOT = {
  active: "bg-accent",
  cancelled: "bg-[#f5a623]",
  expired: "bg-[#f76f6f]",
} as const;

const STATUS_TEXT = {
  cancelled: "text-[#f5a623]",
  expired: "text-[#f76f6f]",
} as const;

const STATUS_LABEL = {
  active: "Active",
  cancelled: "Cancelled",
  expired: "Expired",
} as const;

//-----------------------------------------------------------
// COMPONENT
//-----------------------------------------------------------

export default function TopbarPlan({ to }: TopbarPlanProps) {
  
  const { subscription, plan, loading } = useSubscription();

  if (loading) {
    return <div className="h-9 w-28 rounded-full bg-surface-2 animate-pulse" />;
  }

  const status = subscription?.status as keyof typeof STATUS_LABEL | undefined;
  const hasPlan = !!subscription;
  const { label, icon: PlanIcon } = getPlan(plan);
  const displayName = hasPlan ? label : "No plan";

  const attention =
    !hasPlan ? "Choose a plan"
    : status === "expired" ? "Renew"
    : status === "cancelled" ? "Cancelled"
    : null;

  return (
    <Link
      to={to}
      title={`${displayName}${status ? ` · ${STATUS_LABEL[status]}` : ""}`}
      className="
        group flex items-center gap-2 h-9 pl-3 pr-3.5
        rounded-sm border border-border
        no-underline font-body text-xs
        text-text-secondary
        transition-all duration-(--transition)
        hover:bg-surface-2 hover:text-text-primary hover:border-border-2 hover:shadow-sm
        hover:-translate-y-0.5 active:translate-y-0 active:scale-95
        motion-reduce:transition-none motion-reduce:hover:transform-none motion-reduce:active:transform-none
        focus:outline-none focus-visible:ring-2 focus-visible:ring-text-primary focus-visible:ring-offset-2 focus-visible:ring-offset-bg
      "
    >
      <span className="relative shrink-0">
        <PlanIcon size={14} strokeWidth={1.9} className="text-accent in-data-[theme='light']:text-text-primary" />
        {status && (
          <span
            className={`absolute -top-0.5 -right-0.5 w-1.5 h-1.5 rounded-full ring-2 ring-bg ${STATUS_DOT[status]}`}
          />
        )}
      </span>

      <span className="font-medium text-text-primary max-[640px]:hidden">{displayName}</span>

      {attention && (
        <span
          className={`max-[640px]:hidden ${
            status && status !== "active" ? STATUS_TEXT[status as keyof typeof STATUS_TEXT] : "text-text-muted"
          }`}
        >
          · {attention}
        </span>
      )}
    </Link>
  );
}
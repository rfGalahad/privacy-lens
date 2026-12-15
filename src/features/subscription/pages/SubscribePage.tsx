import { useAuth } from "@/features/auth";
import TierCard from "../components/TierCard";
import { useSubscribe } from "../hooks/useSubscribe";

// Enterprise is left out for now
const TIERS = [
  {
    name: "Basic",
    price: "999",
    annualPrice: "9,990",
    description: "Ideal for small businesses conducting their first PIA.",
    features: ["1 Privacy Impact Assessment (PIA) project"],
  },
  {
    name: "Professional",
    price: "2,999",
    annualPrice: "29,990",
    description: "For growing organizations with multiple data processes.",
    features: ["10 Privacy Impact Assessment (PIA) projects", "Risk Dashboard"],
  },
];

export const SubscribePage = () => {
  const { user, logout } = useAuth();
  const { subscribe, pending } = useSubscribe();

  return (
    <main className="relative flex min-h-screen w-full items-center justify-center overflow-hidden bg-cover bg-center p-6 font-body text-text-primary">
      <div className="mx-auto w-full max-w-4xl">
        {/* ACCOUNT BAR */}
        <div className="mb-6 flex items-center justify-end gap-3 text-sm text-[#5B6560]">
          {user?.email && (
            <span>
              Signed in as <span className="font-medium">{user.email}</span>
            </span>
          )}
          <button
            type="button"
            onClick={() => logout()}
            className="cursor-pointer rounded-sm underline underline-offset-2 hover:text-primary focus-visible:outline focus-visible:outline-accent"
          >
            Not you? Sign out
          </button>
        </div>

        {/* HEADING */}
        <div className="mb-8 max-w-3xl">
          <h2 className="text-3xl font-semibold tracking-tight text-primary sm:text-4xl">
            Hi <span className="text-accent">{user?.name}</span>, choose your plan.
          </h2>
          <p className="mt-3 text-base leading-relaxed text-text-secondary">
            Pick the plan that fits your organization's size and compliance needs.
          </p>
        </div>

        {/* TIER CARDS */}
        <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
          {TIERS.map((tier) => (
            <TierCard
              key={tier.name}
              tier={tier}
              disabled={pending !== null}
              pendingBilling={pending?.plan === tier.name ? pending.billing : undefined}
              onSelect={(billing) => subscribe(tier.name, billing)}
            />
          ))}
        </div>
      </div>
    </main>
  );
};
import { useState } from "react";
import { useAuth } from "@/features/auth";
import type { PiaBilling } from "@/lib/supabase/subscriptions";
import TierCard, { type Tier } from "../components/TierCard";
import { useSubscribe } from "../hooks/useSubscribe";

// Enterprise is left out for now
const TIERS: Tier[] = [
  {
    name: "Basic",
    monthlyPrice: 999,
    annualPrice: 9990,
    description: "Ideal for small businesses conducting their first PIA.",
    features: ["1 Privacy Impact Assessment (PIA) project"],
  },
  {
    name: "Professional",
    monthlyPrice: 2999,
    annualPrice: 29990,
    description: "For growing organizations with multiple data processes.",
    features: ["10 Privacy Impact Assessment (PIA) projects", "Risk Dashboard"],
  },
];

const FEATURED_TIER = "Professional";

const BILLING_OPTIONS: { value: PiaBilling; label: string; hint?: string }[] = [
  { value: "monthly", label: "Monthly" },
  { value: "annual", label: "Yearly", hint: "2 months free" },
];

export const SubscribePage = () => {
  
  const { user, logout } = useAuth();
  const { subscribe, pending } = useSubscribe();
  const [billing, setBilling] = useState<PiaBilling>("annual");

  const locked = pending !== null;

  return (
    <main className="relative flex min-h-screen w-full justify-center overflow-hidden bg-cover bg-center px-6 py-10 font-body text-text-primary sm:py-16">
      <div className="mx-auto w-full max-w-4xl">
        {/* ACCOUNT BAR */}
        <div className="mb-10 flex flex-wrap items-center justify-end gap-x-3 gap-y-1 text-sm text-text-secondary">
          {user?.email && (
            <span>
              Signed in as <span className="font-medium text-text-primary">{user.email}</span>
            </span>
          )}
          <button
            type="button"
            onClick={() => logout()}
            className="cursor-pointer rounded-sm underline underline-offset-2 hover:text-primary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
          >
            Not you? Sign out
          </button>
        </div>

        {/* HEADING + BILLING TOGGLE */}
        <div className="mb-10 flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between">
          <div className="max-w-xl">
            <h1 className="text-3xl font-semibold tracking-tight text-primary sm:text-4xl">
              {user?.name ? `${user.name}, choose your plan` : "Choose your plan"}
            </h1>
            <p className="mt-3 text-base leading-relaxed text-text-secondary">
              Pick the plan that fits your organization's size and compliance needs. You can
              switch billing at checkout.
            </p>
          </div>

          <fieldset disabled={locked} className="shrink-0">
            <legend className="sr-only">Billing period</legend>
            <div className="inline-flex rounded-full border-2 border-border bg-surface p-1">
              {BILLING_OPTIONS.map(({ value, label, hint }) => (
                <label key={value} className="relative cursor-pointer">
                  <input
                    type="radio"
                    name="billing"
                    value={value}
                    checked={billing === value}
                    onChange={() => setBilling(value)}
                    className="peer sr-only"
                  />
                  <span
                    className={[
                      "flex items-center gap-2 rounded-full px-4 py-2 text-sm font-semibold",
                      "text-text-secondary transition-colors duration-200",
                      "peer-checked:bg-text-primary peer-checked:text-bg",
                      "peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-accent",
                      "peer-disabled:cursor-not-allowed peer-disabled:opacity-70",
                    ].join(" ")}
                  >
                    {label}
                    {hint && (
                      <span className="rounded-full bg-accent-dim px-2 py-0.5 text-xs font-semibold text-accent">
                        {hint}
                      </span>
                    )}
                  </span>
                </label>
              ))}
            </div>
          </fieldset>
        </div>

        {/* TIER CARDS */}
        <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
          {TIERS.map((tier) => (
            <TierCard
              key={tier.name}
              tier={tier}
              billing={billing}
              featured={tier.name === FEATURED_TIER}
              disabled={locked}
              pending={pending?.plan === tier.name}
              onSelect={() => subscribe(tier.name, billing)}
            />
          ))}
        </div>
      </div>
    </main>
  );
};

export default SubscribePage;
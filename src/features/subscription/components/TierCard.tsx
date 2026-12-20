import { Briefcase, Building2, Check, Loader2, Users } from "lucide-react";
import PDGLogo from "@/assets/logo-pdg-1.png";
import type { PiaBilling } from "@/lib/supabase/subscriptions";

export interface Tier {
  name: string;
  /** Monthly price as a number, e.g. 999 */
  monthlyPrice: number;
  /** Annual price as a number, e.g. 9990 */
  annualPrice: number;
  description: string;
  features: string[];
}

interface TierCardProps {
  tier: Tier;
  billing: PiaBilling;
  currency?: string;
  /** Visually emphasize this card as the recommended plan */
  featured?: boolean;
  /** This card's button is the one currently redirecting */
  pending?: boolean;
  /** Another action is in flight, so every button is locked */
  disabled?: boolean;
  onSelect: () => void;
}

const ICONS: Record<string, typeof Briefcase> = {
  Professional: Users,
  Enterprise: Building2,
};

const fmt = (n: number) => n.toLocaleString("en-PH");

export const TierCard = ({
  tier,
  billing,
  currency = "₱",
  featured = false,
  pending = false,
  disabled = false,
  onSelect,
}: TierCardProps) => {
  const { name, monthlyPrice, annualPrice, description, features } = tier;
  const Icon = ICONS[name] ?? Briefcase;
  const isAnnual = billing === "annual";

  const yearlySavings = monthlyPrice * 12 - annualPrice;
  const headlinePrice = isAnnual ? Math.round(annualPrice / 12) : monthlyPrice;
  const titleId = `tier-${name.toLowerCase()}`;

  return (
    <article
      aria-labelledby={titleId}
      className={[
        "group relative flex h-full flex-col overflow-hidden rounded-xl bg-surface p-7",
        "border-2 transition-[transform,border-color,box-shadow] duration-200 ease-out",
        "hover:-translate-y-1 motion-reduce:transform-none",
        featured
          ? "border-accent shadow-lg"
          : "border-border shadow-sm hover:border-accent/60",
      ].join(" ")}
    >
      {featured && (
        <span className="absolute right-5 top-5 z-10 rounded-full bg-accent px-3 py-1 text-xs font-semibold text-bg">
          Most popular
        </span>
      )}

      {/* HEADER */}
      <header className="mb-6">
        <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-lg bg-accent-dim">
          <Icon size={24} color="var(--color-accent)" aria-hidden="true" />
        </div>
        <h3 id={titleId} className="text-xl font-semibold text-text-primary">
          {name}
        </h3>
        <p className="mt-1 max-w-[34ch] text-sm leading-relaxed text-text-secondary">
          {description}
        </p>
      </header>

      {/* PRICING */}
      <div className="mb-6" aria-live="polite">
        <div className="flex items-baseline gap-1.5">
          <span className="text-4xl font-bold leading-none tracking-tight text-text-primary">
            {currency}
            {fmt(headlinePrice)}
          </span>
          <span className="text-sm font-medium text-text-secondary">/month</span>
        </div>
        <p className="mt-2 min-h-10 text-sm leading-relaxed text-text-secondary sm:min-h-5">
          {isAnnual
            ? `Billed ${currency}${fmt(annualPrice)} yearly. You save ${currency}${fmt(yearlySavings)}.`
            : `Billed monthly. Yearly is ${currency}${fmt(annualPrice)}.`}
        </p>
      </div>

      {/* CTA */}
      <button
        type="button"
        onClick={onSelect}
        disabled={disabled}
        aria-busy={pending}
        aria-label={
          pending
            ? `Redirecting to checkout for ${name}`
            : `Subscribe to ${name}, billed ${isAnnual ? "yearly" : "monthly"}`
        }
        className={[
          "flex w-full items-center justify-center gap-2 rounded-md py-3 text-sm font-semibold",
          "transition-colors duration-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent",
          featured
            ? "bg-text-primary text-bg hover:bg-text-primary/90"
            : "border border-text-primary text-text-primary hover:bg-text-primary hover:text-bg",
          disabled ? "cursor-not-allowed opacity-70" : "cursor-pointer",
        ].join(" ")}
      >
        {pending && <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />}
        {pending ? "Redirecting…" : "Subscribe"}
      </button>

      {/* DIVIDER */}
      <div className="my-6 h-px w-full bg-linear-to-r from-transparent via-border to-transparent" />

      {/* FEATURES */}
      <ul className="z-1 flex flex-col gap-3">
        {features.map((feature) => (
          <li key={feature} className="flex items-start gap-2.5">
            <Check className="mt-0.75 h-4 w-4 shrink-0 text-accent" aria-hidden="true" />
            <span className="text-sm leading-relaxed text-text-primary">{feature}</span>
          </li>
        ))}
      </ul>

      {/* WATERMARK */}
      <img
        src={PDGLogo}
        alt=""
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-20 right-1.25 z-0 h-[60%] w-auto opacity-10 lg:-right-10"
      />
    </article>
  );
};

export default TierCard;
import { Link, useSearchParams } from "react-router-dom";

type PaymentStatus = "success" | "cancelled";

interface PaymentResultPageProps {
  status: PaymentStatus;
  /** Where "Start assessment" and "Try payment again" lead. */
  assessmentPath?: string;
  homePath?: string;
}

const CONTENT = {
  success: {
    title: "Payment received",
    message:
      "Thank you. You can now continue with your Privacy Impact Assessment.",
    state: "Paid",
    primary: "Start assessment",
    tone: "text-success",
    wash: "bg-success-dim",
  },
  cancelled: {
    title: "Payment cancelled",
    message:
      "Checkout closed before payment was completed. You can try again when you’re ready.",
    state: "Not paid",
    primary: "Try payment again",
    tone: "text-warning",
    wash: "bg-warning-dim",
  },
} as const;

const focusRing =
  "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent";

export const PaymentResultPage = ({
  status,
  assessmentPath = "/privacy-impact-assessment",
  homePath = "/",
}: PaymentResultPageProps) => {
  const [params] = useSearchParams();
  const reference = params.get("reference") ?? params.get("session_id");
  const content = CONTENT[status];
  const isSuccess = status === "success";

  return (
    <main className="flex min-h-full items-center justify-center px-4 py-12">
      <section
        key={status}
        aria-labelledby="payment-title"
        className="enter-row w-full max-w-md overflow-hidden rounded-xl border border-border bg-surface shadow-md"
      >
        {/* Status seal on a tinted header */}
        <div className={`flex justify-center px-6 pt-10 pb-8 ${content.wash}`}>
          <div
            className={`enter-pop flex size-24 items-center justify-center rounded-full border-2 border-current bg-surface ${content.tone}`}
            style={{ "--enter-delay": "200ms" } as React.CSSProperties}
          >
            <svg
              viewBox="0 0 48 48"
              className="size-14"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.5"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              {/* Shield: ties the result to privacy */}
              <path d="M24 4 40 10v12c0 11-7 18-16 22C15 40 8 33 8 22V10L24 4Z" />
              {isSuccess ? (
                <path d="m16 23 6 6 11-12" />
              ) : (
                <path d="m18 18 12 12m0-12L18 30" />
              )}
            </svg>
          </div>
        </div>

        <div className="px-6 py-8 text-center sm:px-8">
          <h1
            id="payment-title"
            className="font-display text-3xl font-bold text-text-primary"
          >
            {content.title}
          </h1>
          <p className="mx-auto mt-3 max-w-xs leading-relaxed text-text-secondary">
            {content.message}
          </p>

          <dl className="mt-8 divide-y divide-border border-y border-border text-left text-sm">
            <div className="flex justify-between gap-4 py-3">
              <dt className="text-text-secondary">Service</dt>
              <dd className="text-right font-medium">
                Privacy Impact Assessment
              </dd>
            </div>
            <div className="flex justify-between gap-4 py-3">
              <dt className="text-text-secondary">Payment status</dt>
              <dd className={`font-semibold ${content.tone}`}>
                {content.state}
              </dd>
            </div>
            {reference && (
              <div className="flex justify-between gap-4 py-3">
                <dt className="text-text-secondary">Reference</dt>
                <dd className="min-w-0 font-medium break-all">{reference}</dd>
              </div>
            )}
          </dl>

          <div className="mt-8 flex flex-col gap-3">
            <Link
              to={assessmentPath}
              className={`rounded-md bg-accent px-5 py-3 font-semibold text-[#020d1c] transition-colors hover:bg-accent-hover ${focusRing}`}
            >
              {content.primary}
            </Link>
            <Link
              to={homePath}
              className={`rounded-md border border-border px-5 py-3 font-medium text-text-primary transition-colors hover:bg-hover ${focusRing}`}
            >
              Back to home
            </Link>
          </div>
        </div>
      </section>
    </main>
  );
}

export default PaymentResultPage;
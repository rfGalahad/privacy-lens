import { useMemo } from "react";

type Severity = "info" | "warning" | "error";

interface ErrorContent {
  title: string;
  message: string;
  severity: Severity;
}

interface AuthErrorPageProps {
  code?: string;
  detail?: string;
  onRetry?: () => void;
  signInHref?: string;
  homeHref?: string;
  supportHref?: string;
}

const DEFAULT_ERROR: ErrorContent = {
    title: "Something went wrong signing you in",
    message:
      "We couldn't complete the sign-in. Try again, and contact support if the problem continues.",
    severity: "error",
  };

const ERRORS: Record<string, ErrorContent> = {
  access_denied: {
    title: "Sign-in was cancelled",
    message:
      "You declined access, or your account isn't allowed to use this app. Try again, or use a different account.",
    severity: "warning",
  },
  session_expired: {
    title: "Your session expired",
    message: "For your security, you were signed out. Sign in again to pick up where you left off.",
    severity: "info",
  },
  invalid_state: {
    title: "We couldn't verify that sign-in",
    message:
      "The sign-in request didn't match the one we started, which can happen if you opened it in another tab. Start again from this tab.",
    severity: "error",
  },
  account_not_found: {
    title: "No account for that email",
    message: "We couldn't find an account with that address. Check for typos, or ask an admin for an invite.",
    severity: "warning",
  },
  network_error: {
    title: "We couldn't reach the sign-in service",
    message: "Check your connection and try again. If it keeps happening, the service may be down.",
    severity: "error",
  }
};


export const AuthErrorPage = ({
  code,
  detail,
  onRetry,
  signInHref = "/login",
  homeHref = "/",
}: AuthErrorPageProps) => {

  const { errorCode, errorDetail } = useMemo(() => {
    const params =
      typeof window !== "undefined" ? new URLSearchParams(window.location.search) : new URLSearchParams();
    return {
      errorCode: code ?? params.get("error") ?? "default",
      errorDetail: detail ?? params.get("error_description") ?? "",
    };
  }, [code, detail]);

  const delay = (ms: number) => ({ "--enter-delay": `${ms}ms` }) as React.CSSProperties;
  const content = ERRORS[errorCode] ?? DEFAULT_ERROR;

  const handleRetry = () => {
    if (onRetry) onRetry();
    else window.location.assign(signInHref);
  };

  return (
    <main className="min-h-full flex items-center justify-center bg-bg px-5 py-10 font-body text-text-primary">
      <div className="w-full max-w-md">
        <div className="reveal-scope" data-inview="">
          <h1 className="enter-row mt-6 font-display text-4xl sm:text-5xl font-bold leading-tight text-text-primary text-balance">
            {content.title}
          </h1>

          <p
            className="enter-row mt-4 text-base leading-relaxed text-text-secondary"
            style={delay(80)}
          >
            {content.message}
          </p>

          <div
            className="enter-row mt-8 flex flex-col sm:flex-row gap-3"
            style={delay(160)}
          >
            <button
              type="button"
              onClick={handleRetry}
              className="inline-flex items-center justify-center rounded-md bg-accent px-5 py-3 text-sm font-semibold transition-colors hover:bg-accent-hover focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-focus-ring cursor-pointer"
              style={{ color: "#020d1c" }}
            >
              Try again
            </button>
            <a
              href={homeHref}
              className="inline-flex items-center justify-center rounded-md border border-border bg-surface px-5 py-3 text-sm font-medium text-text-primary transition-colors hover:bg-hover hover:border-input-border-hover focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-focus-ring"
            >
              Go to home page
            </a>
          </div>

          {errorDetail && (
            <details
              className="enter-row-fade mt-8 rounded-md border border-border bg-surface text-sm"
              style={delay(240)}
            >
              <summary className="cursor-pointer select-none px-4 py-3 text-text-secondary hover:text-text-primary focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-focus-ring rounded-md">
                Technical details
              </summary>
              <div className="border-t border-border px-4 py-3 text-text-muted">
                <p className="wrap-break-word">{errorDetail}</p>
                <p className="mt-2">
                  Code: <code className="text-text-secondary">{errorCode}</code>
                </p>
              </div>
            </details>
          )}
        </div>
      </div>
    </main>
  );
}

export default AuthErrorPage;
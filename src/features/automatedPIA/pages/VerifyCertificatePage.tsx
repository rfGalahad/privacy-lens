import { useParams } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { AlertTriangle, CheckCircle2, Loader2, ShieldAlert, XCircle } from 'lucide-react';

import { Button } from '@/components/ui';
import { formatDate } from '@/utils/date';
import { verifyCertificate } from '@/lib/supabase/pia';
import type { RiskLevel } from '@/lib/supabase/pia';

const FORMAT = /^PDG-PL-\d{4}-[A-Z0-9]{8}$/;

const LEVEL_TEXT: Record<RiskLevel, string> = {
  low: 'text-success',
  medium: 'text-warning',
  high: 'text-error',
  critical: 'text-error',
};

const Row = ({ label, children }: { label: string; children: React.ReactNode }) => (
  <div className="flex flex-col gap-0.5 py-3 sm:flex-row sm:gap-4">
    <dt className="text-xs uppercase tracking-wider text-text-muted sm:w-40 sm:shrink-0 sm:pt-0.5">
      {label}
    </dt>
    <dd className="text-sm text-text-primary">{children}</dd>
  </div>
);

export const VerifyCertificatePage = () => {
  const { certificateNumber = '' } = useParams();
  const number = certificateNumber.trim().toUpperCase();
  const isWellFormed = FORMAT.test(number);

  const { data, isLoading, isError, refetch, isRefetching } = useQuery({
    queryKey: ['verify-certificate', number],
    queryFn: () => verifyCertificate(number),
    enabled: isWellFormed,
    retry: false,
  });

  const status: 'loading' | 'valid' | 'invalid' | 'error' = !isWellFormed
    ? 'invalid'
    : isLoading
      ? 'loading'
      : isError
        ? 'error'
        : data
          ? 'valid'
          : 'invalid';

  return (
    <main className="flex min-h-dvh items-center justify-center bg-bg p-4">
      <div className="w-full max-w-lg overflow-hidden rounded-md border border-border bg-surface shadow-md">
        {/* Header */}
        <header className="border-b border-border-2 bg-surface-2 px-6 py-4">
          <p className="text-xs uppercase tracking-widest text-text-muted">
            PIA · Certificate verification
          </p>
        </header>

        <div className="px-6 py-6">
          {/* Status */}
          <div className="flex items-center gap-3" role="status" aria-live="polite">
            {status === 'loading' && (
              <>
                <Loader2 className="size-7 animate-spin text-text-secondary" aria-hidden="true" />
                <h1 className="text-lg font-semibold text-text-primary">Verifying…</h1>
              </>
            )}
            {status === 'valid' && (
              <>
                <CheckCircle2 className="size-7 text-success" aria-hidden="true" />
                <h1 className="text-lg font-semibold text-text-primary">Certificate verified</h1>
              </>
            )}
            {status === 'invalid' && (
              <>
                <XCircle className="size-7 text-error" aria-hidden="true" />
                <h1 className="text-lg font-semibold text-text-primary">Certificate not found</h1>
              </>
            )}
            {status === 'error' && (
              <>
                <AlertTriangle className="size-7 text-warning" aria-hidden="true" />
                <h1 className="text-lg font-semibold text-text-primary">Couldn’t verify right now</h1>
              </>
            )}
          </div>

          {/* Details */}
          {status === 'valid' && data && (
            <dl className="mt-5 divide-y divide-border-2 border-y border-border-2">
              <Row label="Certificate no.">
                <span className="font-mono">{data.certificate_number}</span>
              </Row>
              <Row label="Project / system">
                <span className="font-medium">{data.project_name}</span>
              </Row>
              <Row label="Organization">{data.department}</Row>
              <Row label="Assessed">{data.assessed_on}</Row>
              <Row label="Finalized">{formatDate(data.finalized_at)}</Row>
              <Row label="Risk rating">
                <span className={`font-bold uppercase ${LEVEL_TEXT[data.final_level]}`}>
                  {data.final_level}
                </span>
              </Row>
            </dl>
          )}

          {status === 'invalid' && (
            <p className="mt-4 text-sm leading-relaxed text-text-secondary">
              We couldn’t find a certificate matching{' '}
              <span className="font-mono text-text-primary">{number || certificateNumber}</span>.
              Check the number on the document, or rescan the QR code. A certificate is only
              recorded once its PIA review is completed.
            </p>
          )}

          {status === 'error' && (
            <div className="mt-4 flex flex-col items-start gap-3">
              <p className="text-sm text-text-secondary">
                Something went wrong while checking this certificate. Try again in a moment.
              </p>
              <Button
                size="sm"
                variant="outlined"
                label={isRefetching ? 'Retrying…' : 'Try again'}
                disabled={isRefetching}
                onClick={() => refetch()}
              />
            </div>
          )}

          {/* Notice */}
          {status === 'valid' && (
            <div className="mt-5 flex gap-3 border-l-2 border-accent pl-3">
              <ShieldAlert className="mt-0.5 size-4 shrink-0 text-text-muted" aria-hidden="true" />
              <p className="text-xs leading-relaxed text-text-secondary">
                <span className="font-semibold text-text-primary">
                  Not a clearance or authority to operate.
                </span>{' '}
                This only confirms that a PIA was conducted and reviewed through PIA Tool by Philippine Data Guardians. It
                is not a regulatory clearance, an endorsement, or an attestation of compliance
                with R.A. 10173.
              </p>
            </div>
          )}
        </div>
      </div>
    </main>
  );
};
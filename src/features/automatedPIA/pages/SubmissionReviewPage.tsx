import { useParams } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';

import { Button } from '@/components/ui';
import { getPIA } from '@/lib/supabase/pia';

import { ReviewWorkspace } from '../components/review/ReviewWorkspace';


export const SubmissionReviewPage = () => {

  const { id } = useParams();

  // Admins can read any PIA (RLS); getPIA returns null when the id doesn't exist
  const { data: submission, isLoading, isError, refetch } = useQuery({
    queryKey: ['pia', id],
    queryFn: () => getPIA(id!),
    enabled: !!id,
  });

  return (
    <div className="mx-auto flex w-full flex-col gap-6 pt-6">
      {isLoading ? (
        <p className="text-text-secondary">Loading submission…</p>
      ) : isError ? (
        <div className="flex flex-col items-start gap-3">
          <p className="text-text-secondary">Couldn’t load this submission.</p>
          <Button size="sm" variant="outlined" label="Try again" onClick={() => refetch()} />
        </div>
      ) : !submission ? (
        <p className="text-text-secondary">Submission not found.</p>
      ) : !submission.analysis ? (
        <p className="text-text-secondary">
          This submission has no analysis yet, so there is nothing to review.
        </p>
      ) : (
        <ReviewWorkspace submission={{ ...submission, analysis: submission.analysis }} />
      )}
    </div>
  );
};
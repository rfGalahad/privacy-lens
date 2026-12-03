import { useState } from 'react';
import { useParams } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';

import { Button } from '@/components/ui';
import { getPIA } from '@/lib/supabase/pia';
import { useAuth } from '@/features/auth';

import { ReviewWorkspace } from '../components/review/ReviewWorkspace';
import { ReviewWorkspaceSkeleton } from '../components/review/ReviewWorkspaceSkeleton';
import { AssignReviewerDialog } from '../components/review/AssignReviewerDialog';


export const SubmissionReviewPage = () => {

  const { id } = useParams();
  const { user } = useAuth();
  const [assignOpen, setAssignOpen] = useState(false);

  const { data: submission, isLoading, isError, refetch } = useQuery({
    queryKey: ['pia', id],
    queryFn: () => getPIA(id!),
    enabled: !!id,
  });

  const canAssign =
    user?.activeRole === 'admin' &&
    !!submission &&
    (submission.status === 'pending_review' || submission.status === 'in_review');

  const isAssignedReviewer =
    user?.activeRole === 'reviewer' &&
    !!submission &&
    submission.reviewerId === user.id;

  const canReview =
    isAssignedReviewer &&
    (submission?.status === 'pending_review' || submission?.status === 'in_review');

  return (
    <div className="mx-auto flex w-full flex-col gap-6 pt-6">
      {canAssign && (
        <div className="flex justify-end">
          <Button
            size="sm"
            variant="outlined"
            label={submission.reviewer ? 'Reassign reviewer' : 'Assign reviewer'}
            onClick={() => setAssignOpen(true)}
          />
        </div>
      )}

      {isLoading ? (
        <ReviewWorkspaceSkeleton />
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
        <ReviewWorkspace
          submission={{ ...submission, analysis: submission.analysis }}
          canReview={canReview}
        />
      )}

      {canAssign && (
        <AssignReviewerDialog
          open={assignOpen}
          onClose={() => setAssignOpen(false)}
          piaId={submission.id}
          piaTitle={submission.projectName}
          ownerId={submission.ownerId}
          currentReviewerId={submission.reviewerId}
          currentReviewerName={submission.reviewer}
        />
      )}
    </div>
  );
};
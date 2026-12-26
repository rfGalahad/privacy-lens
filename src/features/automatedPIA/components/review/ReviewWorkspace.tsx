import { useState } from 'react';

import Alert from '@/components/feedback/Alert';
import { formatDate } from '@/utils/date';
import type { AnalyzedPIA } from '@/lib/supabase/pia';

import type { FinalizePayload, ResultMode } from '../../types/review';
import type { PIAReportData } from '../pdf/reportTypes';
import { useReviewDraft } from '../../hooks/useReviewDraft';
import { DownloadPdfButton } from '../pdf/DownloadPDFButton';

import {
  AIAssessmentCard,
  ComputedScoreCard,
  RiskList,
  RecommendationList,
  GapList,
} from '../results';

import { AnswersPanel } from './AnswersPanel';
import { ReviewFooter } from './ReviewFooter';
import { useFinalizeReview } from '../../hooks/useFinalizeReview';
import type { PIACertificateData } from '../pdf/certificateTypes';
import { DownloadCertificateButton } from '../pdf/DownloadCertificateButton';
import { CommentSection } from '../CommentSection';

const countKept = <T extends { decision: string }>(items: T[]) =>
  items.filter((item) => item.decision !== 'rejected').length;

export const ReviewWorkspace = ({ 
  submission, 
  canReview
}: { 
  submission: AnalyzedPIA;
  canReview: boolean;
}) => {

  const finalize = useFinalizeReview({
    id: submission.id,
    title: submission.projectName,        
    ownerId: submission.submittedBy,    
  });

  const { analysis, formValues } = submission;

  const isCompleted = submission.status === 'review_completed';

  // A completed submission starts from its saved review, not the AI draft.
  const [finalized, setFinalized] = useState<FinalizePayload | null>(
    isCompleted && submission.review && submission.finalLevel
      ? {
          review: submission.review,
          finalLevel: submission.finalLevel,
          levelJustification: submission.levelJustification ?? '',
        }
      : null,
  );
  const [mode, setMode] = useState<ResultMode>(isCompleted ? 'finalized' : 'review');
  const [justFinalized, setJustFinalized] = useState(false);

  const { 
    review: draft, 
    actionsFor, 
    acceptAllPending, 
    pendingCount, 
    totalCount 
  } = useReviewDraft(analysis.result);

  const review = finalized?.review ?? draft;

  const reportData: PIAReportData | null = finalized && {
    projectName: formValues.projectName,
    department: formValues.department,
    dateOfAssessment: formValues.dateOfAssessment,
    responsibleOfficerName: formValues.responsibleOfficerName,
    signOffs: {
      preparedBy: formValues.preparedBy,
      reviewedBy: formValues.reviewedBy,
      approvedBy: formValues.approvedBy,
    },
    computed: { score: analysis.score, level: analysis.level, breakdown: analysis.breakdown },
    aiLevel: analysis.result.suggestedRiskLevel,
    review: finalized.review,
    finalLevel: finalized.finalLevel,
    levelJustification: finalized.levelJustification,
    finalizedAt: formatDate(submission.finalizedAt ?? new Date().toISOString()),
  };

  const certificateData: PIACertificateData | null =
    finalized && submission.certificateNumber && submission.finalizedAt
      ? {
          certificateNumber: submission.certificateNumber,
          verifyUrl: `${window.location.origin}/verify/${submission.certificateNumber}`,
          organization: formValues.department,
          projectName: formValues.projectName,
          dateOfAssessment: formValues.dateOfAssessment,
          finalizedAt: formatDate(submission.finalizedAt),
          issuedAt: formatDate(submission.finalizedAt),
          finalLevel: finalized.finalLevel,
          computedScore: analysis.score,
          riskCount: countKept(finalized.review.risks),
          gapCount: countKept(finalized.review.gaps),
          recommendationCount: countKept(finalized.review.recommendations),
        }
      : null;
  

  return (
    <div className="flex flex-col gap-6">
      {/* HEADER */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-text-primary">{submission.projectName}</h1>
          <p className="text-sm text-text-secondary">
            {submission.department} · submitted by {submission.submittedBy} on{' '}
            {submission.submittedAt ? formatDate(submission.submittedAt) : '-'}
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-3">
          {mode === 'finalized' && certificateData && <DownloadCertificateButton data={certificateData} />}
          {mode === 'finalized' && reportData && <DownloadPdfButton data={reportData} />}
        </div>
      </div>

      {/* ALERT */}
      {mode === 'finalized' && finalized && (
        <Alert variant="success">
          {justFinalized
            ? `Review finalized with final level: ${finalized.finalLevel}. The analyst will be notified.`
            : `Review completed with final level: ${finalized.finalLevel}.`}
        </Alert>
      )}

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <ComputedScoreCard analysis={analysis} />
        <AIAssessmentCard analysis={analysis} />
      </div>

      <AnswersPanel values={formValues} />

      <RiskList
        items={review.risks}
        mode={mode}
        actions={canReview ? actionsFor('risks') : undefined}
      />
      <GapList
        items={review.gaps}
        mode={mode}
        actions={canReview ? actionsFor('gaps') : undefined}
      />
      <RecommendationList
        items={review.recommendations}
        mode={mode}
        actions={canReview ? actionsFor('recommendations') : undefined}
      />

      <CommentSection
        piaId={submission.id}
        viewerRole="reviewer"
        sections={[...new Set(analysis.result.gaps.map((g) => g.section))]}
        readOnly={mode === 'finalized' || !canReview}
      />

      {mode === 'review' && canReview && (
        <ReviewFooter
          pendingCount={pendingCount}
          totalCount={totalCount}
          computedLevel={analysis.level}
          aiLevel={analysis.result.suggestedRiskLevel}
          onAcceptAllPending={acceptAllPending}
          isSubmitting={finalize.isPending}
          onFinalize={(payload) =>
            finalize.mutate(
              {
                assessmentId: submission.assessmentId!,
                piaId: submission.id,
                reviewId: submission.reviewId,
                review: draft,
                finalLevel: payload.finalLevel,
                levelJustification: payload.levelJustification,
              },
              {
                onSuccess: () => {
                  setFinalized({ review: draft, ...payload });
                  setJustFinalized(true);
                  setMode('finalized');
                },
              },
            )
          }
        />
      )}
    </div>
  );
};
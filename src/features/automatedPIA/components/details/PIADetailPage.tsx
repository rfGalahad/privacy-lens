import { Link, useParams } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';

import { formatDate } from '@/utils/date';
import { Button } from '@/components/ui';

import type { ReviewActions } from '../../types/review';
import type { PIAReportData } from '../pdf/reportTypes';
import { DownloadPdfButton } from '../pdf/DownloadPDFButton';
import { ComputedScoreCard } from '../results/ComputedScoreCard';
import { AIAssessmentCard } from '../results/AIAssessmentCard';
import { RiskList } from '../results/RiskList';
import { GapList } from '../results/GapList';
import { RecommendationList } from '../results/RecommendationList';
import { AnswersPanel } from '../review/AnswersPanel';

import { StatusBanner } from './StatusBanner';
import { getPIA, type PIADetail } from '@/lib/supabase/pia';


// Read-only page: the lists need an actions object, but nothing is ever called
const noopActions: ReviewActions = { decide: () => {}, edit: () => {}, add: () => {} };

const toReportData = (pia: PIADetail): PIAReportData | null => {
  if (!pia.analysis || !pia.review || !pia.finalLevel) return null;
  const { formValues, analysis } = pia;
  return {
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
    review: pia.review,
    finalLevel: pia.finalLevel,
    levelJustification: pia.levelJustification ?? '',
    finalizedAt: pia.finalizedAt ? formatDate(pia.finalizedAt) : '',
  };
};

export const PIADetailPage = () => {

  const { id } = useParams();

  // RLS: owners get their own PIA; getPIA returns null when it doesn't exist (or isn't theirs)
  const { data: pia, isLoading, isError, refetch } = useQuery({
    queryKey: ['pia', id],
    queryFn: () => getPIA(id!),
    enabled: !!id,
  });

  if (isLoading) {
    return (
      <div className="mx-auto flex flex-col gap-4 pt-6">
        <p className="text-text-secondary">Loading PIA…</p>
      </div>
    );
  }

  if (isError) {
    return (
      <div className="mx-auto flex flex-col items-start gap-3 pt-6">
        <p className="text-text-secondary">Couldn’t load this PIA.</p>
        <Button size="sm" variant="outlined" label="Try again" onClick={() => refetch()} />
      </div>
    );
  }

  if (!pia) {
    return (
      <div className="mx-auto flex flex-col gap-4 pt-6">
        <p className="text-text-secondary">PIA not found.</p>
        <Link to="/pia" className="text-accent hover:underline">Back to my PIAs</Link>
      </div>
    );
  }

  const reportData = toReportData(pia);
  // Owners only receive finalized reviews (RLS), but guard anyway so a draft is never shown as final
  const finalizedReview = pia.status === 'review_completed' ? pia.review : null;

  return (
    <div className="mx-auto flex flex-col gap-6 pt-6">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-text-primary">{pia.projectName}</h1>
          <p className="text-sm text-text-secondary">
            {pia.department} · Updated {formatDate(pia.updatedAt)}
          </p>
        </div>
        {reportData && <DownloadPdfButton data={reportData} />}
      </div>

      <StatusBanner pia={pia} />

      {pia.analysis && (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
          <ComputedScoreCard analysis={pia.analysis} />
          <AIAssessmentCard analysis={pia.analysis} />
        </div>
      )}

      {finalizedReview && (
        <>
          <RiskList items={finalizedReview.risks} mode="finalized" actions={noopActions} />
          <GapList items={finalizedReview.gaps} mode="finalized" actions={noopActions} />
          <RecommendationList items={finalizedReview.recommendations} mode="finalized" actions={noopActions} />
        </>
      )}

      <AnswersPanel values={pia.formValues} />
    </div>
  );
};
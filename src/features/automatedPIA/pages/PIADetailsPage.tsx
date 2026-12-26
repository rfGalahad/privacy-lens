import { Link, useParams } from 'react-router-dom';
import { AlertTriangle } from 'lucide-react';
import { useQuery } from '@tanstack/react-query';

import { formatDate } from '@/utils/date';
import { Button } from '@/components/ui';
import { departmentName, getPIA, type PIADetail } from '@/lib/supabase/pia';

import type { ReviewActions } from '../types/review';
import type { PIAReportData } from '../components/pdf/reportTypes';
import { DownloadPdfButton } from '../components/pdf/DownloadPDFButton';
import { ComputedScoreCard } from '../components/results/ComputedScoreCard';
import { AIAssessmentCard } from '../components/results/AIAssessmentCard';
import { RiskList } from '../components/results/RiskList';
import { GapList } from '../components/results/GapList';
import { RecommendationList } from '../components/results/RecommendationList';
import { AnswersPanel } from '../components/review/AnswersPanel';

import { StatusBanner } from '../components/details/StatusBanner';
import { PIADetailsSkeleton } from '../components/details/PIADetailsSkeleton';
import { StateMessage } from '../components/details/PIADetailsError';
import type { PIACertificateData } from '../components/pdf/certificateTypes';
import { DownloadCertificateButton } from '../components/pdf/DownloadCertificateButton';
import { CommentSection } from '../components/CommentSection';


const noopActions: ReviewActions = { decide: () => {}, edit: () => {}, add: () => {} };

const toReportData = (pia: PIADetail): PIAReportData | null => {
  if (!pia.analysis || !pia.review || !pia.finalLevel) return null;
  const { formValues, analysis } = pia;
  return {
    projectName: formValues.projectName,
    department: departmentName(
      pia.formValues.department,
      pia.formValues.departmentOtherSpecify,
    ),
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

const toCertificateData = (pia: PIADetail): PIACertificateData | null => {
  if (!pia.certificateNumber || !pia.review || !pia.analysis || !pia.finalLevel || !pia.finalizedAt) {
    return null;
  }

  const kept = <T extends { decision: string }>(items: T[]) =>
    items.filter((item) => item.decision !== 'rejected').length;

  return {
    certificateNumber: pia.certificateNumber,
    verifyUrl: `${window.location.origin}/verify/${pia.certificateNumber}`,
    organization: pia.formValues.department,
    projectName: pia.formValues.projectName,
    dateOfAssessment: pia.formValues.dateOfAssessment,
    finalizedAt: formatDate(pia.finalizedAt),
    issuedAt: formatDate(pia.finalizedAt),
    finalLevel: pia.finalLevel,
    computedScore: pia.analysis.score,
    riskCount: kept(pia.review.risks),
    gapCount: kept(pia.review.gaps),
    recommendationCount: kept(pia.review.recommendations),
  };
};


export const PIADetailsPage = () => {

  const { id } = useParams();

  // RLS: owners get their own PIA; getPIA returns null when it doesn't exist (or isn't theirs)
  const { data: pia, isLoading, isError, refetch, isRefetching } = useQuery({
    queryKey: ['pia', id],
    queryFn: () => getPIA(id!),
    enabled: !!id,
  });

  if (isLoading) return <PIADetailsSkeleton/>

  if (isError) {
    return (
      <StateMessage
        tone="danger"
        icon={<AlertTriangle className="size-6" aria-hidden="true" />}
        title="Couldn’t load this PIA"
        description="Something went wrong while fetching it. Check your connection and try again."
      >
        <Button
          size="sm"
          variant="outlined"
          label={isRefetching ? 'Retrying…' : 'Try again'}
          disabled={isRefetching}
          onClick={() => refetch()}
        />
        <Link to="/pia" className="text-sm text-accent hover:underline">
          Back to my PIAs
        </Link>
      </StateMessage>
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
  const certificateData = toCertificateData(pia);
  const finalizedReview = pia.status === 'review_completed' ? pia.review : null;

  return (
    <div className="mx-auto flex flex-col gap-6 pt-6">
      {/* HEADER */}
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-text-primary">{pia.projectName}</h1>
          <p className="text-sm text-text-secondary">
            {pia.department} · Updated {formatDate(pia.updatedAt)}
          </p>
        </div>
        <div className='flex gap-3'>
          {certificateData && <DownloadCertificateButton data={certificateData} />}
          {reportData && <DownloadPdfButton data={reportData} />}
        </div>
      </div>

      {/* STATUS BANNER */}
      <StatusBanner pia={pia} />

      {pia.status !== 'draft' && (
        <CommentSection
          piaId={pia.id}
          viewerRole="owner"
          sections={[...new Set(pia.analysis?.result.gaps.map((g) => g.section) ?? [])]}
          readOnly={pia.status === 'review_completed'}
        />
      )}

      {/* AI ANALYSIS */}
      {pia.analysis && (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
          <ComputedScoreCard analysis={pia.analysis} />
          <AIAssessmentCard analysis={pia.analysis} />
        </div>
      )}

      {/* FINALIZED REVIEW */}
      {finalizedReview && (
        <>
          <RiskList 
            items={finalizedReview.risks} 
            mode="finalized" 
            actions={noopActions} 
          />
          <GapList 
            items={finalizedReview.gaps} 
            mode="finalized" 
            actions={noopActions} 
          />
          <RecommendationList 
            items={finalizedReview.recommendations} 
            mode="finalized" 
            actions={noopActions} 
          />
        </>
      )}

      {/* ANSWERS PANEL */}
      <AnswersPanel values={pia.formValues} />
    </div>
  );
};  
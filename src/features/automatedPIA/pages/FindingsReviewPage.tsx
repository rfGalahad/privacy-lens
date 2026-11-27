import { useMemo } from 'react';

import { GapList } from '../components/results/GapList';
import { RecommendationList } from '../components/results/RecommendationList';
import { RiskList } from '../components/results/RiskList';
import { toReviewDraft, type ReviewActions } from '../types/review';
import { sampleResult } from '../constants/sampleResults';


const noopActions: ReviewActions = {
  decide: () => {},
  edit: () => {},
  add: () => {},
};

export const FindingsPreviewPage = () => {
  
  const review = useMemo(() => toReviewDraft(sampleResult), []);

  return (
    <div className="mx-auto flex flex-col gap-6 pt-6">
      <RiskList items={review.risks} mode="view" actions={noopActions} />
      <GapList items={review.gaps} mode="view" actions={noopActions} />
      <RecommendationList items={review.recommendations} mode="view" actions={noopActions} />
    </div>
  );
};
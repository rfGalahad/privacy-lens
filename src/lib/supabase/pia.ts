import { supabase } from '@/lib/supabase/client';
import type { PIAFormValues } from '@/features/automatedPIA';
import type { ReviewedResult } from '@/features/automatedPIA/types/review';
import { FunctionsHttpError } from '@supabase/supabase-js';
import { DEPARTMENT_OPTIONS, DEPARTMENT_OTHER_VALUE } from '@/features/automatedPIA/constants/departments';

//-----------------------------------------------------------
// TYPES 
//-----------------------------------------------------------

export type PIAStatus =
  | 'draft'
  | 'submitted'
  | 'in_review'
  | 'pending_review'
  | 'review_completed'
  | 'deleted';

export type RiskLevel = 'low' | 'medium' | 'high' | 'critical';

type Lmh = 'low' | 'medium' | 'high';

export interface PIAListRow {
  id: string;
  projectName: string;
  department: string;
  status: PIAStatus;

  computedScore: number | null;
  computedLevel: RiskLevel | null;
  aiLevel: RiskLevel | null;
  finalLevel: RiskLevel | null;

  submittedBy: string;
  ownerId: string; 

  reviewer: string | null;
  reviewerId: string | null;

  submittedAt: string | null;
  updatedAt: string;
  completedAt: string | null;
}

export interface PIADetail extends PIAListRow {
  formValues: PIAFormValues;
  analysis: PIAAnalysis | null;
  review: ReviewedResult | null;
  levelJustification: string | null;
  finalizedAt: string | null;
  certificateNumber: string | null;
  assessmentId: string | null; 
  reviewId: string | null;     
}

export interface CertificateVerification {
  certificate_number: string;
  project_name: string;
  department: string;
  final_level: RiskLevel;
  assessed_on: string;
  finalized_at: string;
}

export interface PIAAnalysis {
  score: number;
  level: RiskLevel;
  breakdown: {
    sensitivity: number;
    processing?: number;  
    exposure: number;
    gaps: number;
    base?: number;        
    mitigation?: number;  
  };
  result: {
    suggestedRiskLevel: RiskLevel;
    likelihood: Lmh;
    impact: Lmh;
    residualRiskLevel: Lmh;
    summary: string;
    risks: {
      risk: string;
      likelihood: Lmh;
      impact: Lmh;
      level: RiskLevel;
      justification: string;
      section: string;
    }[];
    gaps: { section: string; issue: string }[];
    recommendations: {
      priority: Lmh;
      action: string;
      relatedRisk: string;
      effort: Lmh;
    }[];
  };
}

export type AnalyzedPIA = PIADetail & { analysis: PIAAnalysis };

export type SubmittedPIA = PIAListRow & {
  submittedAt: string;
  computedLevel: RiskLevel;
  aiLevel: RiskLevel;
};

//-----------------------------------------------------------
// DB ROW SHAPES + MAPPING
//-----------------------------------------------------------

type DbStatus =
  | 'draft'
  | 'submitted'
  | 'analyzing'
  | 'analyzed'
  | 'in_review'
  | 'finalized';

const STATUS_MAP: Record<DbStatus, PIAStatus> = {
  draft: 'draft',
  submitted: 'submitted',
  analyzing: 'submitted',
  analyzed: 'pending_review',
  in_review: 'in_review',
  finalized: 'review_completed',
};

interface PiaListDbRow {
  id: string;
  status: DbStatus;
  project_name: string | null;
  department: string | null;
  department_other: string | null;
  user_id: string;
  owner_email: string | null;
  latest_score: number | null;
  latest_level: RiskLevel | null;
  latest_ai_level: RiskLevel | null;
  final_level: RiskLevel | null;
  submitted_at: string | null;
  finalized_at: string | null;
  updated_at: string;
  pia_reviews: { reviewer_name: string | null }[] | null;
  reviewer_id: string | null;
  reviewer_name: string | null;
}

interface AssessmentDbRow {
  id: string;
  score: number;
  computed_level: RiskLevel;
  breakdown: PIAAnalysis['breakdown'];
  result: PIAAnalysis['result'];
}

interface ReviewDbRow {
  id: string;
  reviewed_result: ReviewedResult;
  level_justification: string | null;
}

const LIST_COLUMNS = `
  id, 
  status, 
  project_name, 
  department, 
  department_other:data->>departmentOtherSpecify,
  user_id,
  owner_email,
  latest_score, 
  latest_level, 
  latest_ai_level, 
  final_level,
  submitted_at, 
  finalized_at, 
  updated_at,
  reviewer_id, 
  reviewer_name,
  pia_reviews ( reviewer_name )
`;

export const departmentName = (value: string | null, other: string | null = null) => {
  if (value === DEPARTMENT_OTHER_VALUE) return other?.trim() || 'Others';

  const option = DEPARTMENT_OPTIONS.find((o) => typeof o !== 'string' && o.value === value);
  return typeof option === 'object' ? option.label : (value ?? '');
};

const toListRow = (r: PiaListDbRow): PIAListRow => ({
  id: r.id,
  projectName: r.project_name ?? 'Untitled PIA',
  department: departmentName(r.department, r.department_other),
  status: STATUS_MAP[r.status],
  computedScore: r.latest_score,
  computedLevel: r.latest_level,
  aiLevel: r.latest_ai_level,
  finalLevel: r.final_level,
  submittedBy: r.owner_email ?? '',
  ownerId: r.user_id,
  reviewerId: r.reviewer_id,
  reviewer: r.reviewer_name ?? r.pia_reviews?.[0]?.reviewer_name ?? null,
  submittedAt: r.submitted_at,
  updatedAt: r.updated_at,
  completedAt: r.finalized_at,
});

//-----------------------------------------------------------
// GUARDS
//-----------------------------------------------------------

export const isSubmitted = (row: PIAListRow): row is SubmittedPIA =>
  row.submittedAt !== null &&
  row.computedLevel !== null &&
  row.aiLevel !== null &&
  row.status !== 'draft' &&
  row.status !== 'deleted';

//-----------------------------------------------------------
// PIA (owner)
//-----------------------------------------------------------

/** RLS scopes this: owners see their own rows, admins see all. */
export async function listPIAs(opts: { ownerId?: string } = {}): Promise<PIAListRow[]> {
  let query = supabase
    .from('pia')
    .select(LIST_COLUMNS)
    .order('updated_at', { ascending: false });
  if (opts.ownerId) query = query.eq('user_id', opts.ownerId);

  const { data, error } = await query;
  if (error) throw error;
  return (data as unknown as PiaListDbRow[]).map(toListRow);
}

const REVIEWABLE: DbStatus[] = ['analyzed', 'in_review'];

/** Admin: every PIA awaiting review. Reviewer: only the ones assigned to them. */
export async function listReviewQueue(
  opts: { reviewerId?: string } = {}
): Promise<SubmittedPIA[]> {
  let query = supabase
    .from('pia')
    .select(LIST_COLUMNS)
    .in('status', REVIEWABLE)
    .not('submitted_at', 'is', null)
    .order('submitted_at', { ascending: true });

  if (opts.reviewerId) query = query.eq('reviewer_id', opts.reviewerId);

  const { data, error } = await query;
  if (error) throw error;
  return (data as unknown as PiaListDbRow[]).map(toListRow).filter(isSubmitted);
}

export async function getPIA(id: string): Promise<PIADetail | null> {
  const [piaRes, assessmentRes] = await Promise.all([
    supabase
      .from('pia')
      .select(`${LIST_COLUMNS}, certificate_number, data`)
      .eq('id', id)
      .maybeSingle(),
    supabase
      .from('pia_assessments')
      .select('id, score, computed_level, breakdown, result')
      .eq('pia_id', id)
      .order('version', { ascending: false })
      .limit(1)
      .maybeSingle(),
  ]);
  if (piaRes.error) throw piaRes.error;
  if (assessmentRes.error) throw assessmentRes.error;
  if (!piaRes.data) return null;

  const row = piaRes.data as unknown as PiaListDbRow & {
    data: PIAFormValues;
    certificate_number: string | null;
  };
  const assessment = assessmentRes.data as unknown as AssessmentDbRow | null;

  let review: ReviewDbRow | null = null;
  if (assessment) {
    const { data, error } = await supabase
      .from('pia_reviews')
      .select('id, reviewed_result, level_justification')
      .eq('assessment_id', assessment.id)
      .maybeSingle();
    if (error) throw error;
    review = data as ReviewDbRow | null;
  }

  const base = toListRow(row);
  return {
    ...base,
    formValues: row.data,
    analysis: assessment
      ? {
          score: assessment.score,
          level: assessment.computed_level,
          breakdown: assessment.breakdown,
          result: assessment.result,
        }
      : null,
    review: review?.reviewed_result ?? null,
    levelJustification: review?.level_justification ?? null,
    finalizedAt: base.completedAt,
    certificateNumber: row.certificate_number,
    assessmentId: assessment?.id ?? null,
    reviewId: review?.id ?? null,
  };
}

/** Insert (no id) or update (id) the draft. Returns the PIA id. */
export async function saveDraft(values: PIAFormValues, id?: string): Promise<string> {
  if (id) {
    const { error } = await supabase.from('pia').update({ data: values }).eq('id', id);
    if (error) throw error;
    return id;
  }
  const { data, error } = await supabase
    .from('pia')
    .insert({ data: values })
    .select('id')
    .single();
  if (error) throw error;
  return data.id;
}

/**
 * Sends only the PIA id. The edge function should load the row itself
 * (so the client can't tamper with the input), compute the score,
 * call the AI, insert into pia_assessments with the service role, and return it.
 */
export class AnalysisError extends Error {
  code: string;
  retryable: boolean;

  constructor(code: string, retryable = false) {
    super(code);
    this.name = 'AnalysisError';
    this.code = code;
    this.retryable = retryable;
  }
}

export async function requestAnalysis(piaId: string): Promise<PIAAnalysis> {
  const { data, error } = await supabase.functions.invoke<PIAAnalysis>('analyze-pia', {
    body: { piaId },
  });
  if (error) {
    if (error instanceof FunctionsHttpError) {
      const details = await error.context.json().catch(() => null);
      console.error(`analyze-pia ${error.context.status}:`, details);
      throw new AnalysisError(details?.error ?? 'unknown', details?.retryable ?? false);
    }
    throw error;
  }
  if (!data) throw new Error('empty_response');
  return data;
}

/** Convenience: save, then analyze. Returns the PIA id and its analysis. */
export async function saveAndAnalyze(
  values: PIAFormValues, 
  id?: string,
  onSaved?: (piaId: string) => void
) {
  const piaId = await saveDraft(values, id);
  onSaved?.(piaId);
  const analysis = await requestAnalysis(piaId);
  return { piaId, analysis };
}

//-----------------------------------------------------------
// REVIEW (admin)
//-----------------------------------------------------------

/** Idempotent: returns the existing review id if one already exists. */
export async function startReview(
  assessmentId: string,
  piaId: string,
  result: ReviewedResult
): Promise<string> {
  const { error } = await supabase
    .from('pia_reviews')
    .upsert(
      { assessment_id: assessmentId, pia_id: piaId, reviewed_result: result },
      { onConflict: 'assessment_id', ignoreDuplicates: true }
    );
  if (error) throw error;

  // ignoreDuplicates returns no row on conflict, so read it back
  const { data, error: readError } = await supabase
    .from('pia_reviews')
    .select('id')
    .eq('assessment_id', assessmentId)
    .single();
  if (readError) throw readError;
  return data.id;
}

export async function saveReview(
  id: string,
  patch: {
    reviewed_result: ReviewedResult;
    final_level?: RiskLevel;
    level_justification?: string;
    analyst_notes?: string;
  }
) {
  const { error } = await supabase.from('pia_reviews').update(patch).eq('id', id);
  if (error) throw error;
}

/** DB requires final_level to be set; a trigger then finalizes the parent pia. */
export async function finalizeReview(id: string) {
  const { error } = await supabase
    .from('pia_reviews')
    .update({ status: 'finalized' })
    .eq('id', id);
  if (error) throw error;
}

export async function completeReview(args: {
  assessmentId: string;
  piaId: string;
  reviewId: string | null;
  review: ReviewedResult;
  finalLevel: RiskLevel;
  levelJustification: string;
}) {
  const id = args.reviewId ?? (await startReview(args.assessmentId, args.piaId, args.review));

  const { data, error } = await supabase
    .from('pia_reviews')
    .update({
      reviewed_result: args.review,
      final_level: args.finalLevel,
      level_justification: args.levelJustification,
      status: 'finalized',
    })
    .eq('id', id)
    .select('id');          // needed to detect a silent RLS block

  if (error) throw error;
  if (!data?.length) throw new Error('Review was not saved (not assigned, or already finalized).');
  return id;
}

//-----------------------------------------------------------
// ASSIGNMENT (admin)
//-----------------------------------------------------------

export interface ReviewerOption {
  id: string;
  name: string;
}

/** Admin only: list_reviewers() raises 'not authorized' for anyone else. */
export async function listReviewers(): Promise<ReviewerOption[]> {
  const { data, error } = await supabase.rpc('list_reviewers');
  if (error) throw error;
  return (data ?? []) as ReviewerOption[];
}

/** Admin only. Works while the PIA is 'analyzed' or 'in_review'. */
export async function assignPIAReviewer(piaId: string, reviewerId: string) {
  const { error } = await supabase.rpc('assign_pia_reviewer', {
    p_pia_id: piaId,
    p_reviewer_id: reviewerId,
  });
  if (error) throw error;
}

//-----------------------------------------------------------
// CERTIFICATE VERIFICATION (public)
//-----------------------------------------------------------

/** Callable without a session. The RPC returns only minimal fields. */
export async function verifyCertificate(
  certificateNumber: string
): Promise<CertificateVerification | null> {
  const { data, error } = await supabase.rpc('verify_certificate', {
    p_number: certificateNumber,
  });
  if (error) throw error;
  return (data as CertificateVerification[] | null)?.[0] ?? null;
}
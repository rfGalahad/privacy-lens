import { supabase } from '@/lib/supabase/client';
import type { PIAFormValues } from '@/features/automatedPIA';
import type { ReviewedResult } from '@/features/automatedPIA/types/review';
import { FunctionsHttpError } from '@supabase/supabase-js';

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
  reviewer: string | null;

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
  assessmentId: string | null; // NEW: needed by startReview
  reviewId: string | null;     // NEW: needed by saveReview / finalizeReview
}

export interface PIAAnalysis {
  score: number;
  level: RiskLevel;
  breakdown: {
    sensitivity: number;
    exposure: number;
    gaps: number;
    mitigation: number;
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
  owner_email: string | null;
  latest_score: number | null;
  latest_level: RiskLevel | null;
  latest_ai_level: RiskLevel | null;
  final_level: RiskLevel | null;
  submitted_at: string | null;
  finalized_at: string | null;
  updated_at: string;
  pia_reviews: { reviewer_name: string | null }[] | null;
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
  id, status, project_name, department, owner_email,
  latest_score, latest_level, latest_ai_level, final_level,
  submitted_at, finalized_at, updated_at,
  pia_reviews ( reviewer_name )
`;

const toListRow = (r: PiaListDbRow): PIAListRow => ({
  id: r.id,
  projectName: r.project_name ?? 'Untitled PIA',
  department: r.department ?? '',
  status: STATUS_MAP[r.status],
  computedScore: r.latest_score,
  computedLevel: r.latest_level,
  aiLevel: r.latest_ai_level,
  finalLevel: r.final_level,
  submittedBy: r.owner_email ?? '',
  reviewer: r.pia_reviews?.[0]?.reviewer_name ?? null,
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

export async function getPIA(id: string): Promise<PIADetail | null> {
  const [piaRes, assessmentRes] = await Promise.all([
    supabase.from('pia').select(`${LIST_COLUMNS}, data`).eq('id', id).maybeSingle(),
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

  const row = piaRes.data as unknown as PiaListDbRow & { data: PIAFormValues };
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

//-----------------------------------------------------------
// TEMPORARY: keep until you log AI usage somewhere
//-----------------------------------------------------------

export interface UserAIUsage {
  usedToday: number;
  usedThisMonth: number;
  dailyLimit: number;
  monthlyLimit: number;
}

// Keep these in sync with the limits enforced in the analyze-pia edge function.
const DAILY_LIMIT = 5;
const MONTHLY_LIMIT = 50;

export async function getMyAIUsage(): Promise<UserAIUsage> {
  const now = new Date();
  const startOfDay = new Date(now.getFullYear(), now.getMonth(), now.getDate()).toISOString();
  const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1).toISOString();

  const count = async (since: string) => {
    const { count, error } = await supabase
      .from('pia_assessments')
      .select('id', { count: 'exact', head: true })
      .gte('created_at', since);
    if (error) throw error;
    return count ?? 0;
  };

  const [usedToday, usedThisMonth] = await Promise.all([count(startOfDay), count(startOfMonth)]);
  return { usedToday, usedThisMonth, dailyLimit: DAILY_LIMIT, monthlyLimit: MONTHLY_LIMIT };
}

export async function getAIUsage() {
  const { data, error } = await supabase.from('ai_usage_summary').select('*').single();
  if (error) throw error;
  return {
    callsToday: Number(data.calls_today),
    callsThisMonth: Number(data.calls_this_month),
    failedThisMonth: Number(data.failed_this_month),
    tokensInThisMonth: Number(data.tokens_in_this_month),
    tokensOutThisMonth: Number(data.tokens_out_this_month),
    aiEnabled: true, // still static; move to a settings table if you want a kill switch
  };
}

export type AIUsage = Awaited<ReturnType<typeof getAIUsage>>;
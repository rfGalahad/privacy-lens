import { supabaseAdmin } from './supabaseAdmin.ts';

//-----------------------------------------------------------
// TYPES
//-----------------------------------------------------------

export type PiaStatus =
  | 'draft'
  | 'submitted'
  | 'analyzing'
  | 'analyzed'
  | 'in_review'
  | 'finalized';

export interface PiaRecord {
  id: string;
  status: PiaStatus;
  data: Record<string, unknown>;
  submitted_at: string | null;
}

export interface AssessmentRow {
  id: string;
  version: number;
  score: number;
  computed_level: string;
  breakdown: unknown;
  result: unknown;
}

export interface LatestAssessment extends AssessmentRow {
  input_hash: string;
}

export interface NewAssessment {
  piaId: string;
  version: number;
  inputHash: string;
  model: string;
  score: number;
  computedLevel: string;
  breakdown: unknown;
  analysis: { suggestedRiskLevel: string; risks: { level: string }[] };
}

export interface CallLogEntry {
  user_id: string;
  pia_id: string;
  ok: boolean;
  error?: string;
  model?: string | null;
  tokens_in?: number | null;
  tokens_out?: number | null;
}

//-----------------------------------------------------------
// READS
//-----------------------------------------------------------

/** Returns the PIA only if it belongs to the user. Throws on DB error. */
export async function getOwnedPia(piaId: string, userId: string): Promise<PiaRecord | null> {
  const { data, error } = await supabaseAdmin
    .from('pia')
    .select('id, status, data, submitted_at')
    .eq('id', piaId)
    .eq('user_id', userId)
    .maybeSingle();
  if (error) throw new Error(`load_failed: ${error.message}`);
  return data as PiaRecord | null;
}

/** Highest-version assessment for a PIA, or null if never analyzed. */
export async function getLatestAssessment(piaId: string): Promise<LatestAssessment | null> {
  const { data, error } = await supabaseAdmin
    .from('pia_assessments')
    .select('id, version, input_hash, score, computed_level, breakdown, result')
    .eq('pia_id', piaId)
    .order('version', { ascending: false })
    .limit(1)
    .maybeSingle();
  if (error) throw new Error(`latest_lookup_failed: ${error.message}`);
  return data as LatestAssessment | null;
}

/** Number of AI attempts (success or failure) by this user since the given time. */
export async function countCallsSince(userId: string, sinceIso: string): Promise<number> {
  const { count, error } = await supabaseAdmin
    .from('ai_call_log')
    .select('id', { count: 'exact', head: true })
    .eq('user_id', userId)
    .gte('created_at', sinceIso);
  if (error) throw new Error(`call_count_failed: ${error.message}`);
  return count ?? 0;
}

//-----------------------------------------------------------
// WRITES
//-----------------------------------------------------------

/**
 * Optimistic lock: moves the PIA to 'analyzing' only if its status is still
 * what the caller read. Returns false if someone else got there first.
 */
export async function lockForAnalysis(
  piaId: string,
  userId: string,
  expectedStatus: PiaStatus,
): Promise<boolean> {
  const { data, error } = await supabaseAdmin
    .from('pia')
    .update({ status: 'analyzing' })
    .eq('id', piaId)
    .eq('user_id', userId)
    .eq('status', expectedStatus)
    .select('id');
  if (error) {
    console.error('lockForAnalysis failed:', error.message);
    return false;
  }
  return (data?.length ?? 0) > 0;
}

/** Puts the status back after a failed analysis. No-op if it is no longer 'analyzing'. */
export async function releaseLock(piaId: string, previousStatus: PiaStatus): Promise<void> {
  const { error } = await supabaseAdmin
    .from('pia')
    .update({ status: previousStatus })
    .eq('id', piaId)
    .eq('status', 'analyzing');
  if (error) console.error('releaseLock failed:', error.message);
}

/**
 * Inserts the next assessment version. The DB trigger then copies the latest
 * result onto the pia row and sets its status to 'analyzed'.
 */
export async function saveAssessment(a: NewAssessment): Promise<AssessmentRow> {
  const { data, error } = await supabaseAdmin
    .from('pia_assessments')
    .insert({
      pia_id: a.piaId,
      version: a.version,
      input_hash: a.inputHash,
      model: a.model,
      score: a.score,
      computed_level: a.computedLevel,
      breakdown: a.breakdown,
      ai_level: a.analysis.suggestedRiskLevel,
      risk_count: a.analysis.risks.length,
      high_risk_count: a.analysis.risks.filter((r) => r.level === 'high' || r.level === 'critical').length,
      result: a.analysis,
    })
    .select('id, version, score, computed_level, breakdown, result')
    .single();
  if (error) throw new Error(`save_failed: ${error.message}`);
  return data as AssessmentRow;
}

/** Records the first submission time. Non-critical, so it only logs on failure. */
export async function markSubmitted(piaId: string): Promise<void> {
  const { error } = await supabaseAdmin
    .from('pia')
    .update({ submitted_at: new Date().toISOString() })
    .eq('id', piaId);
  if (error) console.error('markSubmitted failed:', error.message);
}

/** Appends to ai_call_log. Never throws, so logging can't break a response. */
export async function logCall(entry: CallLogEntry): Promise<void> {
  const { error } = await supabaseAdmin.from('ai_call_log').insert(entry);
  if (error) console.error('ai_call_log insert failed:', error.message);
}
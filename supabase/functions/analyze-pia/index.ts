import { cors, json } from '../_shared/cors.ts';
import { getUser } from '../_shared/auth.ts';
import {
  countCallsSince,
  getLatestAssessment,
  getOwnedPia,
  lockForAnalysis,
  logCall,
  markSubmitted,
  releaseLock,
  saveAssessment,
  type AssessmentRow,
  type LatestAssessment,
  type PiaRecord,
} from '../_shared/pia.ts';

import { computeRisk } from './scoring.ts';
import { callGemini, sanitize } from './ai.ts';

//-----------------------------------------------------------
// CONFIG
//-----------------------------------------------------------

// Bump when the prompt, schema or scoring changes so old cached results are not reused.
const ANALYSIS_VERSION = '1';
const MAX_INPUT_CHARS = 20_000;
const MAX_CALLS_PER_DAY = 20;
const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

//-----------------------------------------------------------
// HELPERS
//-----------------------------------------------------------

async function sha256(text: string): Promise<string> {
  const buffer = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(text));
  return [...new Uint8Array(buffer)].map((b) => b.toString(16).padStart(2, '0')).join('');
}

const toResponse = (a: AssessmentRow, cached: boolean) => ({
  score: a.score,
  level: a.computed_level,
  breakdown: a.breakdown,
  result: a.result,
  assessmentId: a.id,
  version: a.version,
  cached,
});

//-----------------------------------------------------------
// HANDLER
//-----------------------------------------------------------

Deno.serve(async (req) => {
  // CORS PREFLIGHT
  if (req.method === 'OPTIONS') {
    return new Response(null, { status: 204, headers: cors(req.headers.get('origin')) });
  }

  // AUTHENTICATE
  const user = await getUser(req);
  if (!user) return json(req, { error: 'unauthorized' }, 401);

  // VALIDATE INPUT: only an id; the data comes from the database
  let body: unknown;
  try {
    body = await req.json();
  } catch (e) {
    console.error('body parse failed:', e);
    return json(req, { error: 'invalid_input', reason: 'bad_json' }, 400);
  }

  const piaId = (body as { piaId?: unknown })?.piaId;
  console.log('received piaId:', piaId, typeof piaId, 'regex ok:', typeof piaId === 'string' && UUID_RE.test(piaId));

  if (typeof piaId !== 'string' || !UUID_RE.test(piaId)) {
    return json(req, { error: 'invalid_input', reason: 'bad_piaId', got: String(piaId) }, 400);
  }


  // LOAD (owner only) + latest assessment
  let pia: PiaRecord | null;
  let latest: LatestAssessment | null;
  try {
    pia = await getOwnedPia(piaId, user.id);
    latest = pia ? await getLatestAssessment(piaId) : null;
  } catch (e) {
    console.error(`analyze-pia load failed (user ${user.id}):`, (e as Error).message);
    return json(req, { error: 'load_failed' }, 500);
  }
  if (!pia) return json(req, { error: 'not_found' }, 404);

  // jsonb returns keys in a stable order, so this string (and hash) is deterministic
  const serialized = JSON.stringify(pia.data);
  if (serialized.length > MAX_INPUT_CHARS) return json(req, { error: 'input_too_large' }, 413);

  const inputHash = await sha256(`${ANALYSIS_VERSION}:${serialized}`);

  // CACHE: same input as the latest assessment -> no AI call, no status change
  if (latest && latest.input_hash === inputHash) return json(req, toResponse(latest, true));

  // Changed data can't be re-analyzed while analyzing, under review, or finalized
  if (['analyzing', 'in_review', 'finalized'].includes(pia.status)) {
    return json(req, { error: 'not_analyzable', status: pia.status }, 409);
  }

  // RATE LIMIT (cache hits above are free, so they don't count)
  try {
    const since = new Date(Date.now() - 86_400_000).toISOString();
    if ((await countCallsSince(user.id, since)) >= MAX_CALLS_PER_DAY) {
      return json(req, { error: 'rate_limited' }, 429);
    }
  } catch (e) {
    console.error(`analyze-pia rate check failed (user ${user.id}):`, (e as Error).message);
    return json(req, { error: 'load_failed' }, 500);
  }

  // LOCK: only succeeds if the status is still what we read
  if (!(await lockForAnalysis(piaId, user.id, pia.status))) {
    return json(req, { error: 'busy' }, 409);
  }

  // ANALYZE + SAVE
  let saved: AssessmentRow;
  let ai: Awaited<ReturnType<typeof callGemini>>;
  try {
    // Score the RAW answers (needs likelihood / impact / residual risk).
    // Only the sanitized copy goes to Gemini.
    const risk = computeRisk(pia.data);
    ai = await callGemini(sanitize(pia.data), risk);

    saved = await saveAssessment({
      piaId,
      version: (latest?.version ?? 0) + 1,
      inputHash,
      model: ai.model,
      score: risk.score,
      computedLevel: risk.level,
      breakdown: risk.breakdown,
      analysis: ai.analysis,
    });
  } catch (e) {
    const message = (e as Error).message;
    console.error(`analyze-pia failed (user ${user.id}):`, message);

    await releaseLock(piaId, pia.status);
    await logCall({ user_id: user.id, pia_id: piaId, ok: false, error: message.slice(0, 300) });

    if (/^gemini_429/.test(message)) {
      return json(req, { error: 'ai_quota', retryable: false }, 429);
    }
    if (/^gemini_503/.test(message)) {
      return json(req, { error: 'ai_busy', retryable: true }, 503);
    }
    return json(req, { error: 'analysis_failed' }, 502);
  }

  // The assessment trigger already set status = 'analyzed'. Record first submission time.
  if (!pia.submitted_at) await markSubmitted(piaId);

  await logCall({
    user_id: user.id,
    pia_id: piaId,
    ok: true,
    model: ai.model,
    tokens_in: ai.tokensIn,
    tokens_out: ai.tokensOut,
  });

  return json(req, toResponse(saved, false));
});
import { buildUserPrompt, SYSTEM_INSTRUCTION } from './prompt.ts';
import { analysisSchema, geminiResponseSchema, levelFrom } from './schema.ts';

export { sanitize } from './sanitize.ts';
export { analysisSchema, type Analysis } from './schema.ts';

const PRIMARY_MODEL = Deno.env.get('GEMINI_MODEL_2') ?? 'gemini-3.5-flash-lite';
const FALLBACK_MODEL = Deno.env.get('GEMINI_FALLBACK_MODEL') ?? '';
const TIMEOUT_MS = 20_000;
const MAX_TRIES_PER_MODEL = 3;
const MAX_OUTPUT_TOKENS = 4096;
const RETRYABLE_STATUSES = [429, 500, 502, 503, 504];

const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

async function fetchGemini(model: string, apiKey: string, body: string): Promise<Response> {
  let lastError = 'gemini_unknown';

  for (let attempt = 0; attempt < MAX_TRIES_PER_MODEL; attempt++) {
    let status = 0; // stays 0 on network error or timeout
    try {
      const response = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`,
        {
          method: 'POST',
          signal: AbortSignal.timeout(TIMEOUT_MS),
          headers: { 'Content-Type': 'application/json', 'x-goog-api-key': apiKey },
          body,
        },
      );
      if (response.ok) return response;

      status = response.status;
      const errorBody = await response.json().catch(() => null);
      lastError = `gemini_${status}: ${errorBody?.error?.message ?? 'unknown error'}`;
    } catch (e) {
      lastError = `gemini_network: ${e instanceof Error ? e.message : String(e)}`;
    }

    const retryable = status === 0 || RETRYABLE_STATUSES.includes(status);
    if (!retryable) break;
    if (attempt < MAX_TRIES_PER_MODEL - 1) {
      await sleep(1000 * 2 ** attempt + Math.random() * 300); // ~1s, 2s
    }
  }
  throw new Error(lastError);
}

async function fetchWithFallback(apiKey: string, body: string) {
  try {
    return { model: PRIMARY_MODEL, response: await fetchGemini(PRIMARY_MODEL, apiKey, body) };
  } catch (error) {
    if (!FALLBACK_MODEL) throw error;
    console.error('primary model failed, trying fallback:', String(error));
    return { model: FALLBACK_MODEL, response: await fetchGemini(FALLBACK_MODEL, apiKey, body) };
  }
}

function parseAnalysis(responseText: string) {
  const analysis = analysisSchema.parse(JSON.parse(responseText));

  // Derive levels in code so they always match likelihood and impact
  analysis.suggestedRiskLevel = levelFrom(analysis.likelihood, analysis.impact);
  for (const r of analysis.risks) r.level = levelFrom(r.likelihood, r.impact);

  return analysis;
}

export async function callGemini(piaData: Record<string, unknown>, computedRisk: object) {
  const apiKey = Deno.env.get('GEMINI_API_KEY');
  if (!apiKey) throw new Error('GEMINI_API_KEY is not set');

  const body = JSON.stringify({
    systemInstruction: { parts: [{ text: SYSTEM_INSTRUCTION }] },
    contents: [{ role: 'user', parts: [{ text: buildUserPrompt(piaData, computedRisk) }] }],
    generationConfig: {
      responseMimeType: 'application/json',
      responseSchema: geminiResponseSchema,
      maxOutputTokens: MAX_OUTPUT_TOKENS,
      temperature: 0.2,
    },
  });

  const { model, response } = await fetchWithFallback(apiKey, body);

  const result = await response.json();
  const candidate = result.candidates?.[0];
  const responseText = candidate?.content?.parts
    ?.map((p: { text?: string }) => p.text ?? '')
    .join('');

  if (!responseText) {
    throw new Error(`gemini_empty (finishReason: ${candidate?.finishReason ?? 'none'})`);
  }
  if (candidate.finishReason === 'MAX_TOKENS') throw new Error('gemini_truncated');

  return {
    analysis: parseAnalysis(responseText),
    tokensIn: result.usageMetadata?.promptTokenCount ?? null,
    tokensOut: result.usageMetadata?.candidatesTokenCount ?? null,
    model,
  };
}
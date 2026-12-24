import { z } from 'zod';

const MAX_ITEMS_PER_LIST = 10;
const MAX_SUMMARY_LENGTH = 1500;

const LOW_MEDIUM_HIGH = ['low', 'medium', 'high'] as const;
const RISK_LEVELS = ['low', 'medium', 'high', 'critical'] as const;

//-----------------------------------------------------------
// RESULT VALIDATION (Z0D)
//-----------------------------------------------------------

const rating = z.enum(LOW_MEDIUM_HIGH);
const riskLevel = z.enum(RISK_LEVELS);
const limitedList = <T extends z.ZodRawShape>(shape: T) =>
  z.array(z.object(shape)).max(MAX_ITEMS_PER_LIST);

export const analysisSchema = z.object({
  suggestedRiskLevel: riskLevel,
  likelihood: rating,
  impact: rating,
  residualRiskLevel: rating,
  summary: z.string().transform((s) => s.slice(0, MAX_SUMMARY_LENGTH)),
  risks: limitedList({
    risk: z.string(),
    likelihood: rating,
    impact: rating,
    level: riskLevel,
    justification: z.string(),
    section: z.string(),
  }),
  gaps: limitedList({ section: z.string(), issue: z.string() }),
  recommendations: limitedList({
    priority: rating,
    action: z.string(),
    relatedRisk: z.string(),
    effort: rating,
  }),
});

export type Analysis = z.infer<typeof analysisSchema>;

//-----------------------------------------------------------
// RESPONSE SHAPE (GEMINI)
//-----------------------------------------------------------

const text = { type: 'STRING' };
const oneOf = (values: readonly string[]) => ({ type: 'STRING', enum: values });
const objectOf = (properties: Record<string, object>) => ({
  type: 'OBJECT',
  properties,
  required: Object.keys(properties),
});
const listOf = (properties: Record<string, object>) => ({
  type: 'ARRAY',
  maxItems: MAX_ITEMS_PER_LIST,
  items: objectOf(properties),
});

const ratingType = oneOf(LOW_MEDIUM_HIGH);
const riskLevelType = oneOf(RISK_LEVELS);

export const geminiResponseSchema = objectOf({
  suggestedRiskLevel: riskLevelType,
  likelihood: ratingType,
  impact: ratingType,
  residualRiskLevel: ratingType,
  summary: text,
  risks: listOf({
    risk: text,
    likelihood: ratingType,
    impact: ratingType,
    level: riskLevelType,
    justification: text,
    section: text,
  }),
  gaps: listOf({ section: text, issue: text }),
  recommendations: listOf({
    priority: ratingType,
    action: text,
    relatedRisk: text,
    effort: ratingType,
  }),
});

//-----------------------------------------------------------
// RISK LEVEL
//-----------------------------------------------------------

const RANK = { low: 1, medium: 2, high: 3 } as const;
type Rating = keyof typeof RANK;

export function levelFrom(likelihood: Rating, impact: Rating) {
  const product = RANK[likelihood] * RANK[impact];
  if (product >= 9) return 'critical';
  if (product >= 6) return 'high';
  if (product >= 3) return 'medium';
  return 'low';
}
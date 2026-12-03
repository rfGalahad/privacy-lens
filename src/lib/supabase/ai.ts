import { supabase } from "@/lib/supabase/client";

//-----------------------------------------------------------
// TYPES
//-----------------------------------------------------------

export interface UserAIUsage {
  usedToday: number;
  usedThisMonth: number;
  dailyLimit: number;
  monthlyLimit: number;
}

//-----------------------------------------------------------
// CONSTANTS
//-----------------------------------------------------------

const DAILY_LIMIT = 5;
const MONTHLY_LIMIT = 50;

//-----------------------------------------------------------
// FUNCTIONS
//-----------------------------------------------------------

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
import { supabaseAdmin } from "./supabaseAdmin.ts";

export async function getPlan(serviceId: string, planName: string, durationDays: number) {
  const { data, error } = await supabaseAdmin
    .from("plans")
    .select("plan_id, price")
    .eq("service_id", serviceId)
    .eq("plan_name", planName)
    .eq("duration_days", durationDays)
    .single();
  if (error) throw error;
  return data;
}
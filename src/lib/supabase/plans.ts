import { supabase } from '@/lib/supabase/client';

//-----------------------------------------------------------
// QUERIES
//-----------------------------------------------------------

const SERVICE_ID = 'd4442c6d-0b3b-4a38-bbe2-387d5890d4ca';

export async function fetchPlans() {
  const { data, error } = await supabase
    .from('plans')
    .select('plan_id, plan_name, price, services(service_name)')
    .eq('service_id', SERVICE_ID)
    .order('price');

  if (error) throw error;
  return data;
}
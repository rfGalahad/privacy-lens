import { supabaseAdmin } from './supabaseAdmin.ts';

//-----------------------------------------------------------
// TYPES
//-----------------------------------------------------------

export interface NewUser {
  subscriberId: string;
  jobTitle?: string | null;
  roles?: string[];
  planId: string;
}

//-----------------------------------------------------------
// QUERIES
//-----------------------------------------------------------

/** Creates the Privacy Lens user via RPC and returns its id. Throws on failure. */
export async function addPdgPiaUser(input: NewUser): Promise<string> {
  const { data, error } = await supabaseAdmin.rpc('add_pdg_pia_user', {
    p_subscriber_id: input.subscriberId,
    p_job_title: input.jobTitle ?? null,
    p_roles: input.roles ?? ['analyst'],
    p_plan_id: input.planId,
  });
  if (error) throw error;
  return data as string;
}
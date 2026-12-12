import { supabaseAdmin } from './supabaseAdmin.ts';

/** True if the user has the admin role. Throws if the lookup fails. */
export async function isAdmin(userId: string): Promise<boolean> {
  const { data, error } = await supabaseAdmin
    .from('admins')
    .select('id')
    .eq('id', userId)
    .eq('role', 'admin')
    .maybeSingle();
  if (error) throw error;
  return !!data;
}
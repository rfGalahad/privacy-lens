import { cors, json } from '../_shared/cors.ts';
import { supabaseAdmin } from '../_shared/supabaseAdmin.ts';

Deno.serve(async (req) => {
  // Preflight
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: cors(req.headers.get('origin')) });
  }
  if (req.method !== 'POST') return json(req, { error: 'Method not allowed' }, 405);

  // 1. Authenticate the caller
  const token = req.headers.get('Authorization')?.replace(/^Bearer\s+/i, '');
  if (!token) return json(req, { error: 'Unauthorized' }, 401);

  const { data: { user }, error: userErr } = await supabaseAdmin.auth.getUser(token);
  if (userErr || !user) return json(req, { error: 'Unauthorized' }, 401);

  // 2. Only admins may call this
  const { data: adminRow, error: adminErr } = await supabaseAdmin
    .from('admins')
    .select('id')
    .eq('id', user.id)
    .eq('role', 'admin')
    .maybeSingle();
  if (adminErr) {
    console.error('admin lookup failed', adminErr);
    return json(req, { error: 'Admin lookup failed' }, 500);
  }
  if (!adminRow) return json(req, { error: 'Forbidden' }, 403);

  // 3. Validate input
  let body: {
    firstName?: string;
    lastName?: string;
    email?: string;
    jobTitle?: string;
    roles?: string[];
    planId?: string;
  };
  try {
    body = await req.json();
  } catch {
    return json(req, { error: 'Invalid JSON body' }, 400);
  }

  
  const firstName = body.firstName?.trim();
  const lastName = body.lastName?.trim();
  const email = body.email?.trim().toLowerCase();
  if (!firstName || !lastName || !email || !/^\S+@\S+\.\S+$/.test(email)) {
    return json(req, { error: 'firstName, lastName and a valid email are required' }, 400);
  }
  const planId = body.planId?.trim();
  if (!firstName || !lastName || !email || !planId || !/^\S+@\S+\.\S+$/.test(email)) {
    return json(req, { error: 'firstName, lastName, email and planId are required' }, 400);
  }

  // 4. Create the auth user
  // For test accounts, use instead:
  //   supabaseAdmin.auth.admin.createUser({ email, password: '…', email_confirm: true })
  const { data: created, error: authErr } =
    await supabaseAdmin.auth.admin.inviteUserByEmail(email);
  if (authErr) return json(req, { error: authErr.message }, 400);
  const authUserId = created.user.id;

  // 5. Subscriber + Privacy Lens user; undo the auth user on failure
  try {
    const { data: sub, error: subErr } = await supabaseAdmin
      .from('subscribers')
      .insert({
        auth_user_id: authUserId,
        first_name: firstName,
        last_name: lastName,
        email,
      })
      .select('subscriber_id')
      .single();
    if (subErr) throw subErr;

    const { data: userId, error: rpcErr } = await supabaseAdmin.rpc('add_privacy_lens_user', {
      p_subscriber_id: sub.subscriber_id,
      p_job_title: body.jobTitle ?? null,
      p_roles: body.roles ?? ['analyst'],
      p_plan_id: planId,
    });
    if (rpcErr) throw rpcErr;

    return json(req, { userId });
  } catch (e) {
    await supabaseAdmin.auth.admin.deleteUser(authUserId);
    return json(req, { error: (e as Error).message }, 400);
  }
});
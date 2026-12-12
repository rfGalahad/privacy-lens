import { cors, json } from '../_shared/cors.ts';
import { deleteAuthUser, getUserFromToken, inviteAuthUser } from '../_shared/auth.ts';
import { isAdmin } from '../_shared/admins.ts';
import { createSubscriber } from '../_shared/subscribers.ts';
import { addPdgPiaUser } from '../_shared/users.ts';

//-----------------------------------------------------------
// TYPES
//-----------------------------------------------------------

interface Body {
  firstName?: string;
  lastName?: string;
  email?: string;
  jobTitle?: string;
  roles?: string[];
  planId?: string;
}

//-----------------------------------------------------------
// FUNCTION
//-----------------------------------------------------------

Deno.serve(async (req) => {
  // Preflight
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: cors(req.headers.get('origin')) });
  }
  if (req.method !== 'POST') return json(req, { error: 'Method not allowed' }, 405);

  // 1. Authenticate the caller
  const token = req.headers.get('Authorization')?.replace(/^Bearer\s+/i, '');
  if (!token) return json(req, { error: 'Unauthorized' }, 401);

  const user = await getUserFromToken(token);
  if (!user) return json(req, { error: 'Unauthorized' }, 401);

  // 2. Only admins may call this
  try {
    if (!(await isAdmin(user.id))) return json(req, { error: 'Forbidden' }, 403);
  } catch (e) {
    console.error('admin lookup failed', e);
    return json(req, { error: 'Admin lookup failed' }, 500);
  }

  // 3. Validate input
  let body: Body;
  try {
    body = await req.json();
  } catch {
    return json(req, { error: 'Invalid JSON body' }, 400);
  }

  const firstName = body.firstName?.trim();
  const lastName = body.lastName?.trim();
  const email = body.email?.trim().toLowerCase();
  const planId = body.planId?.trim();
  if (!firstName || !lastName || !email || !planId || !/^\S+@\S+\.\S+$/.test(email)) {
    return json(
      req,
      { error: 'firstName, lastName, a valid email and planId are required' },
      400,
    );
  }

  // 4. Create the auth user
  let authUserId: string;
  try {
    authUserId = await inviteAuthUser(email);
  } catch (e) {
    return json(req, { error: (e as Error).message }, 400);
  }

  // 5. Subscriber + Privacy Lens user; undo the auth user on failure
  try {
    const subscriberId = await createSubscriber({ authUserId, firstName, lastName, email });
    const userId = await addPdgPiaUser({
      subscriberId,
      jobTitle: body.jobTitle,
      roles: body.roles,
      planId,
    });
    return json(req, { userId });
  } catch (e) {
    await deleteAuthUser(authUserId);
    return json(req, { error: (e as Error).message }, 400);
  }
});
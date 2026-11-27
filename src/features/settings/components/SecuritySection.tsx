import { useEffect, useState } from 'react';
import { ShieldCheck } from 'lucide-react';

import Alert from '@/components/feedback/Alert';
import Button from '@/components/ui/Button';
import { SectionCard } from '@/components/ui/SectionCard';
import { useAppForm } from '@/lib/form';
import { supabase } from '@/lib/supabase/client';
import { verifyClient } from '@/lib/supabase/verifyClient';

import { SignInMethods } from './SignInMethods';

//-----------------------------------------------------------
// CONSTANTS
//-----------------------------------------------------------

const MIN_LENGTH = 8;
const CODE_LENGTH = 6;

//-----------------------------------------------------------
// SECURITY SECTION
//-----------------------------------------------------------

export const SecuritySection = () => {

  const [email, setEmail] = useState('');
  const [providers, setProviders] = useState<string[]>([]);
  const [hasPassword, setHasPassword] = useState<boolean | null>(null);
  const [awaitingCode, setAwaitingCode] = useState(false);

  const [loading, setLoading] = useState(false);
  const [done, setDone] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    supabase.auth.getUser().then(({ data: { user } }) => {
      if (!user || cancelled) return;
      const list = user.identities?.map((i) => i.provider) ?? [];
      setEmail(user.email ?? '');
      setProviders(list);
      setHasPassword(list.includes('email') || user.user_metadata?.has_password === true);
    });
    return () => { cancelled = true; };
  }, []);

  const clearStatus = () => { setDone(null); setError(null); };

  const applyPassword = async (password: string, nonce?: string) => {
    const { error } = await supabase.auth.updateUser({
      password,
      data: { has_password: true },
      ...(nonce ? { nonce } : {}),
    });
    if (error) throw error;

    // Best effort: end every other session, keep this one
    await supabase.auth.signOut({ scope: 'others' });

    const wasSetting = !hasPassword;
    form.reset();
    setAwaitingCode(false);
    setHasPassword(true);
    setDone(wasSetting ? 'Password set. You can now sign in with email and password.' : 'Password updated.');
  };

  const form = useAppForm({
    defaultValues: { 
      current: '', 
      next: '', 
      confirm: '', 
      code: '' 
    },
    onSubmit: async ({ value }) => {
      clearStatus();
      setLoading(true);
      try {
        if (hasPassword) {
          // Verify on a throwaway client so the main session and auth events stay untouched
          const { error } = await verifyClient.auth.signInWithPassword({
            email,
            password: value.current,
          });
          if (error) throw new Error('Current password is incorrect.');
          await applyPassword(value.next);
        } else if (!awaitingCode) {
          // Google-only user: prove control of the inbox first
          const { error } = await supabase.auth.reauthenticate();
          if (error) throw error;
          setAwaitingCode(true);
        } else {
          await applyPassword(value.next, value.code.trim());
        }
      } catch (e) {
        setError(e instanceof Error ? e.message : 'Something went wrong.');
      } finally {
        setLoading(false);
      }
    },
  });

  const handleSignOutEverywhere = async () => {
    if (!window.confirm('Sign out of all devices, including this one?')) return;
    await supabase.auth.signOut({ scope: 'global' });
    // your auth listener / router should redirect to /login
  };

  if (hasPassword === null) return null; // or a skeleton

  const submitLabel = hasPassword
    ? 'Update Password'
    : awaitingCode ? 'Set Password' : 'Send verification code';

  return (
    <SectionCard icon={ShieldCheck} title="Security">
      <SignInMethods
        email={email}
        hasGoogle={providers.includes('google')}
        hasPassword={hasPassword}
      />

      {!hasPassword && (
        <Alert variant="info" className="mb-4 max-w-md">
          Add a password to also sign in with {email}. We'll email you a code to confirm it's you.
        </Alert>
      )}

      <div className="grid max-w-md grid-cols-1 gap-4">
        {hasPassword && (
          <form.AppField name="current" listeners={{ onChange: clearStatus }}>
            {(field) => (
              <field.TextField
                label="Current password"
                type="password"
                autoComplete="current-password"
              />
            )}
          </form.AppField>
        )}

        <form.AppField
          name="next"
          listeners={{ onChange: clearStatus }}
          validators={{
            onChange: ({ value }) =>
              value.length > 0 && value.length < MIN_LENGTH
                ? `Use at least ${MIN_LENGTH} characters`
                : undefined,
          }}
        >
          {(field) => (
            <field.TextField
              label={hasPassword ? 'New password' : 'Password'}
              type="password"
              autoComplete="new-password"
              disabled={awaitingCode}
              hint={`At least ${MIN_LENGTH} characters`}
            />
          )}
        </form.AppField>

        <form.AppField
          name="confirm"
          listeners={{ onChange: clearStatus }}
          validators={{
            onChangeListenTo: ['next'],
            onChange: ({ value, fieldApi }) =>
              value.length > 0 && value !== fieldApi.form.getFieldValue('next')
                ? 'Passwords do not match'
                : undefined,
          }}
        >
          {(field) => (
            <field.TextField
              label="Confirm password"
              type="password"
              autoComplete="new-password"
              disabled={awaitingCode}
            />
          )}
        </form.AppField>

        {!hasPassword && awaitingCode && (
          <form.AppField
            name="code"
            listeners={{
              onChange: ({ value, fieldApi }) => {
                clearStatus();
                // TextField owns onChange, so strip non-digits here
                const digits = value.replace(/\D/g, '');
                if (digits !== value) fieldApi.setValue(digits);
              },
            }}
          >
            {(field) => (
              <field.TextField
                label="Verification code"
                inputMode="numeric"
                autoComplete="one-time-code"
                maxLength={CODE_LENGTH}
                hint={`We sent a ${CODE_LENGTH}-digit code to ${email}`}
              />
            )}
          </form.AppField>
        )}
      </div>

      <div className="mt-5 flex flex-wrap items-center gap-4">
        <form.Subscribe selector={(s) => s.values}>
          {({ current, next, confirm, code }) => {
            const passwordsOk = next.length >= MIN_LENGTH && confirm === next;
            const canSubmit =
              !loading &&
              passwordsOk &&
              (hasPassword
                ? current.length > 0
                : !awaitingCode || code.trim().length >= CODE_LENGTH);

            return (
              <Button
                size="md"
                label={loading ? 'Please wait…' : submitLabel}
                disabled={!canSubmit}
                onClick={() => form.handleSubmit()}
              />
            );
          }}
        </form.Subscribe>

        <Button
          size="md"
          variant="text"
          label="Sign out of all devices"
          onClick={handleSignOutEverywhere}
        />
      </div>

      {done && <Alert variant="success" className="mt-4">{done}</Alert>}
      {error && <Alert variant="error" className="mt-4">{error}</Alert>}
    </SectionCard>
  );
};
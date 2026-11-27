import { User } from 'lucide-react';
import { useEffect, useState } from 'react';
import { SectionCard } from '@/components/ui/SectionCard';
import Alert from '@/components/feedback/Alert';
import Button from '@/components/ui/Button';
import { useAppForm } from '@/lib/form';
import { useAuth } from '@/features/auth';
import { getProfile, updateProfile, type Profile, type ProfileInput } from '@/lib/supabase/profiles';
import { ProfileSkeleton } from './ProfileSkeleton';


const SUFFIX_OPTIONS = ['Jr.', 'Sr.', 'II', 'III', 'IV', 'V'].map((suffix) => ({
  value: suffix,
  label: suffix,
}));

const required = (label: string) => ({ value }: { value: string }) =>
  value.trim().length === 0 ? `${label} is required` : undefined;

const validPhone = ({ value }: { value: string }) =>
  value && !/^[+\d][\d\s()-]{6,19}$/.test(value.trim())
    ? 'Enter a valid phone number'
    : undefined;

type LoadResult = {
  userId: string;
  profile: Profile | null;
  error: string | null;
};

export const ProfileSection = () => {
  const { user } = useAuth();
  const userId = user?.id;
  const [result, setResult] = useState<LoadResult | null>(null);

  useEffect(() => {
    if (!userId) return;
    let cancelled = false;

    getProfile(userId)
      .then((profile) => {
        if (!cancelled) setResult({ userId, profile, error: null });
      })
      .catch((e) => {
        if (!cancelled) {
          setResult({
            userId,
            profile: null,
            error: e instanceof Error ? e.message : 'Failed to load profile.',
          });
        }
      });

    return () => { cancelled = true; };
  }, [userId]);

  // Derived, no extra state. Also handles the user changing mid-session.
  const current = result?.userId === userId ? result : null;
  const loading = !!userId && !current;
  const profile = current?.profile ?? null;
  const loadError = current?.error ?? null;

  return (
    <SectionCard icon={User} title="Profile">
      {loading && <ProfileSkeleton/>}
      {loadError && <Alert variant="error">{loadError}</Alert>}
      {!loading && !loadError && !profile && (
        <Alert variant="info">No subscriber profile is linked to this account.</Alert>
      )}
      {profile && <ProfileForm profile={profile} email={user?.email ?? ''} />}
    </SectionCard>
  );
};


const ProfileForm = ({ profile, email }: { profile: Profile; email: string }) => {

  const [justSaved, setJustSaved] = useState(false);
  const [saveError, setSaveError] = useState<string | null>(null);

  const form = useAppForm({
    defaultValues: {
      firstName: profile.firstName,
      middleName: profile.middleName,
      lastName: profile.lastName,
      suffix: profile.suffix,
      email,
      contactNumber: profile.contactNumber,
      jobTitle: profile.jobTitle,
    },
    onSubmit: async ({ value, formApi }) => {
      setSaveError(null);

      const input: ProfileInput = {
        firstName: value.firstName,
        middleName: value.middleName,
        lastName: value.lastName,
        suffix: value.suffix,
        contactNumber: value.contactNumber,
        jobTitle: value.jobTitle,
      };

      try {
        await updateProfile(profile.subscriberId, input);
        formApi.reset({
          ...value,
          firstName: value.firstName.trim(),
          middleName: value.middleName.trim(),
          lastName: value.lastName.trim(),
          suffix: value.suffix.trim(),
          contactNumber: value.contactNumber.trim(),
          jobTitle: value.jobTitle.trim(),
        });
        setJustSaved(true);
      } catch (e) {
        setSaveError(e instanceof Error ? e.message : 'Could not save your profile.');
      }
    },
  });

  const clearStatus = {
    onChange: () => { setJustSaved(false); setSaveError(null); },
  };

  return (
    <>
      <form
        onSubmit={(e) => {
          e.preventDefault();
          e.stopPropagation();
          form.handleSubmit();
        }}
      >
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          <form.AppField name="firstName" listeners={clearStatus}
            validators={{ onChange: required('First name') }}>
            {(field) => <field.TextField label="First name" required maxLength={100} />}
          </form.AppField>

          <form.AppField name="middleName" listeners={clearStatus}>
            {(field) => <field.TextField label="Middle name" maxLength={100} />}
          </form.AppField>

          <form.AppField name="lastName" listeners={clearStatus}
            validators={{ onChange: required('Last name') }}>
            {(field) => <field.TextField label="Last name" required maxLength={100} />}
          </form.AppField>

          <form.AppField name="suffix" listeners={clearStatus}>
            {(field) => (
              <field.ComboBox
                label="Suffix"
                placeholder="None"
                options={SUFFIX_OPTIONS}
                clearable
              />
            )}
          </form.AppField>

          <form.AppField name="email">
            {(field) => (
              <field.TextField
                label="Email"
                type="email"
                disabled
                hint="Your sign-in email. Change it from the security section."
              />
            )}
          </form.AppField>

          <form.AppField name="contactNumber" listeners={clearStatus}
            validators={{ onChange: validPhone }}>
            {(field) => <field.TextField label="Contact number" type="tel" maxLength={20} />}
          </form.AppField>

          <form.AppField name="jobTitle" listeners={clearStatus}>
            {(field) => <field.TextField label="Job title" maxLength={100} />}
          </form.AppField>
        </div>

        <form.Subscribe
          selector={(s) => ({
            isDefaultValue: s.isDefaultValue,
            canSubmit: s.canSubmit,
            isSubmitting: s.isSubmitting,
          })}
        >
          {({ isDefaultValue, canSubmit, isSubmitting }) => (
            <div className="mt-5 flex items-center gap-3">
              <Button
                size="md"
                type="submit"
                label={isSubmitting ? 'Saving…' : 'Save Changes'}
                disabled={isDefaultValue || !canSubmit || isSubmitting}
              />
              {!isDefaultValue && (
                <Button
                  size="md"
                  variant="text"
                  label="Discard"
                  type="button"
                  disabled={isSubmitting}
                  onClick={() => { form.reset(); setSaveError(null); }}
                />
              )}
            </div>
          )}
        </form.Subscribe>
      </form>

      {justSaved && <Alert variant="success" className="mt-4">Profile updated.</Alert>}
      {saveError && <Alert variant="error" className="mt-4">{saveError}</Alert>}
    </>
  );
};
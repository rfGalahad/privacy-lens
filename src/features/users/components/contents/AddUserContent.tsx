import { useMemo } from 'react';
import { useQuery } from '@tanstack/react-query';
import { useAppForm } from '@/lib/form';
import { availableSubscribersQuery, plansQuery } from '@/lib/supabase/users';

//-----------------------------------------------------------
// TYPES
//-----------------------------------------------------------

export const ADD_USER_FORM_ID = 'add-user-form';

export type AddUserMode = 'existing' | 'new';

export interface AddUserFormValues {
  mode: AddUserMode;
  subscriberId: string;
  planId: string;          // new
  jobTitle: string;
  firstName: string;
  lastName: string;
  email: string;
}

interface AddUserContentProps {
  onSubmit: (values: AddUserFormValues) => void;
  errorMessage?: string;
}

//-----------------------------------------------------------
// CONSTANTS
//-----------------------------------------------------------

const MODE_OPTIONS = [
  { value: 'existing', label: 'Existing subscriber' },
  { value: 'new', label: 'New person' },
];

const required = (message: string) => ({ value }: { value: string }) =>
  value.trim() ? undefined : message;

const validEmail = ({ value }: { value: string }) =>
  /^\S+@\S+\.\S+$/.test(value.trim()) ? undefined : 'Enter a valid email';

//-----------------------------------------------------------
// CONTENT
//-----------------------------------------------------------

export const AddUserContent = ({ onSubmit, errorMessage }: AddUserContentProps) => {

  const { data: subscribers, isPending, isError } = useQuery(availableSubscribersQuery);
  const { data: plans, isPending: plansPending } = useQuery(plansQuery);

  const planOptions = useMemo(
  () =>
    (plans ?? []).map((p) => {
      const service = Array.isArray(p.services) ? p.services[0] : p.services;
      return {
        value: String(p.plan_id),
        label: `${p.plan_name}${service ? ` (${service.service_name})` : ''} — ${p.price}`,
      };
    }),
  [plans],
);

  const subscriberOptions = useMemo(
    () =>
      (subscribers ?? []).map((s) => ({
        value: String(s.subscriber_id),
        label: `${s.first_name} ${s.last_name} — ${s.email}`,
      })),
    [subscribers],
  );

  const form = useAppForm({
    defaultValues: {
      mode: 'existing',
      subscriberId: '',
      planId: '',  
      jobTitle: '',
      firstName: '',
      lastName: '',
      email: '',
    } as AddUserFormValues,
    onSubmit: ({ value }) => onSubmit(value),
  });

  return (
    <form
      id={ADD_USER_FORM_ID}
      onSubmit={(e) => {
        e.preventDefault();
        e.stopPropagation();
        form.handleSubmit();
      }}
      className="flex flex-col gap-4"
    >
      <form.AppField name="mode">
        {(field) => <field.RadioGroup legend="Add" options={MODE_OPTIONS} layout="horizontal" />}
      </form.AppField>

      <form.Subscribe selector={(s) => s.values.mode}>
        {(mode) => (
          <form.AppField
            name="planId"
            validators={{
              onSubmit: ({ value, fieldApi }) =>
                fieldApi.form.state.values.mode === 'new' && !value
                  ? 'Select a plan'
                  : undefined,
            }}
          >
            {(field) => (
              <field.ComboBox
                label="Plan"
                placeholder={
                  plansPending
                    ? 'Loading…'
                    : mode === 'new'
                      ? 'Select a plan'
                      : 'Keep current subscription'
                }
                options={planOptions}
              />
            )}
          </form.AppField>
        )}
      </form.Subscribe>

      <form.Subscribe selector={(s) => s.values.mode}>
        {(mode) =>
          mode === 'existing' ? (
            <form.AppField
              name="subscriberId"
              validators={{ onSubmit: required('Select a subscriber') }}
            >
              {(field) => (
                <field.ComboBox
                  label="Subscriber"
                  placeholder={isPending ? 'Loading…' : 'Select a subscriber'}
                  options={subscriberOptions}
                />
              )}
            </form.AppField>
          ) : (
            <>
              <form.AppField name="firstName" validators={{ onSubmit: required('Required') }}>
                {(field) => <field.TextField label="First name" />}
              </form.AppField>
              <form.AppField name="lastName" validators={{ onSubmit: required('Required') }}>
                {(field) => <field.TextField label="Last name" />}
              </form.AppField>
              <form.AppField name="email" validators={{ onSubmit: validEmail }}>
                {(field) => <field.TextField label="Email" />}
              </form.AppField>
            </>
          )
        }
      </form.Subscribe>

      <form.AppField name="jobTitle">
        {(field) => <field.TextField label="Job title" />}
      </form.AppField>

      {isError && <p className="text-sm text-danger">Couldn't load subscribers.</p>}
      {errorMessage && <p className="text-sm text-danger">{errorMessage}</p>}
    </form>
  );
};

export default AddUserContent;
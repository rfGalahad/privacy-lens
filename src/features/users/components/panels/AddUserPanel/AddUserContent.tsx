import { useEffect, useMemo } from 'react';
import { useQuery } from '@tanstack/react-query';
import { UserCheck, UserPlus } from 'lucide-react';

import { useAppForm } from '@/lib/form';
import ToggleGroup, { type ToggleGroupOption } from '@/components/ui/ToggleGroup';
import { availableSubscribersQuery } from '@/features/users';
import { plansQuery } from '@/features/subscription';
import { useToast } from '@/components/ui/Toast';

//-----------------------------------------------------------
// TYPES
//-----------------------------------------------------------

export const ADD_USER_FORM_ID = 'add-user-form';

export type AddUserMode = 'existing' | 'new';

export interface AddUserFormValues {
  mode: AddUserMode;
  subscriberId: string;
  planId: string;          
  jobTitle: string;
  firstName: string;
  lastName: string;
  email: string;
}

interface AddUserContentProps {
  onSubmit: (values: AddUserFormValues) => void;
}

//-----------------------------------------------------------
// CONSTANTS
//-----------------------------------------------------------

const MODE_OPTIONS: ToggleGroupOption<AddUserMode>[] = [
  { value: 'existing', label: 'Existing subscriber', icon: <UserCheck size={16} /> },
  { value: 'new',      label: 'New person',          icon: <UserPlus size={16} />  },
];

const required = (message: string) => ({ value }: { value: string }) =>
  value.trim() ? undefined : message;

const validEmail = ({ value }: { value: string }) =>
  /^\S+@\S+\.\S+$/.test(value.trim()) ? undefined : 'Enter a valid email';

//-----------------------------------------------------------
// CONTENT
//-----------------------------------------------------------

export const AddUserContent = ({ onSubmit }: AddUserContentProps) => {

  const toast = useToast();

  // FETCH ALL AVAILABLE SUBSCRIBERS WITHOUT PDG_PIA SUBSCRIPTION
  const { 
    data: subscribers, 
    isPending, 
    isError 
  } = useQuery(availableSubscribersQuery);
  
  // FETCH ALL PDG_PIA PLANS
  const { 
    data: plans,       
    isPending: plansPending 
  } = useQuery(plansQuery());

  const subscriberOptions = useMemo(
    () =>
      (subscribers ?? []).map((s) => ({
        value: String(s.subscriber_id),
        label: `${s.first_name} ${s.last_name} — ${s.email}`,
      })),
    [subscribers],
  );

  const planOptions = useMemo(
    () =>
      (plans ?? []).map((p) => {
        return {
          value: String(p.plan_id),
          label: `${p.plan_name} — ${p.price}`,
        };
      }),
    [plans],
  );

  useEffect(() => {
    if (isError) toast.error("Couldn't load subscribers.");
  }, [isError, toast]);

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
        {(field) => (
          <ToggleGroup
            className="w-full"
            ariaLabel="Add"
            options={MODE_OPTIONS}
            value={field.state.value}
            onChange={field.handleChange}
          />
        )}
      </form.AppField>

      {/* PLAN */}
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

      {/* SUBSCIRBER / NEW USER'S NAME */}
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

      {/* JOB TITLE */}
      <form.AppField name="jobTitle">
        {(field) => <field.TextField label="Job title" />}
      </form.AppField>
    </form>
  );
};

export default AddUserContent;
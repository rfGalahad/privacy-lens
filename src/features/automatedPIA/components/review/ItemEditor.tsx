import { useAppForm } from '@/lib/form';
import type { FieldConfig } from '../../constants/reviewFields';
import { Button } from '@/components/ui';

//-----------------------------------------------------------
// TYPES
//-----------------------------------------------------------

type ItemEditorProps = {
  fields: FieldConfig[];
  initialValues?: Record<string, string>;
  submitLabel: string;
  onSave: (values: Record<string, string>) => void;
  onCancel: () => void;
};

//-----------------------------------------------------------
// HELPERS
//-----------------------------------------------------------

const defaultValue = (field: FieldConfig) =>
  field.type === 'select' ? (field.options?.includes('medium') ? 'medium' : field.options?.[0] ?? '') : '';

const capitalize = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);

const required = ({ value }: { value: string }) => (value?.trim() ? undefined : 'Required');

//-----------------------------------------------------------
// MAIN COMPONENT
//-----------------------------------------------------------

export const ItemEditor = ({
  fields,
  initialValues,
  submitLabel,
  onSave,
  onCancel,
}: ItemEditorProps) => {
  const form = useAppForm({
    defaultValues: Object.fromEntries(
      fields.map((f) => [f.key, initialValues?.[f.key] ?? defaultValue(f)]),
    ) as Record<string, string>,
    onSubmit: ({ value }) => onSave(value),
  });

  return (
    <div className="flex flex-col gap-3 rounded-sm border border-accent/40 bg-surface-2 p-4">
      {fields.map((config) => (
        <form.AppField key={config.key} name={config.key} validators={{ onChange: required }}>
          {(field) =>
            config.type === 'select' ? (
              <field.ComboBox
                label={config.label}
                size="sm"
                clearable={false}
                options={(config.options ?? []).map((o) => ({ label: capitalize(o), value: o }))}
              />
            ) : (
              <field.TextField
                label={config.label}
                size="sm"
                {...(config.type === 'textarea'
                  ? { multiline: true as const, rows: 3, maxLength: 1000 }
                  : { type: 'text', maxLength: 200 })}
              />
            )
          }
        </form.AppField>
      ))}

      <div className="flex justify-end gap-2">
        <Button variant="outlined" size="sm" label="Cancel" onClick={onCancel} />

        <form.Subscribe
          selector={(state) => fields.every((f) => state.values[f.key]?.trim())}
        >
          {(canSave) => (
            <Button
              variant="filled"
              color="accent"
              size="sm"
              label={submitLabel}
              disabled={!canSave}
              onClick={() => void form.handleSubmit()}
            />
          )}
        </form.Subscribe>
      </div>
    </div>
  );
};
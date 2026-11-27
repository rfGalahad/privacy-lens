import { Plus } from 'lucide-react';
import { createContext, useContext, useState, type ComponentProps } from 'react';

import { Button } from '@/components/ui';
import { Item, ItemActions, ItemFooter, ItemIndicator, type ItemTone } from '@/components/ui/Item';
import { cn } from '@/lib/cn';
import type { ResultMode, ReviewActions, ReviewDecision, ReviewItem as ReviewItemData } from '../../types/review';

import { ItemEditor } from './ItemEditor';
import type { FieldConfig } from '../../constants/reviewFields';

/* ---------- Context ---------- */

type ReviewItemContextValue = {
  item: ReviewItemData<object>;
  mode: ResultMode;
  fields: FieldConfig[];
  actions: ReviewActions;
  isEditing: boolean;
  setIsEditing: (value: boolean) => void;
};

const ReviewItemContext = createContext<ReviewItemContextValue | null>(null);

const useReviewItem = () => {
  const ctx = useContext(ReviewItemContext);
  if (!ctx) throw new Error('ReviewItem parts must be used inside <ReviewItem>');
  return ctx;
};

/* ---------- Root ---------- */

type ReviewItemProps = Omit<ComponentProps<typeof Item>, 'variant'> & {
  item: ReviewItemData<object>;
  mode: ResultMode;
  fields: FieldConfig[];
  actions: ReviewActions;
};

export const ReviewItem = ({ item, mode, fields, actions, className, children, ...props }: ReviewItemProps) => {
  const [isEditing, setIsEditing] = useState(false);

  if (mode === 'finalized' && item.decision === 'rejected') return null;

  return (
    <ReviewItemContext.Provider value={{ item, mode, fields, actions, isEditing, setIsEditing }}>
      <Item data-slot="review-item" variant="stacked" className={className} {...props}>
        {children}
      </Item>
    </ReviewItemContext.Provider>
  );
};

/* ---------- Body: the read-only content ---------- */

export const ReviewItemBody = ({ className, ...props }: ComponentProps<'div'>) => {
  const { item, mode, isEditing } = useReviewItem();
  if (isEditing) return null;

  const dimmed = item.decision === 'rejected' && mode === 'review';
  return <div data-slot="review-item-body" className={cn(dimmed && 'opacity-50', className)} {...props} />;
};

/* ---------- Editor: replaces the body while editing ---------- */

export const ReviewItemEditor = () => {
  const { item, fields, actions, isEditing, setIsEditing } = useReviewItem();
  if (!isEditing) return null;

  return (
    <ItemEditor
      fields={fields}
      initialValues={item as unknown as Record<string, string>}
      submitLabel="Save changes"
      onCancel={() => setIsEditing(false)}
      onSave={(values) => {
        actions.edit(item.id, values);
        setIsEditing(false);
      }}
    />
  );
};

/* ---------- Footer, status, actions ---------- */

export const ReviewItemFooter = (props: ComponentProps<typeof ItemFooter>) => {
  const { mode, isEditing } = useReviewItem();
  if (isEditing || mode === 'view') return null;
  return <ItemFooter data-slot="review-item-footer" {...props} />;
};

const DECISION_TONE: Record<ReviewDecision | 'analyst', ItemTone> = {
  accepted: 'success',
  edited: 'warning',
  rejected: 'error',
  pending: 'muted',
  analyst: 'accent',
};

export const ReviewItemStatus = ({ className, ...props }: ComponentProps<'span'>) => {
  const { item } = useReviewItem();
  const isAnalyst = item.source === 'analyst';

  return (
    <span
      data-slot="review-item-status"
      className={cn('flex items-center gap-1.5 text-xs font-medium capitalize text-text-muted', className)}
      {...props}
    >
      <ItemIndicator size="sm" tone={DECISION_TONE[isAnalyst ? 'analyst' : item.decision]} />
      {isAnalyst ? 'Added by analyst' : item.decision}
    </span>
  );
};

const ActionButton = ({
  label,
  danger,
  onClick,
}: {
  label: string;
  danger?: boolean;
  onClick: () => void;
}) => (
  <Button
    variant="text"
    size="sm"
    color={danger ? 'danger' : 'muted'}
    label={label}
    className="text-xs"
    onClick={onClick}
  />
);

/** Default Accept / Edit / Reject / Undo set. Only renders in review mode. */
export const ReviewItemActions = (props: ComponentProps<typeof ItemActions>) => {
  const { item, mode, actions, setIsEditing } = useReviewItem();
  if (mode !== 'review') return null;

  const { decision, id } = item;
  const isRejected = decision === 'rejected';

  return (
    <ItemActions data-slot="review-item-actions" {...props}>
      {decision === 'pending' && (
        <ActionButton label="Accept" onClick={() => actions.decide(id, 'accepted')} />
      )}
      {!isRejected && (
        <>
          <ActionButton label="Edit" onClick={() => setIsEditing(true)} />
          <ActionButton danger label="Reject" onClick={() => actions.decide(id, 'rejected')} />
        </>
      )}
      {decision !== 'pending' && decision !== 'edited' && (
        <ActionButton label="Undo" onClick={() => actions.decide(id, 'pending')} />
      )}
    </ItemActions>
  );
};

/* ---------- AddItem ---------- */

export const AddItem = ({
  label,
  fields,
  onAdd,
}: {
  label: string;
  fields: FieldConfig[];
  onAdd: (values: Record<string, string>) => void;
}) => {
  const [isOpen, setIsOpen] = useState(false);

  if (isOpen) {
    return (
      <div className="mt-4 border-t border-border pt-4">
        <ItemEditor
          fields={fields}
          submitLabel="Add"
          onCancel={() => setIsOpen(false)}
          onSave={(values) => {
            onAdd(values);
            setIsOpen(false);
          }}
        />
      </div>
    );
  }

  return (
    <Button
      label={label}
      size='sm'
      prefixIcon={Plus}
      onClick={() => setIsOpen(true)}
    />
  );
};
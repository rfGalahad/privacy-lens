import { UserCheck } from 'lucide-react';
import { Button } from '@/components/ui';
import { Dialog } from '@/components/ui/Dialog';
import { useAssignReviewer } from '../../hooks/useAssignReviewer';

//-----------------------------------------------------------
// TYPES
//-----------------------------------------------------------

interface Props {
  open: boolean;
  onClose: () => void;
  piaId: string;
  piaTitle?: string;
  ownerId?: string | null;
  currentReviewerId?: string | null;
  currentReviewerName?: string | null;
}

//-----------------------------------------------------------
// COMPONENT
//-----------------------------------------------------------

export const AssignReviewerDialog = ({
  open,
  onClose,
  piaId,
  piaTitle,
  ownerId,
  currentReviewerId,
  currentReviewerName,
}: Props) => {
  const assign = useAssignReviewer({
    open,
    piaId,
    piaTitle,
    ownerId,
    currentReviewerId,
    onClose,
  });

  return (
    <Dialog
      open={open}
      onClose={assign.close}
      closeOnOverlayClick={false}
      icon={<UserCheck />}
      title={currentReviewerName ? 'Reassign reviewer' : 'Assign reviewer'}
      size="sm"
      footer={
        <>
          <Button
            size="sm"
            variant="outlined"
            label="Cancel"
            disabled={assign.isPending}
            onClick={assign.close}
          />
          <Button
            size="sm"
            color="accent"
            label={assign.isPending ? 'Assigning…' : 'Assign'}
            disabled={!assign.canSubmit}
            onClick={assign.submit}
          />
        </>
      }
    >
      {currentReviewerName && (
        <p className="mb-3">
          {`Currently assigned to ${currentReviewerName}.`}
        </p>
      )}
      
      {assign.isLoading ? (
        <p className="text-text-muted">Loading reviewers…</p>
      ) : assign.isError ? (
        <p className="text-text-muted">Couldn’t load reviewers.</p>
      ) : assign.reviewers.length === 0 ? (
        <p className="text-text-muted">No reviewers found.</p>
      ) : (
        <fieldset className="flex flex-col gap-1">
          <legend className="sr-only">Reviewer</legend>
          {assign.reviewers.map((r) => (
            <label
              key={r.id}
              className="flex cursor-pointer items-center gap-3 rounded-md px-3 py-2 hover:bg-hover has-checked:bg-selected"
            >
              <input
                type="radio"
                name="reviewer"
                value={r.id}
                checked={assign.selected === r.id}
                onChange={() => assign.select(r.id)}
                className="accent-accent"
              />
              <span className="text-text-primary">{r.name}</span>
            </label>
          ))}
        </fieldset>
      )}
    </Dialog>
  );
};
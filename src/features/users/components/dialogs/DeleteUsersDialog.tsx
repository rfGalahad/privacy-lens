import { Trash2 } from 'lucide-react';
import { Button, Dialog } from '@/components/ui';
import type { useDeleteUsers } from '../../hooks/useDeleteUsers';

//-----------------------------------------------------------
// TYPES
//-----------------------------------------------------------

type DeleteDialogState = ReturnType<typeof useDeleteUsers>['dialog'];

interface DeleteUsersDialogProps {
  dialog: DeleteDialogState;
  isDeleting: boolean;
}

//-----------------------------------------------------------
// DIALOG
//-----------------------------------------------------------

export const DeleteUsersDialog = ({ dialog, isDeleting }: DeleteUsersDialogProps) => {
  const { open, onClose, onConfirm, count, target } = dialog;

  const isMultiple = count > 1;

  const title = isMultiple ? `Delete ${count} users?` : 'Delete user?';

  const subject = target
    ? `${target.fullName} (${target.email})`
    : `${count} ${count === 1 ? 'user' : 'users'}`;

  const confirmLabel = isDeleting
    ? 'Deleting…'
    : isMultiple
      ? `Delete ${count} users`
      : 'Delete user';

  return (
    <Dialog
      open={open}
      onClose={onClose}
      role="alertdialog"
      size="md"
      icon={<Trash2 className="text-danger" />}
      title={title}
      closeOnOverlayClick={!isDeleting}
      closeOnEscape={!isDeleting}
      hideCloseButton={isDeleting}
      footer={
        <>
          <Button
            size="sm"
            variant="outlined"
            label="Cancel"
            disabled={isDeleting}
            onClick={onClose}
          />
          <Button
            size="sm"
            color="danger"
            label={confirmLabel}
            prefixIcon={Trash2}
            disabled={isDeleting}
            onClick={onConfirm}
          />
        </>
      }
    >
      <p className='py-3'>
        <span className="font-medium text-text-primary">{subject}</span> will be permanently
        deleted. This can’t be undone.
      </p>
    </Dialog>
  );
};
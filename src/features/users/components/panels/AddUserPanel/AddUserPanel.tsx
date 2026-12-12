import { Button, SidePanel } from "@/components/ui";
import AddUserContent, { ADD_USER_FORM_ID, type AddUserFormValues } from "./AddUserContent";

//-----------------------------------------------------------
// TYPES
//-----------------------------------------------------------

interface AddUserPanelProps {
  open: boolean;
  isPending: boolean;
  error?: Error | null;
  onClose: () => void;
  onSubmit: (values: AddUserFormValues) => void;
}

//-----------------------------------------------------------
// PANEL
//-----------------------------------------------------------

export const AddUserPanel = ({ 
  open, 
  isPending, 
  onClose, 
  onSubmit 
}: AddUserPanelProps) => (
  <SidePanel
    open={open}
    onClose={() => !isPending && onClose()}
    title="Add user"
    description="New users are added as Analysts."
    ariaLabel="Add user"
    side="right"
    size="lg"
    closeOnOverlayClick={!isPending}
    closeOnEscape={!isPending}
    footer={
      <>
        <Button 
          size="sm" 
          variant="outlined" 
          label="Cancel" 
          disabled={isPending} 
          onClick={onClose} 
        />
        <Button 
          size="sm" 
          type="submit" 
          form={ADD_USER_FORM_ID} 
          label="Add user" 
          loading={isPending} 
        />
      </>
    }
  >
    <AddUserContent onSubmit={onSubmit} />
  </SidePanel>
);
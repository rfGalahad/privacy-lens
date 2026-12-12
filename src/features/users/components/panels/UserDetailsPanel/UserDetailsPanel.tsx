import { SidePanel } from '@/components/ui';
import type { UserRow } from '@/lib/supabase/users';
import { UserDetailsContent } from './UserDetailsContent';

//-----------------------------------------------------------
// TYPES
//-----------------------------------------------------------

interface UserDetailsPanelProps {
  open: boolean;
  user: UserRow | null;
  onClose: () => void;
}

//-----------------------------------------------------------
// PANEL
//-----------------------------------------------------------

export const UserDetailsPanel = ({ open, user, onClose }: UserDetailsPanelProps) => (
  <SidePanel
    open={open}
    onClose={onClose}
    title={user?.fullName}
    description={user?.email}
    ariaLabel="User details"
    side="right"
    size="lg"
  >
    {user && <UserDetailsContent user={user} />}
  </SidePanel>
);
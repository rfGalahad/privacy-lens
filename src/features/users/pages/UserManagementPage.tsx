import { useMemo, type CSSProperties } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Plus, Trash2 } from 'lucide-react';

import { useListFilters } from '@/hooks/useListFilters';
import { Button, DataTable, TableFilters } from '@/components/ui';

import { useDeleteUsers } from '../hooks/useDeleteUsers';
import { useUserDetailsPanel } from '../hooks/useUserDetailsPanel';
import { useAddUserPanel } from '../hooks/useAddUserPanel';
import { getUserColumns } from '../columns/userColumns';
import { AddUserPanel } from '../components/panels/AddUserPanel';
import { UserDetailsPanel } from '../components/panels/UserDetailsPanel';
import { DeleteUsersDialog } from '../components/dialogs/DeleteUsersDialog';
import { DEFAULTS, EMPTY, FILTERS, searchBy, sortBy, match } from '../constants/userManagementFilters';
import { usersQuery } from '../api/queries';

//-----------------------------------------------------------
// CONSTANTS
//-----------------------------------------------------------

const STAGGER_MS = 40;
const MAX_STAGGERED = 8;

//-----------------------------------------------------------
// PAGE
//-----------------------------------------------------------

export const UserManagementPage = () => {

  const deleteUser = useDeleteUsers();
  const userDetails = useUserDetailsPanel();
  const addUser = useAddUserPanel();

  // FETCH PDG_PIA_USERS LIST
  const {
    data,
    isPending,
    isError,
    error,
    refetch
  } = useQuery(usersQuery);

  // HANDLE FILTERS
  const { form, items, isDirty, reset } = useListFilters({
    items: data ?? EMPTY,
    defaultValues: DEFAULTS,
    searchBy,
    match,
    sortBy,
  });

  // GET COLUMNS
  const columns = useMemo(
    () => getUserColumns({ onView: userDetails.view, onDelete: deleteUser.requestDelete }),
    [userDetails.view, deleteUser.requestDelete],
  );


  return (
    <div className="mx-auto flex w-full flex-col gap-6">
      {/* HEADER */}
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-text-primary">User Management</h1>
        <Button
          size="sm"
          variant="filled"
          label="Add user"
          prefixIcon={Plus}
          onClick={addUser.openPanel}
        />
      </div>

      {/* FILTERS */}
      <TableFilters
        form={form}
        isDirty={isDirty}
        onReset={reset}
        search={{ placeholder: 'Search by name, email or role' }}
        filters={FILTERS}
        actions={
          deleteUser.selected.size > 0 && (
            <Button
              size="sm"
              variant="filled"
              color="danger"
              label={deleteUser.isDeleting ? 'Deleting…' : `Delete (${deleteUser.selected.size})`}
              prefixIcon={Trash2}
              disabled={deleteUser.isDeleting}
              onClick={deleteUser.requestDeleteSelected}
            />
          )
        }
      />

      {/* TABLE */}
      <DataTable
        columns={columns}
        data={items}
        isPending={isPending}
        isError={isError}
        error={error}
        onRetry={() => refetch()}
        defaultSort={{ key: 'createdAt', direction: 'desc' }}
        getRowKey={(u) => String(u.userId)}
        selectable
        selectedKeys={deleteUser.selected}
        onSelectionChange={deleteUser.setSelected}
        getRowLabel={(u) => `Select ${u.fullName}`}
        getRowProps={(_, index) => ({
          className: 'enter-row-fade',
          style: {
            '--enter-delay': `${Math.min(index, MAX_STAGGERED) * STAGGER_MS}ms`,
          } as CSSProperties,
        })}
        emptyMessage="No users match this filter."
        itemLabel="Users"
      />

      {/* USER DETAILS - SIDE PANEL */}
      <UserDetailsPanel
        open={userDetails.open}
        user={userDetails.user}
        onClose={userDetails.close}
      />

      {/* ADD USER - SIDE PANEL */}
      <AddUserPanel
        open={addUser.open}
        isPending={addUser.isPending}
        onClose={addUser.close}
        onSubmit={addUser.submit}
      />

      {/* DELETE USER - CONFIRM DIALOG */}
      <DeleteUsersDialog 
        dialog={deleteUser.dialog} 
        isDeleting={deleteUser.isDeleting} 
      />
    </div>
  );
};
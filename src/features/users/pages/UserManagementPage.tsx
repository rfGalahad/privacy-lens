import { useMemo, useState, type CSSProperties } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Eye, Plus, Trash2 } from 'lucide-react';

import { useListFilters } from '@/hooks/useListFilters';
import { formatDate } from '@/utils/date';
import { Button, DataTable, IconButton, TableFilters, SidePanel, Dialog } from '@/components/ui';
import { privacyLensUsersQuery, type PrivacyLensRole, type PrivacyLensUserRow } from '@/lib/supabase/users';
import type { TableFilterConfig } from '@/components/ui/TableFilters';
import type { DataTableColumn } from '@/components/ui/DataTable';

import { UserDetailsContent } from '../components/contents/UserDetailsContent';
import {
  AddUserContent,
  ADD_USER_FORM_ID,
  type AddUserFormValues,
} from '../components/contents/AddUserContent';
import { PlanBadge, RoleBadges } from '../components/UserBadges';
import { getRole, ROLE_OPTIONS } from '../constants/roles';
import { PLAN_OPTIONS, getPlanRank } from '../../subscription/constants/plans';
import { useDeleteUsers } from '../hooks/useDeleteUsers';
import { useAddUser } from '../hooks/useAddUser';
import { useInviteUser } from '../hooks/useInviteUser';

//-----------------------------------------------------------
// CONSTANTS
//-----------------------------------------------------------

const DEFAULTS = {
  search: '',
  role: '',
  plan: '',
};

const STAGGER_MS = 40;
const MAX_STAGGERED = 8;

const searchBy = (u: PrivacyLensUserRow) =>
  `${u.fullName} ${u.email} ${u.roles.map((r) => getRole(r).label).join(' ')}`;

const match = {
  role: (u: PrivacyLensUserRow, v: string) => u.roles.includes(v as PrivacyLensRole),
  plan: (u: PrivacyLensUserRow, v: string) => u.plan === v,
};

const sortBy = (a: PrivacyLensUserRow, b: PrivacyLensUserRow) =>
  b.createdAt.localeCompare(a.createdAt);

const EMPTY: PrivacyLensUserRow[] = [];

const FILTERS: TableFilterConfig[] = [
  { name: 'role', label: 'Role', placeholder: 'All roles', options: ROLE_OPTIONS },
  { name: 'plan', label: 'Plan', placeholder: 'All plans', options: PLAN_OPTIONS },
];

//-----------------------------------------------------------
// COLUMNS
//-----------------------------------------------------------

interface ColumnHandlers {
  onView: (user: PrivacyLensUserRow) => void;
  onDelete: (user: PrivacyLensUserRow) => void;
}

const getColumns = ({ onView, onDelete }: ColumnHandlers): DataTableColumn<PrivacyLensUserRow>[] => [
  {
    key: 'name',
    header: 'Name',
    sortValue: (u) => u.fullName,
    cell: (u) => (
      <div className="flex items-center gap-3">
        <span
          aria-hidden
          className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-border bg-surface-3 text-xs font-semibold text-text-secondary"
        >
          {u.initials}
        </span>
        <div className="min-w-0">
          <div className="truncate font-medium text-text-primary">{u.fullName}</div>
          <div className="truncate text-sm text-text-secondary">{u.email}</div>
        </div>
      </div>
    ),
  },
  {
    key: 'roles',
    header: 'Roles',
    sortValue: (u) => u.roles.map((r) => getRole(r).label).join(', '),
    cell: (u) => <RoleBadges roles={u.roles} />,
  },
  {
    key: 'plan',
    header: 'Plan',
    sortValue: (u) => getPlanRank(u.plan),
    cell: (u) => <PlanBadge plan={u.plan} />,
  },
  {
    key: 'subscribedAt',
    header: 'Subscribed',
    sortValue: (u) => u.subscribedAt ?? '',
    cell: (u) => (u.subscribedAt ? formatDate(u.subscribedAt) : '—'),
  },
  {
    key: 'createdAt',
    header: 'Added',
    sortValue: (u) => u.createdAt,
    cell: (u) => formatDate(u.createdAt),
  },
  {
    key: 'actions',
    header: '',
    className: 'text-right',
    cell: (user) => (
      <div className="flex items-center justify-end gap-1">
        <IconButton
          size="sm"
          icon={Eye}
          variant="ghost"
          label={`View ${user.fullName}`}
          onClick={() => onView(user)}
        />
        <IconButton
          size="sm"
          icon={Trash2}
          variant="danger"
          label={`Delete ${user.fullName}`}
          onClick={() => onDelete(user)}
        />
      </div>
    ),
  },
];

//-----------------------------------------------------------
// PAGE
//-----------------------------------------------------------

export const UserManagementPage = () => {

  // DELETE (selection, confirm dialog, mutation)
  const {
    selected,
    setSelected,
    isDeleting,
    requestDelete,
    requestDeleteSelected,
    dialog
  } = useDeleteUsers();

  // SIDE PANEL - USER DETAILS
  const [viewing, setViewing] = useState<PrivacyLensUserRow | null>(null);
  const [panelOpen, setPanelOpen] = useState(false);

  // SIDE PANEL - ADD USER
  const [addOpen, setAddOpen] = useState(false);
  const closeAdd = () => setAddOpen(false);

  const addExisting = useAddUser(closeAdd);
  const addNew = useInviteUser(closeAdd);

  const isAdding = addExisting.isPending || addNew.isPending;
  const addError = addExisting.error ?? addNew.error;

  const openAdd = () => {
    addExisting.reset();
    addNew.reset();
    setAddOpen(true);
  };

  const handleAdd = (v: AddUserFormValues) => {
    const jobTitle = v.jobTitle.trim() || undefined;

    if (v.mode === 'existing') {
      addExisting.mutate({
        subscriberId: v.subscriberId,
        jobTitle,
        planId: v.planId || undefined,
      });
    } else {
      addNew.mutate({
        firstName: v.firstName.trim(),
        lastName: v.lastName.trim(),
        email: v.email.trim(),
        jobTitle,
        planId: v.planId,
      });
    }
  };

  const columns = useMemo(
    () =>
      getColumns({
        onView: (user) => {
          setViewing(user);
          setPanelOpen(true);
        },
        onDelete: requestDelete,
      }),
    [requestDelete],
  );

  // FETCH PRIVACY_LENS_USERS LIST
  const {
    data,
    isPending,
    isError,
    error,
    refetch
  } = useQuery(privacyLensUsersQuery);

  // HANDLE FILTERS
  const { form, items, isDirty, reset } = useListFilters({
    items: data ?? EMPTY,
    defaultValues: DEFAULTS,
    searchBy,
    match,
    sortBy,
  });

  return (
    <div className="mx-auto flex w-full flex-col gap-6 pt-6">
      {/* HEADER */}
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-text-primary">Users and Roles</h1>
        <Button
          size="sm"
          variant="filled"
          label="Add user"
          prefixIcon={Plus}
          onClick={openAdd}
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
          selected.size > 0 && (
            <Button
              size="sm"
              variant="filled"
              color="danger"
              label={isDeleting ? 'Deleting…' : `Delete (${selected.size})`}
              prefixIcon={Trash2}
              disabled={isDeleting}
              onClick={requestDeleteSelected}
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
        selectedKeys={selected}
        onSelectionChange={setSelected}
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
      <SidePanel
        open={panelOpen}
        onClose={() => setPanelOpen(false)}
        title={viewing?.fullName}
        description={viewing?.email}
        ariaLabel="User details"
        side="right"
        size="md"
        footer={
          <Button
            size="sm"
            variant="outlined"
            label="Close"
            onClick={() => setPanelOpen(false)}
          />
        }
      >
        {viewing && <UserDetailsContent user={viewing} />}
      </SidePanel>

      {/* ADD USER - SIDE PANEL */}
      <SidePanel
        open={addOpen}
        onClose={() => !isAdding && setAddOpen(false)}
        title="Add user"
        description="New users are added as Analysts."
        ariaLabel="Add user"
        side="right"
        size="md"
        closeOnOverlayClick={!isAdding}
        closeOnEscape={!isAdding}
        footer={
          <>
            <Button
              size="sm"
              variant="outlined"
              label="Cancel"
              disabled={isAdding}
              onClick={() => setAddOpen(false)}
            />
            <Button
              size="sm"
              type="submit"
              form={ADD_USER_FORM_ID}
              label="Add user"
              loading={isAdding}
            />
          </>
        }
      >
        <AddUserContent onSubmit={handleAdd} errorMessage={addError?.message} />
      </SidePanel>

      {/* DELETE USER - CONFIRM DIALOG */}
      <Dialog
        open={dialog.open}
        onClose={dialog.onClose}
        role="alertdialog"
        size="md"
        title={dialog.count > 1 ? `Delete ${dialog.count} users?` : 'Delete user?'}
        description={
          dialog.target
            ? `${dialog.target.fullName} (${dialog.target.email}) will be permanently deleted. This can't be undone.`
            : `${dialog.count} ${dialog.count === 1 ? 'user' : 'users'} will be permanently deleted. This can't be undone.`
        }
        closeOnOverlayClick={!isDeleting}
        closeOnEscape={!isDeleting}
        footer={
          <>
            <Button
              size="sm"
              variant="outlined"
              label="Cancel"
              disabled={isDeleting}
              onClick={dialog.onClose}
            />
            <Button
              size="sm"
              color="danger"
              label={
                isDeleting
                  ? 'Deleting…'
                  : dialog.count > 1
                    ? `Delete ${dialog.count} users`
                    : 'Delete user'
              }
              prefixIcon={Trash2}
              disabled={isDeleting}
              onClick={dialog.onConfirm}
            />
          </>
        }
      />
    </div>
  );
};
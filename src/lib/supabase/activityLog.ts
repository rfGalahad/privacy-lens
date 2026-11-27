//-----------------------------------------------------------
// TYPES
//-----------------------------------------------------------

export type PiaActivityType =
  | 'draft'
  | 'submitted'
  | 'in_review'
  | 'pending_review'
  | 'review_completed'
  | 'deleted';

export type UserActivityType =
  | 'user_added'
  | 'user_removed'
  | 'user_role_changed';

export type ActivityType = PiaActivityType | UserActivityType;

export type ActivityTargetType = 'pia_project' | 'user';

export interface ActivityLog {
  id: string;
  type: ActivityType; // added so ActivityType is actually used (and filterable)
  actorId: string;
  actorName: string;
  action: string;
  targetType: ActivityTargetType;
  targetId: string;
  targetLabel: string;
  subjectUserId: string | null; // user the event is about: project owner (PIA events) or affected user (user events)
  description: string;
  createdAt: string; // ISO
}

//-----------------------------------------------------------
// MOCK DATAS
//-----------------------------------------------------------

export const MOCK_ACTIVITY: ActivityLog[] = [
  // ── PIA activity ─────────────────────────────────────────────
  {
    id: 'a1',
    type: 'submitted',
    actorId: 'USERID-0001',
    actorName: 'Maria Santos',
    action: 'Submitted for review',
    targetType: 'pia_project',
    targetId: 'PIA-001',
    targetLabel: 'Clinic Patient Portal',
    subjectUserId: 'USERID-0001',
    description: 'Submitted for review',
    createdAt: '2026-11-08',
  },
  {
    id: 'a2',
    type: 'pending_review',
    actorId: 'USERID-0002',
    actorName: 'Daniel Reyes',
    action: 'Started working on it',
    targetType: 'pia_project',
    targetId: 'PIA-002',
    targetLabel: 'HR Payroll System',
    subjectUserId: 'USERID-0004',
    description: 'A reviewer started working on it',
    createdAt: '2026-11-07',
  },

  // ── User activity ────────────────────────────────────────────
  {
    id: 'a3',
    type: 'user_added',
    actorId: 'USERID-0003',
    actorName: 'Angela Cruz',
    action: 'Added a user',
    targetType: 'user',
    targetId: 'USERID-0005',
    targetLabel: 'Kevin Lim',
    subjectUserId: 'USERID-0005',
    description: 'Added Kevin Lim as Reviewer',
    createdAt: '2026-11-06',
  },

  // ── PIA activity ─────────────────────────────────────────────
  {
    id: 'a4',
    type: 'review_completed',
    actorId: 'USERID-0002',
    actorName: 'Daniel Reyes',
    action: 'Review completed',
    targetType: 'pia_project',
    targetId: 'PIA-003',
    targetLabel: 'Newsletter Signup',
    subjectUserId: 'USERID-0004',
    description: 'Review completed',
    createdAt: '2026-11-05',
  },
  {
    id: 'a5',
    type: 'draft',
    actorId: 'USERID-0004',
    actorName: 'You',
    action: 'Saved a draft',
    targetType: 'pia_project',
    targetId: 'PIA-004',
    targetLabel: 'Visitor Management Kiosk',
    subjectUserId: 'USERID-0004',
    description: 'You saved a draft',
    createdAt: '2026-11-04',
  },

  // ── User activity ────────────────────────────────────────────
  {
    id: 'a6',
    type: 'user_role_changed',
    actorId: 'USERID-0003',
    actorName: 'Angela Cruz',
    action: 'Changed a user role',
    targetType: 'user',
    targetId: 'USERID-0002',
    targetLabel: 'Daniel Reyes',
    subjectUserId: 'USERID-0002',
    description: 'Changed Daniel Reyes from Reviewer to Senior Reviewer',
    createdAt: '2026-11-03',
  },

  // ── PIA activity ─────────────────────────────────────────────
  {
    id: 'a7',
    type: 'in_review',
    actorId: 'USERID-0005',
    actorName: 'Kevin Lim',
    action: 'Review in progress',
    targetType: 'pia_project',
    targetId: 'PIA-006',
    targetLabel: 'Vendor Onboarding Portal',
    subjectUserId: 'USERID-0001',
    description: 'Kevin Lim is reviewing this assessment',
    createdAt: '2026-11-02',
  },

  // ── User activity ────────────────────────────────────────────
  {
    id: 'a8',
    type: 'user_removed',
    actorId: 'USERID-0003',
    actorName: 'Angela Cruz',
    action: 'Removed a user',
    targetType: 'user',
    targetId: 'USERID-0006',
    targetLabel: 'Paolo Garcia',
    subjectUserId: 'USERID-0006',
    description: 'Removed Paolo Garcia from the workspace',
    createdAt: '2026-10-31',
  },

  // ── PIA activity ─────────────────────────────────────────────
  {
    id: 'a9',
    type: 'deleted',
    actorId: 'USERID-0001',
    actorName: 'Maria Santos',
    action: 'Deleted a project',
    targetType: 'pia_project',
    targetId: 'PIA-007',
    targetLabel: 'Legacy CRM Export',
    subjectUserId: 'USERID-0001',
    description: 'Deleted this assessment',
    createdAt: '2026-10-30',
  },
  {
    id: 'a10',
    type: 'review_completed',
    actorId: 'USERID-0003',
    actorName: 'Angela Cruz',
    action: 'Review completed',
    targetType: 'pia_project',
    targetId: 'PIA-005',
    targetLabel: 'Student Records Archive',
    subjectUserId: 'USERID-0001',
    description: 'Review completed',
    createdAt: '2026-10-28',
  },

  // ── User activity ────────────────────────────────────────────
  {
    id: 'a11',
    type: 'user_added',
    actorId: 'USERID-0003',
    actorName: 'Angela Cruz',
    action: 'Added a user',
    targetType: 'user',
    targetId: 'USERID-0007',
    targetLabel: 'Rina Villanueva',
    subjectUserId: 'USERID-0007',
    description: 'Added Rina Villanueva as Requester',
    createdAt: '2026-10-27',
  },

  // ── PIA activity ─────────────────────────────────────────────
  {
    id: 'a12',
    type: 'submitted',
    actorId: 'USERID-0005',
    actorName: 'Kevin Lim',
    action: 'Submitted for review',
    targetType: 'pia_project',
    targetId: 'PIA-008',
    targetLabel: 'Library Loan Tracker',
    subjectUserId: 'USERID-0005',
    description: 'Submitted for review',
    createdAt: '2026-10-25',
  },

  // ── User activity ────────────────────────────────────────────
  {
    id: 'a13',
    type: 'user_role_changed',
    actorId: 'USERID-0003',
    actorName: 'Angela Cruz',
    action: 'Changed a user role',
    targetType: 'user',
    targetId: 'USERID-0001',
    targetLabel: 'Maria Santos',
    subjectUserId: 'USERID-0001',
    description: 'Changed Maria Santos from Requester to Reviewer',
    createdAt: '2026-10-22',
  },

  // ── PIA activity ─────────────────────────────────────────────
  {
    id: 'a14',
    type: 'draft',
    actorId: 'USERID-0001',
    actorName: 'Maria Santos',
    action: 'Saved a draft',
    targetType: 'pia_project',
    targetId: 'PIA-009',
    targetLabel: 'Alumni Donation Form',
    subjectUserId: 'USERID-0001',
    description: 'Saved a draft',
    createdAt: '2026-10-20',
  },

  // ── User activity ────────────────────────────────────────────
  {
    id: 'a15',
    type: 'user_removed',
    actorId: 'USERID-0003',
    actorName: 'Angela Cruz',
    action: 'Removed a user',
    targetType: 'user',
    targetId: 'USERID-0008',
    targetLabel: 'Samuel Ong',
    subjectUserId: 'USERID-0008',
    description: 'Removed Samuel Ong from the workspace',
    createdAt: '2026-10-18',
  },
];
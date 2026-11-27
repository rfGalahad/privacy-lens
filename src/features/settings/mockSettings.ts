export const MOCK_PROFILE = {
  fullName: 'Juan Dela Cruz',
  email: 'juan.delacruz@example.com', // comes from auth, read-only
  phone: '09171234567',
  department: 'Information Technology',
  jobTitle: 'IT Officer',
};

export const NOTIFICATION_OPTIONS = [
  { key: 'reviewCompleted', label: 'Review completed', hint: 'When a reviewer finishes your PIA' },
  { key: 'reviewStarted', label: 'Review started', hint: 'When a reviewer picks up your PIA' },
  { key: 'draftReminder', label: 'Draft reminders', hint: 'If a draft is untouched for 7 days' },
  { key: 'quotaWarning', label: 'AI quota warning', hint: 'When you have used 80% of your analyses' },
] as const;

export type NotificationKey = (typeof NOTIFICATION_OPTIONS)[number]['key'];

export const MOCK_NOTIFICATIONS: Record<NotificationKey, boolean> = {
  reviewCompleted: true,
  reviewStarted: false,
  draftReminder: true,
  quotaWarning: true,
};
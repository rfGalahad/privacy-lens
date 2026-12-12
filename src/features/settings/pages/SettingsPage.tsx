import { useState, type CSSProperties } from 'react';
import { CreditCard, Palette, Shield, TriangleAlert, User, type LucideIcon } from 'lucide-react';

import { useAuth } from '@/features/auth';
import type { UserRole } from '@/features/auth/roles';

import { AccountSection } from '../components/AccountSection';
import { AppearanceSection } from '../components/AppearanceSection';
//import { NotificationsSection } from '../components/NotificationsSection';
import { ProfileSection } from '../components/ProfileSection';
import { SecuritySection } from '../components/SecuritySection';
import { SubscriptionSection } from '../components/SubscriptionSection';

//-----------------------------------------------------------
// TYPES
//-----------------------------------------------------------

type NavItem = {
  id: string;
  label: string;
  icon: LucideIcon;
  Component: React.ComponentType;
  // If set, only these roles can see the section. Omit for all roles.
  roles?: UserRole[];
};

//-----------------------------------------------------------
// CONSTANTS
//-----------------------------------------------------------

const SECTIONS: NavItem[] = [
  { id: 'profile', label: 'Profile', icon: User, Component: ProfileSection },
  { id: 'subscription', label: 'Subscription', icon: CreditCard, Component: SubscriptionSection, roles: ['analyst'] },
  { id: 'appearance', label: 'Appearance', icon: Palette, Component: AppearanceSection },
  //{ id: 'notifications', label: 'Notifications', icon: Bell, Component: NotificationsSection },
  { id: 'security', label: 'Security', icon: Shield, Component: SecuritySection },
  { id: 'account', label: 'Account', icon: TriangleAlert, Component: AccountSection },
];

//-----------------------------------------------------------
// HELPERS
//-----------------------------------------------------------

const getVisibleSections = (role: UserRole | null) =>
  SECTIONS.filter((s) => !s.roles || (role !== null && s.roles.includes(role)));

// Restore the section from the URL (#security) so refresh and shared links work.
// Falls back to the first visible section if the hash is missing or not allowed for this role.
const getInitialSection = (sections: NavItem[]) => {
  const hash = window.location.hash.slice(1);
  return sections.some((s) => s.id === hash) ? hash : sections[0].id;
};

//-----------------------------------------------------------
// PAGE
//-----------------------------------------------------------

export const SettingsPage = () => {
  const { user } = useAuth();
  const role = user?.activeRole ?? null;

  const sections = getVisibleSections(role);

  const [active, setActive] = useState(() => getInitialSection(sections));

  // Safety net: if the role changes (e.g. role switch) and the active tab is no longer visible
  const activeId = sections.some((s) => s.id === active) ? active : sections[0].id;

  const select = (id: string) => {
    setActive(id);
    window.history.replaceState(null, '', `#${id}`);
  };

  return (
    <div className="mx-auto pt-6">
      <div className="mb-6">
        <h1 className="enter-row text-2xl font-bold text-text-primary">Settings</h1>
      </div>

      <div className="flex flex-col gap-6 md:flex-row md:items-start md:gap-8">
        <nav
          aria-label="Settings sections"
          className={
            // mobile: horizontal scrollable pills / desktop: sticky vertical sidebar
            'enter-row-fade flex gap-1 overflow-x-auto ' +
            'md:sticky md:top-6 md:w-56 md:shrink-0 md:flex-col md:overflow-visible'
          }
          style={{ '--enter-delay': '60ms' } as CSSProperties}
        >
          {sections.map(({ id, label, icon: Icon }) => {
            const isActive = activeId === id;
            return (
              <button
                key={id}
                type="button"
                onClick={() => select(id)}
                aria-current={isActive ? 'page' : undefined}
                className={[
                  'flex shrink-0 items-center gap-2.5 rounded-sm px-3 py-2 text-left text-sm font-medium',
                  'cursor-pointer transition-colors duration-200',
                  isActive
                    ? 'bg-selected text-selected-text'
                    : 'text-text-secondary hover:bg-hover hover:text-text-primary',
                ].join(' ')}
              >
                <Icon className="h-4 w-4 shrink-0" />
                {label}
              </button>
            );
          })}
        </nav>

        <div className="min-w-0 flex-1">
          {sections.map(({ id, Component }) => (
            // Hidden, not unmounted, so unsaved form drafts survive tab switches
            <div key={id} hidden={activeId !== id} className="enter-row">
              <Component />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
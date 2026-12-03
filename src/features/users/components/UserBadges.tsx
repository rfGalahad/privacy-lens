import { Badge } from '@/components/ui';
import type { PrivacyLensUserRow } from '@/lib/supabase/users';
import { getPlan } from '../../subscription/constants/plans';
import { getRole } from '../constants/roles';


export const RoleBadges = ({ roles }: { roles: PrivacyLensUserRow['roles'] }) => {
  
  if (roles.length === 0) return <>—</>;

  return (
    <div className="flex flex-wrap gap-1">
      {roles.map((role) => {
        const { label, color } = getRole(role);
        return (
          <Badge key={role} color={color} size="md">
            {label}
          </Badge>
        );
      })}
    </div>
  );
};

export const PlanBadge = ({ plan }: { plan: PrivacyLensUserRow['plan'] }) => {
  
  if (!plan) return <>—</>;

  const { label, color, icon: Icon } = getPlan(plan);
  
  return (
    <Badge color={color} size="md" leftIcon={<Icon />}>
      {label}
    </Badge>
  );
};
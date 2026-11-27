import { Bell } from 'lucide-react';
import { useState } from 'react';

import { SectionCard } from '@/components/ui/SectionCard';
import Toggle from '@/components/ui/Toggle';
import {
  Item,
  ItemActions,
  ItemContent,
  ItemDescription,
  ItemGroup,
  ItemTitle,
} from '@/components/ui/Item'; // adjust to wherever the file lives
import { MOCK_NOTIFICATIONS, NOTIFICATION_OPTIONS } from '../mockSettings';

export const NotificationsSection = () => {
  
  const [prefs, setPrefs] = useState(MOCK_NOTIFICATIONS);

  return (
    <SectionCard icon={Bell} title="Email Notifications">
      <ItemGroup variant="divided">
        {NOTIFICATION_OPTIONS.map(({ key, label, hint }) => (
          <Item
            key={key}
            variant="row"
            className="items-center justify-between py-3 first:pt-0 last:pb-0"
          >
            <ItemContent>
              <ItemTitle>{label}</ItemTitle>
              <ItemDescription>{hint}</ItemDescription>
            </ItemContent>

            <ItemActions>
              <Toggle
                aria-label={label}
                checked={prefs[key]}
                onChange={(value) => setPrefs({ ...prefs, [key]: value })}
              />
            </ItemActions>
          </Item>
        ))}
      </ItemGroup>
    </SectionCard>
  );
};
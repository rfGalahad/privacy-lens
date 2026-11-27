import { Palette } from 'lucide-react';

import { SectionCard } from '@/components/ui/SectionCard';
import { useTheme } from '@/provider/theme/useTheme';
import type { ThemeChoice } from '@/provider/theme/themeContext';
import { useMotion, type MotionChoice } from '@/provider/motion/motion';

const THEME_OPTIONS: { value: ThemeChoice; label: string }[] = [
  { value: 'dark', label: 'Dark' },
  { value: 'light', label: 'Light' },
  { value: 'system', label: 'System' },
];

const MOTION_OPTIONS: { value: MotionChoice; label: string }[] = [
  { value: 'on', label: 'On' },
  { value: 'off', label: 'Off' },
  { value: 'system', label: 'System' },
];

const optionClass = (selected: boolean) =>
  `rounded-sm border px-4 py-2 text-sm transition ${
    selected
      ? 'border-accent bg-accent-dim text-accent'
      : 'border-border text-text-secondary hover:bg-surface-2'
  }`;

export const AppearanceSection = () => {
  const { theme, setTheme } = useTheme();
  const { motion, setMotion } = useMotion();

  return (
    <SectionCard icon={Palette} title="Appearance">
      <div className="flex flex-col gap-5">
        <div className="flex flex-col gap-2">
          <p className="text-sm font-medium text-text-primary">Theme</p>
          <div className="flex gap-2" role="radiogroup" aria-label="Theme">
            {THEME_OPTIONS.map(({ value, label }) => (
              <button
                key={value}
                type="button"
                role="radio"
                aria-checked={theme === value}
                onClick={() => setTheme(value)}
                className={optionClass(theme === value)}
              >
                {label}
              </button>
            ))}
          </div>
        </div>

        <div className="flex flex-col gap-2">
          <div>
            <p className="text-sm font-medium text-text-primary">Animations</p>
            <p className="text-xs text-text-secondary">
              "System" follows your device's reduce-motion setting.
            </p>
          </div>
          <div className="flex gap-2" role="radiogroup" aria-label="Animations">
            {MOTION_OPTIONS.map(({ value, label }) => (
              <button
                key={value}
                type="button"
                role="radio"
                aria-checked={motion === value}
                onClick={() => setMotion(value)}
                className={optionClass(motion === value)}
              >
                {label}
              </button>
            ))}
          </div>
        </div>
      </div>
    </SectionCard>
  );
};
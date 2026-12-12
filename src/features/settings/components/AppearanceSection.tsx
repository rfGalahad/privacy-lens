import { Monitor, Moon, Palette, Sparkles, Sun, ZapOff } from 'lucide-react';

import { SectionCard } from '@/components/ui/SectionCard';
import ToggleGroup, { type ToggleGroupOption } from '@/components/ui/ToggleGroup'; // adjust path
import { useTheme } from '@/provider/theme/useTheme';
import type { ThemeChoice } from '@/provider/theme/themeContext';
import { useMotion, type MotionChoice } from '@/provider/motion/motion';

const THEME_OPTIONS: ToggleGroupOption<ThemeChoice>[] = [
  { value: 'dark',   label: 'Dark',   icon: <Moon size={16} /> },
  { value: 'light',  label: 'Light',  icon: <Sun size={16} /> },
  { value: 'system', label: 'System', icon: <Monitor size={16} /> },
];

const MOTION_OPTIONS: ToggleGroupOption<MotionChoice>[] = [
  { value: 'on',     label: 'On',     icon: <Sparkles size={16} /> },
  { value: 'off',    label: 'Off',    icon: <ZapOff size={16} /> },
  { value: 'system', label: 'System', icon: <Monitor size={16} /> },
];

export const AppearanceSection = () => {
  const { theme, setTheme } = useTheme();
  const { motion, setMotion } = useMotion();

  return (
    <SectionCard icon={Palette} title="Appearance">
      <div className="flex flex-col gap-5">
        <div className="flex flex-col gap-2">
          <p id="theme-label" className="text-sm font-medium text-text-primary">Theme</p>
          <ToggleGroup
            labelledBy="theme-label"
            options={THEME_OPTIONS}
            value={theme}
            onChange={setTheme}
            className="w-full sm:w-auto"
          />
        </div>

        <div className="flex flex-col gap-2">
          <div>
            <p id="motion-label" className="text-sm font-medium text-text-primary">Animations</p>
            <p className="text-xs text-text-secondary">
              "System" follows your device's reduce-motion setting.
            </p>
          </div>
          <ToggleGroup
            labelledBy="motion-label"
            options={MOTION_OPTIONS}
            value={motion}
            onChange={setMotion}
            className="w-full sm:w-auto"
          />
        </div>
      </div>
    </SectionCard>
  );
};
import {
  Building2, 
  Headset, 
  Landmark, 
  Laptop, 
  Megaphone, 
  Scale, 
  Settings, 
  Users,
  type LucideIcon,
} from 'lucide-react';
import type { DropdownOption } from '@/components/ui/ComboBox'


type DepartmentOption = Exclude<DropdownOption, string>;

export const DEPARTMENT_OTHER_VALUE = 'others'

export const DEPARTMENT_OPTIONS: DropdownOption[] = [
  { label: 'Information Technology', value: 'it' },
  { label: 'Human Resources', value: 'hr' },
  { label: 'Finance', value: 'finance' },
  { label: 'Legal & Compliance', value: 'legal' },
  { label: 'Marketing', value: 'marketing' },
  { label: 'Operations', value: 'operations' },
  { label: 'Customer Support', value: 'customer-support' },
  { label: 'Registrar\'s Office', value: 'registrar' },
  { label: 'Health Services', value: 'health-services' },
  { label: 'Others', value: DEPARTMENT_OTHER_VALUE },
]

export const DEFAULT_DEPARTMENT_ICON = Building2;

export const DEPARTMENT_ICON: Record<string, LucideIcon> = {
  it: Laptop,
  hr: Users,
  finance: Landmark,
  legal: Scale,
  marketing: Megaphone,
  operations: Settings,
  'customer-support': Headset,
};


export const getDepartment = (value: string, otherLabel?: string) => {
  const option = DEPARTMENT_OPTIONS.find(
    (o): o is DepartmentOption => typeof o !== 'string' && o.value === value,
  );

  const label =
    value === DEPARTMENT_OTHER_VALUE && otherLabel?.trim()
      ? otherLabel.trim()
      : option?.label ?? value

  return {
    label,
    Icon: DEPARTMENT_ICON[value] ?? DEFAULT_DEPARTMENT_ICON,
  };
};
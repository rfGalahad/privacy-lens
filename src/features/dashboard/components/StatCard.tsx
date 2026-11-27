import { Link } from 'react-router-dom';

type StatCardProps = {
  label: string;
  value: number;
  hint?: string;
};

export const StatCard = ({ 
  label, 
  value, 
  hint, 
}: StatCardProps) => (
  <Link
    to="/pia"
    className="flex items-center gap-4 rounded-md border border-border bg-surface p-5 transition hover:border-accent hover:bg-surface-2"
  >
    <div>
      <p className="font-display text-3xl font-bold text-text-primary">{value}</p>
      <p className="text-sm text-text-secondary">{label}</p>
      {hint && <p className="text-xs text-text-muted">{hint}</p>}
    </div>
  </Link>
);
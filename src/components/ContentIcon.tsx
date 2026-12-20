import {
  Baby, BadgeCheck, ChartColumn, Gift, House, Lock, Soup, Star, Stethoscope, type LucideIcon,
} from 'lucide-react';
import { iconLabels, normalizeIcon, type IconName } from '@/lib/icons';

const icons: Record<IconName, LucideIcon> = {
  soup: Soup,
  home: House,
  health: Stethoscope,
  gift: Gift,
  verified: BadgeCheck,
  child: Baby,
  chart: ChartColumn,
  lock: Lock,
  star: Star,
};

export function ContentIcon({ name }: { name: string }) {
  const Icon = icons[normalizeIcon(name) ?? 'star'];
  return <Icon size="1em" aria-hidden="true" />;
}

export function IconPicker({ value, onChange }: { value: string; onChange: (name: string) => void }) {
  return (
    <label style={{ display: 'flex', alignItems: 'center', gap: 8, color: 'var(--primary)' }}>
      <ContentIcon name={value} />
      <select className="input" style={{ minWidth: 0 }} aria-label="Ícone"
        value={normalizeIcon(value) ?? 'star'} onChange={(event) => onChange(event.target.value)}>
        {Object.entries(iconLabels).map(([key, label]) => (
          <option key={key} value={key}>{label}</option>
        ))}
      </select>
    </label>
  );
}

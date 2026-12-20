export const iconLabels = {
  soup: 'Alimentação',
  home: 'Casa',
  health: 'Saúde',
  gift: 'Presente',
  verified: 'Verificação',
  child: 'Criança',
  chart: 'Estatísticas',
  lock: 'Segurança',
  star: 'Estrela',
};

export type IconName = keyof typeof iconLabels;

// Compatibilidade com os símbolos guardados pelo editor antigo.
const legacyIcons: Partial<Record<number, IconName>> = {
  0x1f372: 'soup',
  0x1f3e0: 'home',
  0x1fa7a: 'health',
  0x1f381: 'gift',
  0x2705: 'verified',
  0x1f467: 'child',
  0x1f4ca: 'chart',
  0x1f512: 'lock',
};

export function normalizeIcon(value: string | null): IconName | null {
  if (!value) return null;
  if (Object.prototype.hasOwnProperty.call(iconLabels, value)) return value as IconName;
  return legacyIcons[value.codePointAt(0)!] ?? 'star';
}

// Cada botão do menu mostra APENAS a sua secção.
export const NAV_ITEMS = [
  { id: 'sobre', label: 'Sobre' },
  { id: 'como-funciona', label: 'Como funciona' },
  { id: 'transparencia', label: 'Transparência' },
  { id: 'cadastro', label: 'Orfanatos e tutores' },
  { id: 'faq', label: 'FAQ' },
] as const;

export type ViewId = 'inicio' | (typeof NAV_ITEMS)[number]['id'];

// Converte o #hash do endereço na secção a mostrar (qualquer outro valor = início)
export function viewFromHash(hash: string): ViewId {
  const id = hash.replace('#', '');
  const found = NAV_ITEMS.find((item) => item.id === id);
  return found ? found.id : 'inicio';
}
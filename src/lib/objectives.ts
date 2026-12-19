// Fonte única de verdade: usada pelo formulário (cliente) e pela validação (servidor).
// NOTA: fica fora de ficheiros 'use server', que só podem exportar funções async.

export const DONATION_OBJECTIVES = [
  { value: 'alimentacao_infantil', label: 'Alimentação infantil' },
  { value: 'apoio_orfanatos', label: 'Apoio a orfanatos' },
  { value: 'saude_higiene', label: 'Saúde e higiene' },
  { value: 'educacao_material_escolar', label: 'Educação e material escolar' },
  { value: 'natal_brinquedos_roupa', label: 'Natal: brinquedos e roupa' },
] as const;

export type DonationObjective = (typeof DONATION_OBJECTIVES)[number]['value'];

export function isDonationObjective(value: string): value is DonationObjective {
  return DONATION_OBJECTIVES.some((o) => o.value === value);
}

export const ORGANIZATION_TYPES = [
  { value: 'orphanage', label: 'Orfanato' },
  { value: 'child_shelter', label: 'Centro de acolhimento' },
  { value: 'legal_guardian', label: 'Tutor legal / responsável por criança' },
] as const;

export type OrganizationType = (typeof ORGANIZATION_TYPES)[number]['value'];

export function isOrganizationType(value: string): value is OrganizationType {
  return ORGANIZATION_TYPES.some((o) => o.value === value);
}

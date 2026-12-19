import type { DonationObjective, OrganizationType } from './objectives';

export type DonationFrequency = 'once' | 'monthly';

export interface DonationPayload {
  amount: number;
  frequency: DonationFrequency;
  objective: DonationObjective;
  orphanageId?: string; // vazio = fundo geral de orfanatos
  donorName?: string;
  accessToken: string;
}

export interface OrphanageOption {
  id: string;
  name: string;
  location: string;
  childrenCount: number;
}

export interface BeneficiaryPayload {
  organizationType: OrganizationType;
  organizationName?: string;
  registrationNumber?: string;
  fullName: string; // pessoa responsável
  phone: string;
  province: string;
  district: string;
  childrenCount: number;
  needs?: string;
}

// Uma resposta do FAQ é feita de blocos: parágrafos e listas
export type FaqBlock =
  | { type: 'p'; text: string; strong?: boolean }
  | { type: 'ul'; items: { label?: string; text: string }[] }
  | { type: 'ol'; items: string[] };

export interface FaqItem {
  id: string;
  question: string;
  answer: FaqBlock[];
}

export interface TransparencyItem {
  id: string;
  icon: string;
  title: string;
  text: string;
}

export interface ActionResponse {
  ok: boolean;
  message: string;
}

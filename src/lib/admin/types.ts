import type { FaqItem, TransparencyItem } from '@/lib/types';

export type StaffRole = 'super_admin' | 'admin';

export type AdminResult<T> = { ok: true; data: T } | { ok: false; message: string };

export const DONATION_STATUSES = ['pendente', 'confirmada', 'cancelada'] as const;
export type DonationStatus = (typeof DONATION_STATUSES)[number];

export interface NeedItem {
  icon: string;
  text: string;
}

export interface HeroContent {
  title: string;
  text: string;
  images: string[];
}

export interface SiteContent {
  hero?: HeroContent;
  needs?: NeedItem[];
  transparency?: TransparencyItem[];
  faq?: FaqItem[];
}

export type ContentKey = keyof SiteContent;

export interface OverviewStats {
  totalRegistered: number;
  totalConfirmed: number;
  donationsCount: number;
  pendingCount: number;
  donorsCount: number;
  subscribersCount: number;
  subscribersLast30: number;
  beneficiariesPending: number;
  byObjective: { objective: string; total: number }[];
}

export interface DonationRow {
  id: string;
  created_at: string;
  amount: number;
  frequency: string;
  objective: string;
  status: string;
  donor_name: string | null;
  donor_email: string | null;
  orphanage_name: string | null;
}

export interface SubscriberRow {
  id: string;
  email: string;
  first_name: string | null;
  created_at: string;
}

export interface UserRow {
  id: string;
  email: string;
  full_name: string;
  created_at: string;
  last_sign_in_at: string | null;
  banned: boolean;
  role: StaffRole | null;
}

export interface AuditRow {
  id: string;
  created_at: string;
  actor_email: string | null;
  action: string;
  entity: string;
  entity_id: string | null;
  details: unknown;
}

export interface IntegrationItem {
  name: string;
  status: 'ok' | 'warn' | 'off';
  detail: string;
}

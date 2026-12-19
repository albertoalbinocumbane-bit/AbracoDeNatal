import type { Metadata } from 'next';
import { AdminApp } from '@/components/admin/AdminApp';

export const metadata: Metadata = {
  title: 'Gestão — AbracoDeNatal.com',
  robots: { index: false, follow: false },
};

export default function AdminPage() {
  return <AdminApp />;
}

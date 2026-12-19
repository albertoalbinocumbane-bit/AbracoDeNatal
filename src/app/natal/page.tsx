import type { Metadata } from 'next';
import { Montserrat } from 'next/font/google';
import { NatalNavbar } from '@/components/natal/NatalNavbar';
import { NatalHero } from '@/components/natal/NatalHero';
import styles from './natal.module.css';

const montserrat = Montserrat({
  subsets: ['latin'],
  weight: ['400', '600', '700', '800'],
});

export const metadata: Metadata = {
  title: 'Natal dos Pequenos Guerreiros',
};

export default function NatalPage() {
  return (
    <div className={`${styles.page} ${montserrat.className}`}>
      <NatalNavbar />
      <NatalHero />
    </div>
  );
}

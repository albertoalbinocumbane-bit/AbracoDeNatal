import Link from 'next/link';
import styles from '@/app/natal/natal.module.css';

export function NatalNavbar() {
  return (
    <header className={styles.navbar}>
      <div className={styles.navLeft}>
        <Link href="/natal" className={styles.logo}>
          npg
          <span>Natal dos Guerreiros</span>
        </Link>
        <button type="button" className={styles.searchBtn}>
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor"
            strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
            <circle cx="11" cy="11" r="8" />
            <line x1="21" y1="21" x2="16.65" y2="16.65" />
          </svg>
          <span>Pesquisar</span>
        </button>
      </div>

      <div className={styles.navRight}>
        <div className={styles.dropdown}>
          Sobre
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor"
            strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
            <polyline points="6 9 12 15 18 9" />
          </svg>
        </div>
        <div className={styles.avatarWrapper} title="Notificações">
          <div className={styles.avatar}>NP</div>
          <span className={styles.badge}>1</span>
        </div>
      </div>
    </header>
  );
}

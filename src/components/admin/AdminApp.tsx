'use client';

import { useEffect, useState } from 'react';
import { getMyRole } from '@/app/actions/admin';
import { getBrowserSupabase } from '@/lib/supabase/client';
import type { StaffRole } from '@/lib/admin/types';
import styles from '@/app/admin/admin.module.css';
import { AdminLogin } from './AdminLogin';
import { OverviewTab } from './OverviewTab';
import { DonationsTab } from './DonationsTab';
import { NewsletterTab } from './NewsletterTab';
import { ContentTab } from './ContentTab';
import { UsersTab } from './UsersTab';
import { AuditTab } from './AuditTab';
import { IntegrationsTab } from './IntegrationsTab';
import { DataTab } from './DataTab';

type TabId = 'visao' | 'doacoes' | 'newsletter' | 'conteudo' | 'utilizadores' | 'auditoria' | 'integracoes' | 'dados';

const TABS: { id: TabId; label: string; superOnly?: boolean }[] = [
  { id: 'visao', label: 'Visão geral' },
  { id: 'doacoes', label: 'Doações' },
  { id: 'newsletter', label: 'Newsletter' },
  { id: 'conteudo', label: 'Conteúdo' },
  { id: 'utilizadores', label: 'Utilizadores', superOnly: true },
  { id: 'auditoria', label: 'Auditoria', superOnly: true },
  { id: 'integracoes', label: 'Integrações', superOnly: true },
  { id: 'dados', label: 'Dados e cópias', superOnly: true },
];

export function AdminApp() {
  const [token, setToken] = useState('');
  const [sessionEmail, setSessionEmail] = useState('');
  const [sessionChecked, setSessionChecked] = useState(false);
  const [role, setRole] = useState<StaffRole | null | undefined>(undefined); // undefined = a verificar
  const [tab, setTab] = useState<TabId>('visao');

  useEffect(() => {
    const supabase = getBrowserSupabase();
    if (!supabase) {
      setSessionChecked(true);
      return;
    }
    supabase.auth.getSession().then(({ data }) => {
      setToken(data.session?.access_token ?? '');
      setSessionEmail(data.session?.user.email ?? '');
      setSessionChecked(true);
    });
    const { data: sub } = supabase.auth.onAuthStateChange((_e, session) => {
      setToken(session?.access_token ?? '');
      setSessionEmail(session?.user.email ?? '');
    });
    return () => sub.subscription.unsubscribe();
  }, []);

  // O servidor confirma o papel (a interface só mostra o que o servidor permitir)
  useEffect(() => {
    if (!token) {
      setRole(undefined);
      return;
    }
    getMyRole(token).then((r) => setRole(r.ok ? r.data.role : null));
  }, [token]);

  async function logout() {
    await getBrowserSupabase()?.auth.signOut();
    setRole(undefined);
  }

  if (!sessionChecked) return <div className={styles.page} />;
  if (!token) {
    return <div className={styles.page}><div className="container"><AdminLogin /></div></div>;
  }
  if (role === undefined) {
    return <div className={styles.page}><p className={styles.muted} style={{ padding: 40 }}>A verificar permissões...</p></div>;
  }
  if (role === null) {
    return (
      <div className={styles.page}>
        <div className="container">
          <div className={`${styles.card} ${styles.center}`}>
            <h1 className={styles.cardTitle}>Sem acesso</h1>
            <p className={styles.muted} style={{ marginBottom: 14 }}>
              A conta <strong>{sessionEmail}</strong> não faz parte da equipa de gestão. Peça ao Super Administrador para lhe dar acesso.
            </p>
            <button type="button" className="btn btn-outline" onClick={logout}>Sair</button>
            <p style={{ marginTop: 16, fontSize: '0.85rem' }}>
              <a href="/" style={{ color: 'var(--primary)', fontWeight: 600 }}>← Voltar ao site</a>
            </p>
          </div>
        </div>
      </div>
    );
  }

  const visible = TABS.filter((t) => !t.superOnly || role === 'super_admin');

  return (
    <div className={styles.page}>
      <header className={styles.topbar}>
        <div className={`container ${styles.topbarInner}`}>
          <span className={styles.brand}>AbracoDeNatal.com · Gestão</span>
          <div className={styles.who}>
            <span className={`${styles.badge} ${role === 'super_admin' ? styles.badgeSuper : ''}`}>
              {role === 'super_admin' ? 'Super Administrador' : 'Administrador'}
            </span>
            <span>{sessionEmail}</span>
            <a href="/" style={{ color: 'var(--primary)', fontWeight: 600 }}>Ver site</a>
            <button type="button" className={styles.btnSm} onClick={logout}>Sair</button>
          </div>
        </div>
      </header>

      <div className="container">
        <nav className={styles.tabs} aria-label="Secções de gestão">
          {visible.map((t) => (
            <button key={t.id} type="button"
              className={`${styles.tab} ${tab === t.id ? styles.tabActive : ''} ${t.superOnly ? styles.tabSuper : ''}`}
              onClick={() => setTab(t.id)}>
              {t.label}
            </button>
          ))}
        </nav>

        <div className={styles.content}>
          {tab === 'visao' && <OverviewTab token={token} role={role} />}
          {tab === 'doacoes' && <DonationsTab token={token} role={role} />}
          {tab === 'newsletter' && <NewsletterTab token={token} />}
          {tab === 'conteudo' && <ContentTab token={token} />}
          {tab === 'utilizadores' && role === 'super_admin' && <UsersTab token={token} myEmail={sessionEmail} />}
          {tab === 'auditoria' && role === 'super_admin' && <AuditTab token={token} />}
          {tab === 'integracoes' && role === 'super_admin' && <IntegrationsTab token={token} />}
          {tab === 'dados' && role === 'super_admin' && <DataTab token={token} />}
        </div>
      </div>
    </div>
  );
}

'use client';

import { getIntegrations } from '@/app/actions/admin';
import styles from '@/app/admin/admin.module.css';
import { useLoad } from './useLoad';

const PILL = { ok: styles.pillOk, warn: styles.pillWarn, off: styles.pillOff };
const TEXT = { ok: 'Ativo', warn: 'Atenção', off: 'Não ligado' };

export function IntegrationsTab({ token }: { token: string }) {
  const { data, error, loading } = useLoad(() => getIntegrations(token), token);

  if (loading) return <p className={styles.muted}>A carregar...</p>;
  if (error || !data) return <div className="feedback err">{error}</div>;

  return (
    <div className={styles.card}>
      <h2 className={styles.cardTitle}>Integrações e configurações críticas</h2>
      <p className={styles.muted} style={{ marginBottom: 14 }}>
        Aqui só se vê o <strong>estado</strong>. As chaves nunca são mostradas nem editadas no site: ficam no ficheiro <code>.env.local</code> e no painel do Supabase.
      </p>
      {data.map((i) => (
        <div key={i.name} style={{ display: 'flex', gap: 12, alignItems: 'flex-start', padding: '12px 0', borderTop: '1px solid var(--border)' }}>
          <span className={`${styles.pill} ${PILL[i.status]}`}>{TEXT[i.status]}</span>
          <div>
            <strong>{i.name}</strong>
            <div className={styles.muted}>{i.detail}</div>
          </div>
        </div>
      ))}
    </div>
  );
}

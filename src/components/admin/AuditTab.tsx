'use client';

import { listAuditLogs } from '@/app/actions/admin';
import { formatDate } from '@/lib/admin/client';
import styles from '@/app/admin/admin.module.css';
import { useLoad } from './useLoad';

export function AuditTab({ token }: { token: string }) {
  const { data, error, loading, reload } = useLoad(() => listAuditLogs(token), token);

  if (loading) return <p className={styles.muted}>A carregar...</p>;
  if (error || !data) return <div className="feedback err">{error}</div>;

  return (
    <div className={styles.card}>
      <h2 className={styles.cardTitle}>Histórico de auditoria (últimas {data.length} ações)</h2>
      <div className={styles.toolbar}>
        <button type="button" className={styles.btnSm} onClick={reload}>Atualizar</button>
      </div>
      <div className={styles.tableWrap}>
        <table className={styles.table}>
          <thead><tr><th>Quando</th><th>Quem</th><th>Ação</th><th>Onde</th><th>Detalhes</th></tr></thead>
          <tbody>
            {data.length === 0 && <tr><td colSpan={5}>Ainda sem registos.</td></tr>}
            {data.map((a) => (
              <tr key={a.id}>
                <td>{formatDate(a.created_at)}</td>
                <td>{a.actor_email || '—'}</td>
                <td><strong>{a.action}</strong></td>
                <td>{a.entity}{a.entity_id ? ` · ${a.entity_id.slice(0, 8)}` : ''}</td>
                <td style={{ maxWidth: 360, wordBreak: 'break-word' }}>{a.details ? JSON.stringify(a.details) : '—'}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

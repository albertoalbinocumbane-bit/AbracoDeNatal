'use client';

import { useState } from 'react';
import { deleteSubscriber, exportSubscribersCsv, listSubscribers } from '@/app/actions/admin';
import { downloadFile, formatDate } from '@/lib/admin/client';
import styles from '@/app/admin/admin.module.css';
import { useLoad } from './useLoad';

export function NewsletterTab({ token }: { token: string }) {
  const { data, error, loading, reload } = useLoad(() => listSubscribers(token), token);
  const [search, setSearch] = useState('');
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);

  async function remove(id: string, email: string) {
    if (!confirm(`Remover ${email} da newsletter?`)) return;
    const r = await deleteSubscriber(token, id);
    setMsg({ ok: r.ok, text: r.ok ? 'Subscritor removido.' : r.message });
    if (r.ok) reload();
  }

  async function exportCsv() {
    const r = await exportSubscribersCsv(token);
    if (r.ok) downloadFile('subscritores.csv', r.data, 'text/csv');
    else setMsg({ ok: false, text: r.message });
  }

  if (loading) return <p className={styles.muted}>A carregar...</p>;
  if (error || !data) return <div className="feedback err">{error}</div>;

  const q = search.trim().toLowerCase();
  const rows = data.filter((s) => !q || `${s.email} ${s.first_name ?? ''}`.toLowerCase().includes(q));

  return (
    <div className={styles.card}>
      <h2 className={styles.cardTitle}>Newsletter ({data.length} subscritores)</h2>
      <div className={styles.toolbar}>
        <input className="input" style={{ maxWidth: 260 }} placeholder="Procurar e-mail ou nome"
          value={search} onChange={(e) => setSearch(e.target.value)} />
        <button type="button" className="btn btn-primary" onClick={exportCsv}>Exportar CSV</button>
      </div>
      {msg && <div className={`feedback ${msg.ok ? 'ok' : 'err'}`} style={{ marginBottom: 12 }}>{msg.text}</div>}
      <div className={styles.tableWrap}>
        <table className={styles.table}>
          <thead><tr><th>E-mail</th><th>Nome</th><th>Data</th><th></th></tr></thead>
          <tbody>
            {rows.length === 0 && <tr><td colSpan={4}>Sem subscritores.</td></tr>}
            {rows.map((s) => (
              <tr key={s.id}>
                <td>{s.email}</td>
                <td>{s.first_name || '—'}</td>
                <td>{formatDate(s.created_at)}</td>
                <td><button type="button" className={`${styles.btnSm} ${styles.btnDanger}`} onClick={() => remove(s.id, s.email)}>Remover</button></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

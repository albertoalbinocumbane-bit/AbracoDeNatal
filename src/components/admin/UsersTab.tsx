'use client';

import { useState } from 'react';
import { listUsers, setUserBanned, setUserRole } from '@/app/actions/admin';
import { formatDate } from '@/lib/admin/client';
import type { StaffRole } from '@/lib/admin/types';
import styles from '@/app/admin/admin.module.css';
import { useLoad } from './useLoad';

export function UsersTab({ token, myEmail }: { token: string; myEmail: string }) {
  const { data, error, loading, reload } = useLoad(() => listUsers(token), token);
  const [search, setSearch] = useState('');
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);

  async function changeRole(id: string, value: string) {
    const role = value === 'none' ? null : (value as StaffRole);
    const r = await setUserRole(token, id, role);
    setMsg({ ok: r.ok, text: r.ok ? 'Papel atualizado.' : r.message });
    if (r.ok) reload();
  }

  async function toggleBan(id: string, email: string, banned: boolean) {
    const action = banned ? 'REATIVAR' : 'SUSPENDER';
    if (!confirm(`${action} a conta ${email}?`)) return;
    const r = await setUserBanned(token, id, !banned);
    setMsg({ ok: r.ok, text: r.ok ? 'Conta atualizada.' : r.message });
    if (r.ok) reload();
  }

  if (loading) return <p className={styles.muted}>A carregar...</p>;
  if (error || !data) return <div className="feedback err">{error}</div>;

  const q = search.trim().toLowerCase();
  const rows = data.filter((u) => !q || `${u.email} ${u.full_name}`.toLowerCase().includes(q));

  return (
    <div className={styles.card}>
      <h2 className={styles.cardTitle}>Utilizadores e permissões ({data.length})</h2>
      <p className={styles.muted} style={{ marginBottom: 12 }}>
        Para dar acesso a alguém, essa pessoa tem de ter criado conta no site. Depois escolha o papel aqui. Suspender uma conta impede o acesso e as doações.
      </p>
      <div className={styles.toolbar}>
        <input className="input" style={{ maxWidth: 280 }} placeholder="Procurar nome ou e-mail"
          value={search} onChange={(e) => setSearch(e.target.value)} />
      </div>
      {msg && <div className={`feedback ${msg.ok ? 'ok' : 'err'}`} style={{ marginBottom: 12 }}>{msg.text}</div>}
      <div className={styles.tableWrap}>
        <table className={styles.table}>
          <thead><tr><th>Utilizador</th><th>Criada em</th><th>Último acesso</th><th>Papel</th><th>Conta</th></tr></thead>
          <tbody>
            {rows.map((u) => {
              const me = u.email === myEmail;
              return (
                <tr key={u.id}>
                  <td>{u.full_name || '—'}<br /><span className={styles.muted}>{u.email}{me ? ' (você)' : ''}</span></td>
                  <td>{formatDate(u.created_at)}</td>
                  <td>{formatDate(u.last_sign_in_at)}</td>
                  <td>
                    <select className={styles.select} disabled={me} value={u.role ?? 'none'} onChange={(e) => changeRole(u.id, e.target.value)}>
                      <option value="none">Doador (sem acesso)</option>
                      <option value="admin">Administrador</option>
                      <option value="super_admin">Super Administrador</option>
                    </select>
                  </td>
                  <td>
                    <button type="button" disabled={me}
                      className={`${styles.btnSm} ${u.banned ? '' : styles.btnDanger}`}
                      onClick={() => toggleBan(u.id, u.email, u.banned)}>
                      {u.banned ? 'Reativar' : 'Suspender'}
                    </button>
                    {u.banned && <span className={`${styles.pill} ${styles.pillOff}`} style={{ marginLeft: 8 }}>suspensa</span>}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}

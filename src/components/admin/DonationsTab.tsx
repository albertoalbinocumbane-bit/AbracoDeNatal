'use client';

import { useState } from 'react';
import { deleteDonation, listDonations, updateDonationStatus } from '@/app/actions/admin';
import { DONATION_OBJECTIVES } from '@/lib/objectives';
import { escapeHtml, formatDate, formatMoney } from '@/lib/admin/client';
import { DONATION_STATUSES, type DonationRow, type StaffRole } from '@/lib/admin/types';
import styles from '@/app/admin/admin.module.css';
import { useLoad } from './useLoad';

const objLabel = (v: string) => DONATION_OBJECTIVES.find((o) => o.value === v)?.label ?? v;

// Recibo imprimível (abre numa janela; use "Guardar como PDF" ao imprimir)
function printReceipt(d: DonationRow) {
  const w = window.open('', '_blank');
  if (!w) {
    alert('O navegador bloqueou a janela. Permita pop-ups para este site.');
    return;
  }
  const nr = `AN-${d.id.slice(0, 8).toUpperCase()}`;
  w.document.write(`<!doctype html><html lang="pt"><head><meta charset="utf-8"><title>Recibo ${nr}</title>
<style>body{font-family:Georgia,serif;max-width:560px;margin:40px auto;padding:0 20px;color:#15221e}
h1{color:#0f5c43;margin-bottom:4px}table{width:100%;border-collapse:collapse;margin-top:20px}
td{padding:8px 0;border-bottom:1px solid #ddd}td:first-child{color:#555;width:40%}.n{font-size:.9rem;color:#555}</style></head><body>
<h1>AbracoDeNatal.com</h1><p class="n">Recibo de doação · Natal dos Pequenos Guerreiros</p>
<table>
<tr><td>Recibo n.º</td><td>${nr}</td></tr>
<tr><td>Data</td><td>${escapeHtml(formatDate(d.created_at))}</td></tr>
<tr><td>Doador</td><td>${escapeHtml(d.donor_name || '—')} (${escapeHtml(d.donor_email || '—')})</td></tr>
<tr><td>Valor</td><td><strong>${escapeHtml(formatMoney(d.amount))}</strong> (${d.frequency === 'monthly' ? 'mensal' : 'única'})</td></tr>
<tr><td>Objetivo</td><td>${escapeHtml(objLabel(d.objective))}</td></tr>
<tr><td>Destino</td><td>${escapeHtml(d.orphanage_name || 'Fundo geral de orfanatos')}</td></tr>
<tr><td>Estado</td><td>${escapeHtml(d.status)}</td></tr>
</table><p class="n" style="margin-top:28px">Obrigado por fazer a diferença.</p>
<script>window.onload=function(){window.print()}</script></body></html>`);
  w.document.close();
}

export function DonationsTab({ token, role }: { token: string; role: StaffRole }) {
  const { data, error, loading, reload } = useLoad(() => listDonations(token), token);
  const [filter, setFilter] = useState('todas');
  const [search, setSearch] = useState('');
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);

  async function changeStatus(id: string, status: string) {
    const r = await updateDonationStatus(token, id, status);
    setMsg({ ok: r.ok, text: r.ok ? 'Estado atualizado.' : r.message });
    if (r.ok) reload();
  }

  async function remove(d: DonationRow) {
    if (!confirm(`Apagar PERMANENTEMENTE a doação de ${formatMoney(d.amount)}? Esta ação não pode ser desfeita.`)) return;
    const r = await deleteDonation(token, d.id);
    setMsg({ ok: r.ok, text: r.ok ? 'Doação apagada.' : r.message });
    if (r.ok) reload();
  }

  if (loading) return <p className={styles.muted}>A carregar...</p>;
  if (error || !data) return <div className="feedback err">{error}</div>;

  const q = search.trim().toLowerCase();
  const rows = data.filter(
    (d) =>
      (filter === 'todas' || d.status === filter) &&
      (!q || `${d.donor_name ?? ''} ${d.donor_email ?? ''}`.toLowerCase().includes(q)),
  );

  return (
    <div className={styles.card}>
      <h2 className={styles.cardTitle}>Doações ({rows.length})</h2>
      <p className={styles.muted} style={{ marginBottom: 12 }}>
        Consulte, confirme e emita recibos. O reenvio por e-mail ainda não está ligado: use «Recibo» para imprimir ou guardar em PDF.
      </p>
      <div className={styles.toolbar}>
        <input className="input" style={{ maxWidth: 260 }} placeholder="Procurar doador ou e-mail"
          value={search} onChange={(e) => setSearch(e.target.value)} />
        <select className={styles.select} value={filter} onChange={(e) => setFilter(e.target.value)}>
          <option value="todas">Todos os estados</option>
          {DONATION_STATUSES.map((s) => <option key={s} value={s}>{s}</option>)}
        </select>
        <button type="button" className={styles.btnSm} onClick={reload}>Atualizar</button>
      </div>
      {msg && <div className={`feedback ${msg.ok ? 'ok' : 'err'}`} style={{ marginBottom: 12 }}>{msg.text}</div>}

      <div className={styles.tableWrap}>
        <table className={styles.table}>
          <thead>
            <tr><th>Data</th><th>Doador</th><th>Valor</th><th>Objetivo</th><th>Destino</th><th>Estado</th><th>Ações</th></tr>
          </thead>
          <tbody>
            {rows.length === 0 && <tr><td colSpan={7}>Sem doações.</td></tr>}
            {rows.map((d) => (
              <tr key={d.id}>
                <td>{formatDate(d.created_at)}</td>
                <td>{d.donor_name || '—'}<br /><span className={styles.muted}>{d.donor_email}</span></td>
                <td>{formatMoney(d.amount)}<br /><span className={styles.muted}>{d.frequency === 'monthly' ? 'mensal' : 'única'}</span></td>
                <td>{objLabel(d.objective)}</td>
                <td>{d.orphanage_name || 'Fundo geral'}</td>
                <td>
                  <select className={styles.select} value={d.status} onChange={(e) => changeStatus(d.id, e.target.value)}>
                    {DONATION_STATUSES.map((s) => <option key={s} value={s}>{s}</option>)}
                  </select>
                </td>
                <td>
                  <div className={styles.actions}>
                    <button type="button" className={styles.btnSm} onClick={() => printReceipt(d)}>Recibo</button>
                    {role === 'super_admin' && (
                      <button type="button" className={`${styles.btnSm} ${styles.btnDanger}`} onClick={() => remove(d)}>Apagar</button>
                    )}
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

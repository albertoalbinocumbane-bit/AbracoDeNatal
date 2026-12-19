'use client';

import { useState } from 'react';
import { exportAllData } from '@/app/actions/admin';
import { downloadFile } from '@/lib/admin/client';
import styles from '@/app/admin/admin.module.css';

export function DataTab({ token }: { token: string }) {
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);
  const [loading, setLoading] = useState(false);

  async function exportAll() {
    setLoading(true);
    const r = await exportAllData(token);
    if (r.ok) {
      const stamp = new Date().toISOString().slice(0, 10);
      downloadFile(`abraco-de-natal-copia-${stamp}.json`, r.data, 'application/json');
      setMsg({ ok: true, text: 'Exportação concluída e registada na auditoria.' });
    } else {
      setMsg({ ok: false, text: r.message });
    }
    setLoading(false);
  }

  return (
    <>
      <div className={styles.card}>
        <h2 className={styles.cardTitle}>Exportação completa de dados</h2>
        <p className={styles.muted} style={{ marginBottom: 14 }}>
          Descarrega um ficheiro JSON com doações, subscritores, cadastros, orfanatos, equipa, auditoria e conteúdo do site. Guarde-o em local seguro: contém dados pessoais.
        </p>
        <button type="button" className="btn btn-primary" onClick={exportAll} disabled={loading}>
          {loading ? 'A exportar...' : 'Exportar tudo (JSON)'}
        </button>
        {msg && <div className={`feedback ${msg.ok ? 'ok' : 'err'}`}>{msg.text}</div>}
      </div>

      <div className={styles.card}>
        <h2 className={styles.cardTitle}>Cópias de segurança</h2>
        <p className={styles.muted}>
          As cópias automáticas da base de dados são geridas no painel do Supabase, em <strong>Database → Backups</strong> (a disponibilidade depende do plano). A exportação acima serve de cópia manual.
        </p>
      </div>

      <div className={styles.card}>
        <h2 className={styles.cardTitle}>Apagar dados</h2>
        <p className={styles.muted}>
          O apagamento permanente de doações está no separador <strong>Doações</strong> (botão «Apagar», visível só para si). Cada apagamento fica registado na auditoria, com o conteúdo removido.
        </p>
      </div>
    </>
  );
}

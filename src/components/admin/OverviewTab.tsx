'use client';

import { getOverview } from '@/app/actions/admin';
import { DONATION_OBJECTIVES } from '@/lib/objectives';
import { formatMoney } from '@/lib/admin/client';
import type { StaffRole } from '@/lib/admin/types';
import styles from '@/app/admin/admin.module.css';
import { useLoad } from './useLoad';

export function OverviewTab({ token, role }: { token: string; role: StaffRole }) {
  const { data, error, loading } = useLoad(() => getOverview(token), token);

  if (loading) return <p className={styles.muted}>A carregar...</p>;
  if (error || !data) return <div className="feedback err">{error}</div>;

  const label = (v: string) => DONATION_OBJECTIVES.find((o) => o.value === v)?.label ?? v;

  return (
    <>
      <div className={styles.stats}>
        <div className={styles.stat}>
          <div className={styles.statValue}>{formatMoney(data.totalRegistered)}</div>
          <div className={styles.statLabel}>Total registado ({data.donationsCount} doações)</div>
        </div>
        <div className={styles.stat}>
          <div className={styles.statValue}>{formatMoney(data.totalConfirmed)}</div>
          <div className={styles.statLabel}>Total confirmado</div>
        </div>
        <div className={styles.stat}>
          <div className={styles.statValue}>{data.donorsCount}</div>
          <div className={styles.statLabel}>Doadores</div>
        </div>
        <div className={styles.stat}>
          <div className={styles.statValue}>{data.pendingCount}</div>
          <div className={styles.statLabel}>Doações pendentes</div>
        </div>
        <div className={styles.stat}>
          <div className={styles.statValue}>{data.subscribersCount}</div>
          <div className={styles.statLabel}>Subscritores (+{data.subscribersLast30} nos últimos 30 dias)</div>
        </div>
        <div className={styles.stat}>
          <div className={styles.statValue}>{data.beneficiariesPending}</div>
          <div className={styles.statLabel}>Cadastros de orfanatos/tutores pendentes</div>
        </div>
      </div>

      <div className={styles.card}>
        <h2 className={styles.cardTitle}>Doações por objetivo</h2>
        {data.byObjective.length === 0 ? (
          <p className={styles.muted}>Ainda não há doações.</p>
        ) : (
          <div className={styles.tableWrap}>
            <table className={styles.table}>
              <tbody>
                {data.byObjective.map((o) => (
                  <tr key={o.objective}>
                    <td>{label(o.objective)}</td>
                    <td>{formatMoney(o.total)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <div className={styles.card}>
        <h2 className={styles.cardTitle}>O seu nível de acesso</h2>
        <p className={styles.muted}>
          {role === 'super_admin'
            ? 'Super Administrador: gere utilizadores e permissões, integrações, auditoria, exportação completa e apagamento de dados, além de tudo o que o Administrador faz.'
            : 'Administrador: edita o conteúdo do site, consulta doações e presta suporte, e gere a lista da newsletter. Não altera permissões, integrações nem apaga dados críticos.'}
        </p>
      </div>
    </>
  );
}

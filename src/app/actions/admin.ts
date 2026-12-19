'use server';

import { getStaff, logAction, toCsv, withStaff } from '@/lib/admin/auth';
import {
  validateFaq,
  validateHero,
  validateNeeds,
  validateTransparency,
} from '@/lib/admin/content';
import {
  DONATION_STATUSES,
  type AdminResult,
  type AuditRow,
  type ContentKey,
  type DonationRow,
  type IntegrationItem,
  type OverviewStats,
  type SiteContent,
  type StaffRole,
  type SubscriberRow,
  type UserRow,
} from '@/lib/admin/types';
import { getPublicContent } from './content';

// ====================== PERFIL ======================

export async function getMyRole(token: string): Promise<AdminResult<{ role: StaffRole; email: string }>> {
  const ctx = await getStaff(token);
  if (!ctx) return { ok: false, message: 'Sem permissão.' };
  return { ok: true, data: { role: ctx.role, email: ctx.email } };
}

// ====================== VISÃO GERAL (Admin + Super) ======================

export async function getOverview(token: string): Promise<AdminResult<OverviewStats>> {
  return withStaff(token, 'admin', async ({ supabase }) => {
    const { data: donations, error } = await supabase
      .from('donations')
      .select('amount, status, user_id, objective')
      .limit(50000);
    if (error) {
      return { ok: false, message: 'Não foi possível ler as doações. Execute a migração 20261220120000_admin.sql.' };
    }

    const rows = donations ?? [];
    const byObj = new Map<string, number>();
    let totalRegistered = 0;
    let totalConfirmed = 0;
    let pendingCount = 0;
    const donors = new Set<string>();
    for (const d of rows) {
      const amount = Number(d.amount) || 0;
      totalRegistered += amount;
      if (d.status === 'confirmada') totalConfirmed += amount;
      if (d.status === 'pendente') pendingCount += 1;
      if (d.user_id) donors.add(d.user_id);
      byObj.set(d.objective, (byObj.get(d.objective) ?? 0) + amount);
    }

    const since = new Date(Date.now() - 30 * 24 * 3600 * 1000).toISOString();
    const [subs, subs30, benef] = await Promise.all([
      supabase.from('newsletter_subscribers').select('*', { count: 'exact', head: true }),
      supabase.from('newsletter_subscribers').select('*', { count: 'exact', head: true }).gte('created_at', since),
      supabase.from('beneficiaries').select('*', { count: 'exact', head: true }).eq('status', 'pendente'),
    ]);

    return {
      ok: true,
      data: {
        totalRegistered,
        totalConfirmed,
        donationsCount: rows.length,
        pendingCount,
        donorsCount: donors.size,
        subscribersCount: subs.count ?? 0,
        subscribersLast30: subs30.count ?? 0,
        beneficiariesPending: benef.count ?? 0,
        byObjective: Array.from(byObj.entries())
          .map(([objective, total]) => ({ objective, total }))
          .sort((a, b) => b.total - a.total),
      },
    };
  });
}

// ====================== DOAÇÕES ======================

export async function listDonations(token: string): Promise<AdminResult<DonationRow[]>> {
  return withStaff(token, 'admin', async ({ supabase }) => {
    const { data, error } = await supabase
      .from('donations')
      .select('id, created_at, amount, frequency, objective, status, donor_name, donor_email, orphanages(name)')
      .order('created_at', { ascending: false })
      .limit(1000);
    if (error) return { ok: false, message: 'Não foi possível ler as doações.' };

    const rows: DonationRow[] = (data ?? []).map((d) => {
      const o = Array.isArray(d.orphanages) ? d.orphanages[0] : d.orphanages;
      return {
        id: d.id,
        created_at: d.created_at,
        amount: Number(d.amount),
        frequency: d.frequency,
        objective: d.objective,
        status: d.status,
        donor_name: d.donor_name,
        donor_email: d.donor_email,
        orphanage_name: o?.name ?? null,
      };
    });
    return { ok: true, data: rows };
  });
}

export async function updateDonationStatus(token: string, id: string, status: string): Promise<AdminResult<null>> {
  return withStaff(token, 'admin', async (ctx) => {
    if (!(DONATION_STATUSES as readonly string[]).includes(status)) {
      return { ok: false, message: 'Estado inválido.' };
    }
    const { data: before } = await ctx.supabase.from('donations').select('status, amount').eq('id', id).maybeSingle();
    if (!before) return { ok: false, message: 'Doação não encontrada.' };

    const { error } = await ctx.supabase.from('donations').update({ status }).eq('id', id);
    if (error) return { ok: false, message: 'Não foi possível atualizar o estado.' };

    await logAction(ctx, 'donation.status', 'donations', id, { from: before.status, to: status, amount: before.amount });
    return { ok: true, data: null };
  });
}

// Ação destrutiva: só Super Administrador
export async function deleteDonation(token: string, id: string): Promise<AdminResult<null>> {
  return withStaff(token, 'super_admin', async (ctx) => {
    const { data: before } = await ctx.supabase.from('donations').select('*').eq('id', id).maybeSingle();
    if (!before) return { ok: false, message: 'Doação não encontrada.' };

    const { error } = await ctx.supabase.from('donations').delete().eq('id', id);
    if (error) return { ok: false, message: 'Não foi possível apagar a doação.' };

    await logAction(ctx, 'donation.delete', 'donations', id, { removed: before });
    return { ok: true, data: null };
  });
}

// ====================== NEWSLETTER ======================

async function fetchSubscribers(ctx: { supabase: import('@supabase/supabase-js').SupabaseClient }): Promise<SubscriberRow[] | null> {
  const full = await ctx.supabase
    .from('newsletter_subscribers')
    .select('id, email, first_name, created_at')
    .order('created_at', { ascending: false })
    .limit(5000);
  if (!full.error) return full.data as SubscriberRow[];

  // Coluna first_name ainda não criada
  const basic = await ctx.supabase
    .from('newsletter_subscribers')
    .select('id, email, created_at')
    .order('created_at', { ascending: false })
    .limit(5000);
  if (basic.error) return null;
  return (basic.data ?? []).map((r) => ({ ...r, first_name: null })) as SubscriberRow[];
}

export async function listSubscribers(token: string): Promise<AdminResult<SubscriberRow[]>> {
  return withStaff(token, 'admin', async (ctx) => {
    const rows = await fetchSubscribers(ctx);
    if (!rows) return { ok: false, message: 'Não foi possível ler os subscritores.' };
    return { ok: true, data: rows };
  });
}

export async function deleteSubscriber(token: string, id: string): Promise<AdminResult<null>> {
  return withStaff(token, 'admin', async (ctx) => {
    const { data: before } = await ctx.supabase.from('newsletter_subscribers').select('email').eq('id', id).maybeSingle();
    if (!before) return { ok: false, message: 'Subscritor não encontrado.' };

    const { error } = await ctx.supabase.from('newsletter_subscribers').delete().eq('id', id);
    if (error) return { ok: false, message: 'Não foi possível remover.' };

    await logAction(ctx, 'subscriber.delete', 'newsletter_subscribers', id, { email: before.email });
    return { ok: true, data: null };
  });
}

export async function exportSubscribersCsv(token: string): Promise<AdminResult<string>> {
  return withStaff(token, 'admin', async (ctx) => {
    const rows = await fetchSubscribers(ctx);
    if (!rows) return { ok: false, message: 'Não foi possível exportar.' };

    const csv = toCsv([
      ['email', 'primeiro_nome', 'data_subscricao'],
      ...rows.map((r) => [r.email, r.first_name, r.created_at]),
    ]);
    await logAction(ctx, 'subscribers.export', 'newsletter_subscribers', null, { count: rows.length });
    return { ok: true, data: csv };
  });
}

// ====================== CONTEÚDO DO SITE (Admin + Super) ======================

export async function getContentForAdmin(token: string): Promise<AdminResult<SiteContent>> {
  return withStaff(token, 'admin', async () => ({ ok: true, data: await getPublicContent() }));
}

export async function saveContent(token: string, key: ContentKey, value: unknown): Promise<AdminResult<null>> {
  return withStaff(token, 'admin', async (ctx) => {
    const checked =
      key === 'hero' ? validateHero(value)
      : key === 'needs' ? validateNeeds(value)
      : key === 'transparency' ? validateTransparency(value)
      : key === 'faq' ? validateFaq(value)
      : null;
    if (!checked) return { ok: false, message: 'Secção desconhecida.' };
    if (!checked.ok) return { ok: false, message: checked.message };

    const { error } = await ctx.supabase.from('site_content').upsert({
      key,
      value: checked.value,
      updated_by: ctx.userId,
      updated_at: new Date().toISOString(),
    });
    if (error) return { ok: false, message: 'Não foi possível guardar. Execute a migração 20261220120000_admin.sql.' };

    await logAction(ctx, 'content.save', 'site_content', key);
    return { ok: true, data: null };
  });
}

// Volta ao texto original do site
export async function resetContent(token: string, key: ContentKey): Promise<AdminResult<null>> {
  return withStaff(token, 'admin', async (ctx) => {
    if (!['hero', 'needs', 'transparency', 'faq'].includes(key)) return { ok: false, message: 'Secção desconhecida.' };
    const { error } = await ctx.supabase.from('site_content').delete().eq('key', key);
    if (error) return { ok: false, message: 'Não foi possível repor.' };
    await logAction(ctx, 'content.reset', 'site_content', key);
    return { ok: true, data: null };
  });
}

// ====================== UTILIZADORES E PERMISSÕES (só Super Admin) ======================

export async function listUsers(token: string): Promise<AdminResult<UserRow[]>> {
  return withStaff(token, 'super_admin', async ({ supabase }) => {
    const { data, error } = await supabase.auth.admin.listUsers({ page: 1, perPage: 200 });
    if (error) return { ok: false, message: 'Não foi possível listar os utilizadores.' };

    const { data: roles } = await supabase.from('staff_roles').select('user_id, role');
    const roleOf = new Map((roles ?? []).map((r) => [r.user_id, r.role as StaffRole]));

    const rows: UserRow[] = data.users.map((u) => ({
      id: u.id,
      email: u.email ?? '',
      full_name: (u.user_metadata?.full_name || u.user_metadata?.name || '') as string,
      created_at: u.created_at,
      last_sign_in_at: u.last_sign_in_at ?? null,
      banned: !!u.banned_until && new Date(u.banned_until) > new Date(),
      role: roleOf.get(u.id) ?? null,
    }));
    return { ok: true, data: rows };
  });
}

// role = null remove a permissão (volta a ser só doador)
export async function setUserRole(token: string, userId: string, role: StaffRole | null): Promise<AdminResult<null>> {
  return withStaff(token, 'super_admin', async (ctx) => {
    if (userId === ctx.userId) return { ok: false, message: 'Não pode alterar o seu próprio papel.' };
    if (role !== null && role !== 'admin' && role !== 'super_admin') return { ok: false, message: 'Papel inválido.' };

    const { data: target } = await ctx.supabase.auth.admin.getUserById(userId);
    if (!target.user) return { ok: false, message: 'Utilizador não encontrado.' };

    if (role === null) {
      const { error } = await ctx.supabase.from('staff_roles').delete().eq('user_id', userId);
      if (error) return { ok: false, message: 'Não foi possível remover.' };
    } else {
      const { error } = await ctx.supabase
        .from('staff_roles')
        .upsert({ user_id: userId, role, created_by: ctx.userId }, { onConflict: 'user_id' });
      if (error) return { ok: false, message: 'Não foi possível guardar.' };
    }

    await logAction(ctx, 'user.role', 'staff_roles', userId, { email: target.user.email, role });
    return { ok: true, data: null };
  });
}

export async function setUserBanned(token: string, userId: string, banned: boolean): Promise<AdminResult<null>> {
  return withStaff(token, 'super_admin', async (ctx) => {
    if (userId === ctx.userId) return { ok: false, message: 'Não pode suspender a sua própria conta.' };

    const { data: target } = await ctx.supabase.auth.admin.getUserById(userId);
    if (!target.user) return { ok: false, message: 'Utilizador não encontrado.' };

    const { error } = await ctx.supabase.auth.admin.updateUserById(userId, {
      ban_duration: banned ? '876000h' : 'none',
    });
    if (error) return { ok: false, message: 'Não foi possível alterar o estado da conta.' };

    await logAction(ctx, banned ? 'user.suspend' : 'user.reactivate', 'auth.users', userId, { email: target.user.email });
    return { ok: true, data: null };
  });
}

// ====================== AUDITORIA (só Super Admin) ======================

export async function listAuditLogs(token: string): Promise<AdminResult<AuditRow[]>> {
  return withStaff(token, 'super_admin', async ({ supabase }) => {
    const { data, error } = await supabase
      .from('audit_logs')
      .select('id, created_at, actor_email, action, entity, entity_id, details')
      .order('created_at', { ascending: false })
      .limit(300);
    if (error) return { ok: false, message: 'Não foi possível ler o histórico.' };
    return { ok: true, data: (data ?? []) as AuditRow[] };
  });
}

// ====================== INTEGRAÇÕES (só Super Admin) — nunca mostra chaves ======================

export async function getIntegrations(token: string): Promise<AdminResult<IntegrationItem[]>> {
  return withStaff(token, 'super_admin', async () => {
    const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
    const anon = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
    const service = process.env.SUPABASE_SERVICE_ROLE_KEY;

    const items: IntegrationItem[] = [
      {
        name: 'Supabase (base de dados e contas)',
        status: url && anon && service ? 'ok' : 'warn',
        detail: url && anon && service
          ? `Ligado a ${new URL(url).host}. Chaves definidas no .env.local.`
          : 'Faltam variáveis no .env.local (URL, chave anónima ou chave de serviço).',
      },
    ];

    // Estado real do Google e do registo, lido das definições públicas do Supabase Auth
    let google = false;
    let autoConfirm = false;
    let signupOff = false;
    let settingsOk = false;
    if (url && anon) {
      try {
        const res = await fetch(`${url}/auth/v1/settings`, { headers: { apikey: anon }, cache: 'no-store' });
        if (res.ok) {
          const s = await res.json();
          google = !!s?.external?.google;
          autoConfirm = !!s?.mailer_autoconfirm;
          signupOff = !!s?.disable_signup;
          settingsOk = true;
        }
      } catch {
        /* sem ligação */
      }
    }
    items.push(
      {
        name: 'Google (login com Gmail)',
        status: !settingsOk ? 'warn' : google ? 'ok' : 'off',
        detail: !settingsOk
          ? 'Não foi possível consultar o Supabase.'
          : google ? 'Ativo no Supabase.' : 'Desativado. Ative em Authentication → Providers → Google.',
      },
      {
        name: 'Registo de novas contas',
        status: !settingsOk ? 'warn' : signupOff ? 'warn' : 'ok',
        detail: !settingsOk
          ? 'Não foi possível consultar o Supabase.'
          : signupOff ? 'Registo desativado no Supabase.'
          : autoConfirm ? 'Aberto, sem confirmação de e-mail.' : 'Aberto, com confirmação de e-mail.',
      },
      {
        name: 'Pagamentos (M-Pesa, e-Mola, cartão)',
        status: 'off',
        detail: 'Não integrado. As doações são apenas registadas; nenhum dinheiro é cobrado.',
      },
      {
        name: 'Envio de e-mail (recibos, campanhas)',
        status: 'off',
        detail: 'Não integrado. Só o Supabase envia e-mails de confirmação de conta.',
      },
    );
    return { ok: true, data: items };
  });
}

// ====================== EXPORTAÇÃO COMPLETA / CÓPIA (só Super Admin) ======================

export async function exportAllData(token: string): Promise<AdminResult<string>> {
  return withStaff(token, 'super_admin', async (ctx) => {
    const tables = [
      'donations',
      'newsletter_subscribers',
      'beneficiaries',
      'orphanages',
      'staff_roles',
      'audit_logs',
      'site_content',
    ];
    const out: Record<string, unknown> = { exported_at: new Date().toISOString() };
    for (const t of tables) {
      const { data, error } = await ctx.supabase.from(t).select('*').limit(100000);
      out[t] = error ? { erro: 'tabela inexistente ou ilegível' } : data;
    }
    await logAction(ctx, 'data.export_all', 'all', null);
    return { ok: true, data: JSON.stringify(out, null, 2) };
  });
}

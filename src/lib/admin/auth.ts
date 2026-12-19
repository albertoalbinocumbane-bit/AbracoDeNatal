import type { SupabaseClient } from '@supabase/supabase-js';
import { createAdminSupabaseClient } from '@/lib/supabase/admin';
import type { AdminResult, StaffRole } from './types';

export interface StaffContext {
  supabase: SupabaseClient;
  userId: string;
  email: string;
  role: StaffRole;
}

// Descobre QUEM está a pedir (pelo token) e QUE PAPEL tem na tabela staff_roles.
// Tudo no servidor: esconder botões no navegador não é segurança.
export async function getStaff(token: string): Promise<StaffContext | null> {
  if (!token) return null;
  const supabase = createAdminSupabaseClient();
  if (!supabase) return null;

  const { data, error } = await supabase.auth.getUser(token);
  if (error || !data.user) return null;

  // Conta suspensa não tem acesso
  const bannedUntil = data.user.banned_until;
  if (bannedUntil && new Date(bannedUntil) > new Date()) return null;

  const { data: row } = await supabase
    .from('staff_roles')
    .select('role')
    .eq('user_id', data.user.id)
    .maybeSingle();
  if (!row) return null;

  return {
    supabase,
    userId: data.user.id,
    email: data.user.email ?? '',
    role: row.role as StaffRole,
  };
}

// Executa uma ação só se o utilizador tiver o papel mínimo exigido
export async function withStaff<T>(
  token: string,
  minRole: StaffRole,
  fn: (ctx: StaffContext) => Promise<AdminResult<T>>,
): Promise<AdminResult<T>> {
  const ctx = await getStaff(token);
  if (!ctx) return { ok: false, message: 'Sem permissão. Entre com uma conta da equipa de gestão.' };
  if (minRole === 'super_admin' && ctx.role !== 'super_admin') {
    return { ok: false, message: 'Só o Super Administrador pode fazer isto.' };
  }
  try {
    return await fn(ctx);
  } catch {
    return { ok: false, message: 'Erro inesperado. Tente novamente.' };
  }
}

// Regista no histórico de auditoria (falhar aqui nunca bloqueia a ação principal)
export async function logAction(
  ctx: StaffContext,
  action: string,
  entity: string,
  entityId?: string | null,
  details?: Record<string, unknown>,
) {
  await ctx.supabase.from('audit_logs').insert({
    actor_id: ctx.userId,
    actor_email: ctx.email,
    action,
    entity,
    entity_id: entityId ?? null,
    details: details ?? null,
  });
}

// CSV seguro: escapa aspas e impede "injeção de fórmulas" no Excel (=, +, -, @)
export function toCsv(rows: (string | number | null)[][]): string {
  const cell = (v: string | number | null) => {
    let s = v === null ? '' : String(v);
    if (/^[=+\-@\t\r]/.test(s)) s = `'${s}`;
    return `"${s.replace(/"/g, '""')}"`;
  };
  return '\uFEFF' + rows.map((r) => r.map(cell).join(',')).join('\r\n');
}

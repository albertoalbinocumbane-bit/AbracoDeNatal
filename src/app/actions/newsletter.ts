'use server';

import { createAdminSupabaseClient } from '@/lib/supabase/admin';
import type { ActionResponse } from '@/lib/types';

export async function subscribeNewsletter(email: string, firstName?: string): Promise<ActionResponse> {
  const normalized = email.trim().toLowerCase();
  if (!normalized || !normalized.includes('@')) {
    return { ok: false, message: 'Por favor, introduza um e-mail válido.' };
  }
  const name = firstName?.trim() || null;

  const supabase = createAdminSupabaseClient();

  if (supabase) {
    let { error } = await supabase
      .from('newsletter_subscribers')
      .upsert({ email: normalized, first_name: name }, { onConflict: 'email' });

    // Coluna first_name ainda não criada (migração em falta): guarda só o e-mail
    if (error?.code === '42703' || error?.code === 'PGRST204') {
      ({ error } = await supabase
        .from('newsletter_subscribers')
        .upsert({ email: normalized }, { onConflict: 'email' }));
    }

    if (error) {
      return { ok: false, message: 'Não foi possível subscrever agora. Tente novamente.' };
    }
  }

  return {
    ok: true,
    message: 'Obrigado! A sua subscrição foi registada (modo demonstração escolar).',
  };
}

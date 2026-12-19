'use server';

import { createAdminSupabaseClient } from '@/lib/supabase/admin';
import { DONATION_OBJECTIVES, isDonationObjective } from '@/lib/objectives';
import type { ActionResponse, DonationPayload } from '@/lib/types';

export async function submitDonation(payload: DonationPayload): Promise<ActionResponse> {
  if (!Number.isInteger(payload.amount) || payload.amount < 50 || payload.amount > 500000) {
    return { ok: false, message: 'Escolha um valor entre 50 MT e 500.000 MT.' };
  }

  // Impede objetivos fora do escopo (crianças e orfanatos), mesmo chamando a action diretamente
  if (!isDonationObjective(payload.objective)) {
    return { ok: false, message: 'Objetivo inválido: apenas apoio a crianças e orfanatos.' };
  }

  const supabase = createAdminSupabaseClient();
  if (!supabase) {
    return { ok: false, message: 'Supabase não configurado. Preencha o .env.local.' };
  }

  // Verifica no servidor quem é o doador (não confia só no navegador)
  const { data, error: authError } = await supabase.auth.getUser(payload.accessToken);
  if (authError || !data.user) {
    return { ok: false, message: 'Sessão inválida. Entre na sua conta para doar.' };
  }

  // Conta suspensa não pode doar
  if (data.user.banned_until && new Date(data.user.banned_until) > new Date()) {
    return { ok: false, message: 'Esta conta está suspensa.' };
  }

  // Se escolheu um orfanato, ele tem de existir e estar verificado
  let orphanageId: string | null = null;
  if (payload.orphanageId) {
    const { data: orphanage } = await supabase
      .from('orphanages')
      .select('id')
      .eq('id', payload.orphanageId)
      .eq('verified', true)
      .maybeSingle();

    if (!orphanage) {
      return { ok: false, message: 'Orfanato inválido ou ainda não verificado.' };
    }
    orphanageId = orphanage.id;
  }

  const { error } = await supabase.from('donations').insert({
    user_id: data.user.id,
    amount: payload.amount,
    frequency: payload.frequency,
    objective: payload.objective,
    orphanage_id: orphanageId,
    donor_name:
      payload.donorName ||
      data.user.user_metadata?.full_name ||
      data.user.user_metadata?.name ||
      null,
    donor_email: data.user.email,
  });

  if (error) {
    return { ok: false, message: 'Erro ao registar a doação na base de dados.' };
  }

  const freqLabel = payload.frequency === 'monthly' ? 'mensal' : 'única';
  const objLabel = DONATION_OBJECTIVES.find((o) => o.value === payload.objective)?.label;
  return {
    ok: true,
    message: `Obrigado! Doação ${freqLabel} de ${payload.amount} MT para "${objLabel}" registada (projeto escolar).`,
  };
}

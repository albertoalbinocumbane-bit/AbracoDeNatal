'use server';

import { createAdminSupabaseClient } from '@/lib/supabase/admin';
import { isOrganizationType } from '@/lib/objectives';
import type { ActionResponse, BeneficiaryPayload } from '@/lib/types';

export async function registerBeneficiary(payload: BeneficiaryPayload): Promise<ActionResponse> {
  const fullName = payload.fullName.trim();
  const phone = payload.phone.replace(/\s+/g, '');
  const province = payload.province.trim();
  const district = payload.district.trim();
  const organizationName = payload.organizationName?.trim() || '';

  if (!isOrganizationType(payload.organizationType)) {
    return { ok: false, message: 'Tipo de cadastro inválido.' };
  }
  if (payload.organizationType !== 'legal_guardian' && organizationName.length < 3) {
    return { ok: false, message: 'Introduza o nome da instituição.' };
  }
  if (fullName.length < 3) {
    return { ok: false, message: 'Introduza o nome completo da pessoa responsável.' };
  }
  if (!/^(\+?258)?8[2-7]\d{7}$/.test(phone)) {
    return { ok: false, message: 'Número inválido. Ex.: 84 123 4567.' };
  }
  if (!province || !district) {
    return { ok: false, message: 'Indique a província e o distrito.' };
  }
  if (!Number.isInteger(payload.childrenCount) || payload.childrenCount < 1) {
    return { ok: false, message: 'Indique o número de crianças a cargo.' };
  }

  const supabase = createAdminSupabaseClient();
  if (!supabase) {
    return { ok: false, message: 'Supabase não configurado. Preencha o .env.local.' };
  }

  const { error } = await supabase.from('beneficiaries').insert({
    organization_type: payload.organizationType,
    organization_name: organizationName || null,
    registration_number: payload.registrationNumber?.trim() || null,
    full_name: fullName,
    phone,
    province,
    district,
    children_count: payload.childrenCount,
    needs: payload.needs?.trim() || null,
  });

  if (error) {
    if (error.code === '23505') {
      return { ok: false, message: 'Este número já está cadastrado.' };
    }
    return { ok: false, message: 'Não foi possível concluir o cadastro. Tente novamente.' };
  }

  return { ok: true, message: 'Cadastro recebido! Fica pendente até ser verificado pela nossa equipa.' };
}

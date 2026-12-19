'use server';

import { createAdminSupabaseClient } from '@/lib/supabase/admin';
import {
  validateFaq,
  validateHero,
  validateNeeds,
  validateTransparency,
} from '@/lib/admin/content';
import type { SiteContent } from '@/lib/admin/types';

// Lido pelo site público. Se não houver nada na base de dados, o site usa os textos por defeito.
export async function getPublicContent(): Promise<SiteContent> {
  const supabase = createAdminSupabaseClient();
  if (!supabase) return {};

  const { data, error } = await supabase.from('site_content').select('key, value');
  if (error || !data) return {};

  const out: SiteContent = {};
  for (const row of data) {
    // Revalida ao ler: nunca mostra conteúdo malformado
    if (row.key === 'hero') {
      const r = validateHero(row.value);
      if (r.ok) out.hero = r.value;
    } else if (row.key === 'needs') {
      const r = validateNeeds(row.value);
      if (r.ok) out.needs = r.value;
    } else if (row.key === 'transparency') {
      const r = validateTransparency(row.value);
      if (r.ok) out.transparency = r.value;
    } else if (row.key === 'faq') {
      const r = validateFaq(row.value);
      if (r.ok) out.faq = r.value;
    }
  }
  return out;
}

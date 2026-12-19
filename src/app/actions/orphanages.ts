'use server';

import { createAdminSupabaseClient } from '@/lib/supabase/admin';
import type { OrphanageOption } from '@/lib/types';

// Lista só os orfanatos verificados, para o doador escolher no modal
export async function listVerifiedOrphanages(): Promise<OrphanageOption[]> {
  const supabase = createAdminSupabaseClient();
  if (!supabase) return [];

  const { data, error } = await supabase
    .from('orphanages')
    .select('id, name, location, children_count')
    .eq('verified', true)
    .order('name');

  if (error || !data) return [];

  return data.map((o) => ({
    id: o.id,
    name: o.name,
    location: o.location,
    childrenCount: o.children_count,
  }));
}

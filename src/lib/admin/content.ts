import { normalizeIcon } from '../icons';
import type { FaqBlock, FaqItem, TransparencyItem } from '@/lib/types';
import type { HeroContent, NeedItem } from './types';

type Checked<T> = { ok: true; value: T } | { ok: false; message: string };

const str = (v: unknown, max: number): string | null =>
  typeof v === 'string' && v.trim().length > 0 && v.trim().length <= max ? v.trim() : null;

// Só caminhos do próprio site (/images/...) ou https — sem aspas/parênteses (usado em CSS url())
const IMAGE_RE = /^(\/[\w\-./]+|https:\/\/[^\s'"()\\]+)$/;

export function validateHero(v: unknown): Checked<HeroContent> {
  const o = v as Partial<HeroContent>;
  const title = str(o?.title, 150);
  const text = str(o?.text, 600);
  const images = Array.isArray(o?.images) ? o.images.map((i) => String(i).trim()).filter(Boolean) : [];
  if (!title) return { ok: false, message: 'O título é obrigatório (máx. 150 caracteres).' };
  if (!text) return { ok: false, message: 'O texto é obrigatório (máx. 600 caracteres).' };
  if (images.length < 1 || images.length > 10) return { ok: false, message: 'Indique entre 1 e 10 imagens.' };
  if (!images.every((i) => IMAGE_RE.test(i))) {
    return { ok: false, message: 'Imagem inválida. Use /images/... ou um endereço https://...' };
  }
  return { ok: true, value: { title, text, images } };
}

export function validateNeeds(v: unknown): Checked<NeedItem[]> {
  if (!Array.isArray(v) || v.length < 1 || v.length > 20) {
    return { ok: false, message: 'Indique entre 1 e 20 necessidades.' };
  }
  const out: NeedItem[] = [];
  for (const it of v) {
    const icon = normalizeIcon(str((it as NeedItem)?.icon, 8));
    const text = str((it as NeedItem)?.text, 300);
    if (!icon || !text) return { ok: false, message: 'Cada necessidade precisa de ícone e texto (máx. 300).' };
    out.push({ icon, text });
  }
  return { ok: true, value: out };
}

export function validateTransparency(v: unknown): Checked<TransparencyItem[]> {
  if (!Array.isArray(v) || v.length < 1 || v.length > 12) {
    return { ok: false, message: 'Indique entre 1 e 12 itens de transparência.' };
  }
  const out: TransparencyItem[] = [];
  for (let i = 0; i < v.length; i++) {
    const it = v[i] as TransparencyItem;
    const icon = normalizeIcon(str(it?.icon, 8));
    const title = str(it?.title, 100);
    const text = str(it?.text, 400);
    if (!icon || !title || !text) {
      return { ok: false, message: 'Cada item precisa de ícone, título e texto.' };
    }
    out.push({ id: `t-${i + 1}`, icon, title, text });
  }
  return { ok: true, value: out };
}

function validBlock(b: unknown): FaqBlock | null {
  const o = b as FaqBlock;
  if (o?.type === 'p') {
    const text = str(o.text, 2000);
    return text ? { type: 'p', text, ...(o.strong ? { strong: true } : {}) } : null;
  }
  if (o?.type === 'ul' && Array.isArray(o.items) && o.items.length > 0 && o.items.length <= 20) {
    const items = o.items.map((i) => {
      const text = str(i?.text, 1000);
      const label = i?.label ? str(i.label, 100) : null;
      return text ? { ...(label ? { label } : {}), text } : null;
    });
    return items.every(Boolean) ? { type: 'ul', items: items as { label?: string; text: string }[] } : null;
  }
  if (o?.type === 'ol' && Array.isArray(o.items) && o.items.length > 0 && o.items.length <= 20) {
    const items = o.items.map((t) => str(t, 1000));
    return items.every(Boolean) ? { type: 'ol', items: items as string[] } : null;
  }
  return null;
}

export function validateFaq(v: unknown): Checked<FaqItem[]> {
  if (!Array.isArray(v) || v.length < 1 || v.length > 30) {
    return { ok: false, message: 'Indique entre 1 e 30 perguntas.' };
  }
  const out: FaqItem[] = [];
  for (let i = 0; i < v.length; i++) {
    const it = v[i] as FaqItem;
    const question = str(it?.question, 200);
    const blocks = Array.isArray(it?.answer) ? it.answer.map(validBlock) : [];
    if (!question) return { ok: false, message: `A pergunta ${i + 1} está vazia ou é demasiado longa.` };
    if (blocks.length < 1 || blocks.length > 20 || !blocks.every(Boolean)) {
      return { ok: false, message: `A resposta da pergunta ${i + 1} está vazia ou inválida.` };
    }
    out.push({ id: `faq-${i + 1}`, question, answer: blocks as FaqBlock[] });
  }
  return { ok: true, value: out };
}

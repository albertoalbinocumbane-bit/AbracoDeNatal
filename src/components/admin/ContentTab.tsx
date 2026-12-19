'use client';

import { useState } from 'react';
import { getContentForAdmin, resetContent, saveContent } from '@/app/actions/admin';
import { FAQ_ITEMS, NEEDS_LIST, TRANSPARENCY_ITEMS } from '@/lib/data';
import { DEFAULT_HERO } from '@/lib/heroDefaults';
import { blocksToText, textToBlocks } from '@/lib/faqText';
import type { ContentKey, SiteContent } from '@/lib/admin/types';
import styles from '@/app/admin/admin.module.css';
import { useLoad } from './useLoad';

type Msg = { ok: boolean; text: string } | null;

const SECTIONS: { id: ContentKey; label: string }[] = [
  { id: 'hero', label: 'Início (título e fotos)' },
  { id: 'needs', label: 'Necessidades' },
  { id: 'transparency', label: 'Transparência' },
  { id: 'faq', label: 'FAQ' },
];

interface EditorProps {
  content: SiteContent;
  onSave: (key: ContentKey, value: unknown) => Promise<void>;
  onReset: (key: ContentKey) => Promise<void>;
}

function Actions({ k, onReset }: { k: ContentKey; onReset: EditorProps['onReset'] }) {
  return (
    <>
      <button type="submit" className="btn btn-primary">Guardar alterações</button>
      <button
        type="button"
        className="btn btn-outline"
        style={{ marginLeft: 10 }}
        onClick={() => confirm('Repor o texto original do site nesta secção?') && onReset(k)}
      >
        Repor original
      </button>
    </>
  );
}

function HeroEditor({ content, onSave, onReset }: EditorProps) {
  const h = content.hero ?? DEFAULT_HERO;
  const [title, setTitle] = useState(h.title);
  const [text, setText] = useState(h.text);
  const [images, setImages] = useState(h.images.join('\n'));

  return (
    <form onSubmit={(e) => { e.preventDefault(); onSave('hero', { title, text, images: images.split('\n').map((s) => s.trim()).filter(Boolean) }); }}>
      <div className={styles.field}>
        <label className={styles.label}>Título principal</label>
        <input className="input" value={title} onChange={(e) => setTitle(e.target.value)} />
      </div>
      <div className={styles.field}>
        <label className={styles.label}>Texto de apoio</label>
        <textarea className={styles.textarea} rows={4} value={text} onChange={(e) => setText(e.target.value)} />
      </div>
      <div className={styles.field}>
        <label className={styles.label}>Fotos de fundo (uma por linha, na ordem em que passam)</label>
        <textarea className={styles.textarea} rows={5} value={images} onChange={(e) => setImages(e.target.value)} />
        <span className={styles.muted}>
          Use caminhos da pasta <code>public</code> (ex.: <code>/images/hero/hero-1.jpg</code>) ou endereços <code>https://...</code>. Para usar fotos novas, coloque-as na pasta <code>public/images/hero/</code>.
        </span>
      </div>
      <Actions k="hero" onReset={onReset} />
    </form>
  );
}

function NeedsEditor({ content, onSave, onReset }: EditorProps) {
  const [rows, setRows] = useState(content.needs ?? NEEDS_LIST);
  const upd = (i: number, patch: Partial<{ icon: string; text: string }>) =>
    setRows(rows.map((r, idx) => (idx === i ? { ...r, ...patch } : r)));

  return (
    <form onSubmit={(e) => { e.preventDefault(); onSave('needs', rows); }}>
      {rows.map((r, i) => (
        <div className={styles.row} key={i}>
          <input className="input" style={{ minWidth: 0 }} value={r.icon} onChange={(e) => upd(i, { icon: e.target.value })} aria-label="Ícone" />
          <input className="input" style={{ minWidth: 0 }} value={r.text} onChange={(e) => upd(i, { text: e.target.value })} aria-label="Texto" />
          <button type="button" className={`${styles.btnSm} ${styles.btnDanger}`} onClick={() => setRows(rows.filter((_, idx) => idx !== i))}>Remover</button>
        </div>
      ))}
      <button type="button" className={styles.btnSm} style={{ marginBottom: 16 }} onClick={() => setRows([...rows, { icon: '⭐', text: '' }])}>+ Adicionar necessidade</button>
      <div><Actions k="needs" onReset={onReset} /></div>
    </form>
  );
}

function TransparencyEditor({ content, onSave, onReset }: EditorProps) {
  const [rows, setRows] = useState(content.transparency ?? TRANSPARENCY_ITEMS);
  const upd = (i: number, patch: Partial<{ icon: string; title: string; text: string }>) =>
    setRows(rows.map((r, idx) => (idx === i ? { ...r, ...patch } : r)));

  return (
    <form onSubmit={(e) => { e.preventDefault(); onSave('transparency', rows); }}>
      {rows.map((r, i) => (
        <div className={styles.rowT} key={i}>
          <input className="input" style={{ minWidth: 0 }} value={r.icon} onChange={(e) => upd(i, { icon: e.target.value })} aria-label="Ícone" />
          <input className="input" style={{ minWidth: 0 }} value={r.title} placeholder="Título" onChange={(e) => upd(i, { title: e.target.value })} />
          <input className="input" style={{ minWidth: 0 }} value={r.text} placeholder="Texto" onChange={(e) => upd(i, { text: e.target.value })} />
          <button type="button" className={`${styles.btnSm} ${styles.btnDanger}`} onClick={() => setRows(rows.filter((_, idx) => idx !== i))}>Remover</button>
        </div>
      ))}
      <button type="button" className={styles.btnSm} style={{ marginBottom: 16 }} onClick={() => setRows([...rows, { id: `new-${rows.length}`, icon: '⭐', title: '', text: '' }])}>+ Adicionar item</button>
      <div><Actions k="transparency" onReset={onReset} /></div>
    </form>
  );
}

function FaqEditor({ content, onSave, onReset }: EditorProps) {
  const [items, setItems] = useState(
    (content.faq ?? FAQ_ITEMS).map((f) => ({ question: f.question, answer: blocksToText(f.answer) })),
  );
  const upd = (i: number, patch: Partial<{ question: string; answer: string }>) =>
    setItems(items.map((r, idx) => (idx === i ? { ...r, ...patch } : r)));

  return (
    <form onSubmit={(e) => { e.preventDefault(); onSave('faq', items.map((it) => ({ question: it.question, answer: textToBlocks(it.answer) }))); }}>
      <p className={styles.muted} style={{ marginBottom: 12 }}>
        Formato da resposta: separe parágrafos com uma linha em branco. <code>**Sim.**</code> = negrito. Listas: <code>- **Título**: texto</code> (marcadores) ou <code>1. texto</code> (numerada).
      </p>
      {items.map((it, i) => (
        <div className={styles.faqBox} key={i}>
          <div className={styles.field}>
            <label className={styles.label}>Pergunta {i + 1}</label>
            <input className="input" value={it.question} onChange={(e) => upd(i, { question: e.target.value })} />
          </div>
          <div className={styles.field}>
            <label className={styles.label}>Resposta</label>
            <textarea className={styles.textarea} rows={7} value={it.answer} onChange={(e) => upd(i, { answer: e.target.value })} />
          </div>
          <button type="button" className={`${styles.btnSm} ${styles.btnDanger}`} onClick={() => setItems(items.filter((_, idx) => idx !== i))}>Remover pergunta</button>
        </div>
      ))}
      <button type="button" className={styles.btnSm} style={{ marginBottom: 16 }} onClick={() => setItems([...items, { question: '', answer: '' }])}>+ Adicionar pergunta</button>
      <div><Actions k="faq" onReset={onReset} /></div>
    </form>
  );
}

export function ContentTab({ token }: { token: string }) {
  const { data, error, loading, reload } = useLoad(() => getContentForAdmin(token), token);
  const [section, setSection] = useState<ContentKey>('hero');
  const [version, setVersion] = useState(0);
  const [msg, setMsg] = useState<Msg>(null);

  async function onSave(key: ContentKey, value: unknown) {
    const r = await saveContent(token, key, value);
    setMsg({ ok: r.ok, text: r.ok ? 'Guardado. O site público já mostra a alteração.' : r.message });
    if (r.ok) { reload(); setVersion((v) => v + 1); }
  }

  async function onReset(key: ContentKey) {
    const r = await resetContent(token, key);
    setMsg({ ok: r.ok, text: r.ok ? 'Texto original reposto.' : r.message });
    if (r.ok) { reload(); setVersion((v) => v + 1); }
  }

  if (loading && !data) return <p className={styles.muted}>A carregar...</p>;
  if (error || !data) return <div className="feedback err">{error}</div>;

  const props: EditorProps = { content: data, onSave, onReset };
  const k = `${section}-${version}`;

  return (
    <div className={styles.card}>
      <h2 className={styles.cardTitle}>Conteúdo do site</h2>
      <p className={styles.muted} style={{ marginBottom: 12 }}>
        Edite os textos que aparecem no site público. O site não tem uma secção de notícias neste momento.
      </p>
      <div className={styles.tabs} style={{ paddingTop: 0 }}>
        {SECTIONS.map((s) => (
          <button key={s.id} type="button"
            className={`${styles.tab} ${section === s.id ? styles.tabActive : ''}`}
            onClick={() => { setSection(s.id); setMsg(null); }}>
            {s.label}
          </button>
        ))}
      </div>
      {msg && <div className={`feedback ${msg.ok ? 'ok' : 'err'}`} style={{ marginBottom: 14 }}>{msg.text}</div>}
      <div style={{ marginTop: 14 }}>
        {section === 'hero' && <HeroEditor key={k} {...props} />}
        {section === 'needs' && <NeedsEditor key={k} {...props} />}
        {section === 'transparency' && <TransparencyEditor key={k} {...props} />}
        {section === 'faq' && <FaqEditor key={k} {...props} />}
      </div>
    </div>
  );
}

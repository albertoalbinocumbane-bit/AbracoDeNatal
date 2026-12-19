import type { FaqBlock } from './types';

// Formato simples para editar respostas:
//   Parágrafos separados por uma linha em branco
//   **Sim.**                      -> parágrafo a negrito
//   - **Título**: texto           -> lista com marcadores (título a negrito opcional)
//   1. texto                      -> lista numerada

export function blocksToText(blocks: FaqBlock[]): string {
  return blocks
    .map((b) => {
      if (b.type === 'p') return b.strong ? `**${b.text}**` : b.text;
      if (b.type === 'ul') {
        return b.items.map((i) => (i.label ? `- **${i.label}**: ${i.text}` : `- ${i.text}`)).join('\n');
      }
      return b.items.map((t, i) => `${i + 1}. ${t}`).join('\n');
    })
    .join('\n\n');
}

export function textToBlocks(text: string): FaqBlock[] {
  const blocks: FaqBlock[] = [];
  for (const chunk of text.replace(/\r/g, '').split(/\n{2,}/)) {
    const lines = chunk.split('\n').map((l) => l.trim()).filter(Boolean);
    if (lines.length === 0) continue;

    if (lines.every((l) => /^-\s+/.test(l))) {
      blocks.push({
        type: 'ul',
        items: lines.map((l) => {
          const t = l.replace(/^-\s+/, '');
          const m = t.match(/^\*\*([^*]+)\*\*:?\s*(.*)$/);
          return m ? { label: m[1], text: m[2] } : { text: t };
        }),
      });
    } else if (lines.every((l) => /^\d+[.)]\s+/.test(l))) {
      blocks.push({ type: 'ol', items: lines.map((l) => l.replace(/^\d+[.)]\s+/, '')) });
    } else {
      const joined = lines.join(' ');
      const m = joined.match(/^\*\*([^*]+)\*\*$/);
      blocks.push(m ? { type: 'p', text: m[1], strong: true } : { type: 'p', text: joined });
    }
  }
  return blocks;
}

'use client';

import { useState } from 'react';
import type { FaqBlock, FaqItem } from '@/lib/types';

interface FaqAccordionProps {
  items: FaqItem[];
}

function renderBlock(block: FaqBlock, index: number) {
  if (block.type === 'p') {
    return (
      <p key={index} className={block.strong ? 'faq-strong' : undefined}>
        {block.text}
      </p>
    );
  }
  if (block.type === 'ul') {
    return (
      <ul key={index}>
        {block.items.map((it) => (
          <li key={it.text}>
            {it.label && <strong>{it.label}: </strong>}
            {it.text}
          </li>
        ))}
      </ul>
    );
  }
  return (
    <ol key={index}>
      {block.items.map((text) => (
        <li key={text}>{text}</li>
      ))}
    </ol>
  );
}

export function FaqAccordion({ items }: FaqAccordionProps) {
  const [openId, setOpenId] = useState<string | null>(items[0]?.id ?? null);

  return (
    <div className="faq-list">
      {items.map((item) => {
        const isOpen = openId === item.id;
        return (
          <div className="faq-item" key={item.id}>
            <button
              type="button"
              className="faq-question"
              aria-expanded={isOpen}
              onClick={() => setOpenId(isOpen ? null : item.id)}
            >
              <span>{item.question}</span>
              <span>{isOpen ? '−' : '+'}</span>
            </button>
            {isOpen && <div className="faq-answer">{item.answer.map(renderBlock)}</div>}
          </div>
        );
      })}
    </div>
  );
}

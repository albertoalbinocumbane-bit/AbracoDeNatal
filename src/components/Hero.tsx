'use client';

import { useEffect, useState } from 'react';
import { DEFAULT_HERO, HERO_POSITIONS } from '@/lib/heroDefaults';
import type { HeroContent } from '@/lib/admin/types';

interface HeroProps {
  onDonateClick: () => void;
  content?: HeroContent; // editável na área de gestão
}

const INTERVAL_MS = 6000;

export function Hero({ onDonateClick, content }: HeroProps) {
  const hero = content ?? DEFAULT_HERO;
  const SLIDES = hero.images.map((src) => ({ src, position: HERO_POSITIONS[src] ?? 'center 40%' }));
  const [atual, setAtual] = useState(0);

  // Passa uma imagem de cada vez; reinicia o tempo quando se clica num ponto
  useEffect(() => {
    const timer = setTimeout(() => setAtual((i) => (i + 1) % hero.images.length), INTERVAL_MS);
    return () => clearTimeout(timer);
  }, [atual]);

  return (
    <section id="topo" className="hero">
      {SLIDES.map((slide, i) => (
        <div
          key={slide.src}
          className={`hero-slide ${i === atual % SLIDES.length ? 'active' : ''}`}
          style={{ backgroundImage: `url('${slide.src}')`, backgroundPosition: slide.position }}
          aria-hidden="true"
        />
      ))}
      <div className="hero-overlay" aria-hidden="true" />

      <div className="container hero-grid">
        <div>
          <span className="eyebrow">Natal dos Pequenos Guerreiros</span>
          <h1>{hero.title}</h1>
          <p>{hero.text}</p>
          <button type="button" className="btn btn-primary" onClick={onDonateClick}>
            Doar para crianças e orfanatos
          </button>
        </div>
        <aside className="impact-card" aria-label="Resumo de impacto">
          <div className="impact-stat">
            <strong>8 em cada 10</strong>
            <span>crianças em Moçambique vivem em situação de pobreza multidimensional</span>
          </div>
          <div className="impact-stat">
            <strong>100% infantil</strong>
            <span>cada doação tem um objetivo ligado a crianças ou a orfanatos</span>
          </div>
          <div className="impact-stat">
            <strong>Orfanatos verificados</strong>
            <span>só recebem apoio instituições cujo cadastro foi aprovado</span>
          </div>
        </aside>
      </div>

      <div className="hero-dots">
        {SLIDES.map((slide, i) => (
          <button
            key={slide.src}
            type="button"
            className={`hero-dot ${i === atual % SLIDES.length ? 'active' : ''}`}
            onClick={() => setAtual(i)}
            aria-label={`Mostrar imagem ${i + 1}`}
          />
        ))}
      </div>
    </section>
  );
}

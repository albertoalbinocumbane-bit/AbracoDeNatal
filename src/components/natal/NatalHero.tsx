'use client';

import { ChevronLeft, ChevronRight } from 'lucide-react';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import styles from '@/app/natal/natal.module.css';

const SLIDES = [
  {
    image: '/images/fundo1.jpg',
    title: 'Natal dos Pequenos Guerreiros: juntos contra a pobreza extrema',
    text: 'Em Moçambique, muitas crianças enfrentam falta de alimentação adequada, saúde e condições básicas de vida. A nossa campanha leva cestas básicas, brinquedos e esperança a crianças em situação de vulnerabilidade neste Natal.',
    cta: 'Fazer doação',
    href: '/',
  },
  {
    image: '/images/fundo2.jpg',
    title: 'Estás ou conheces uma criança em situação vulnerável?',
    text: 'Cerca de 8 em cada 10 crianças vivem em situação de pobreza multidimensional. Ajuda-nos a identificar famílias que mais precisam para que nenhuma criança fique sem apoio neste Natal.',
    cta: 'Receber doação',
    href: '/#cadastro',
  },
];

export function NatalHero() {
  const [atual, setAtual] = useState(0);

  function mudarSlide(direcao: number) {
    setAtual((i) => (i + direcao + SLIDES.length) % SLIDES.length);
  }

  // Passa sozinho a cada 7 segundos (reinicia quando o utilizador clica nas setas)
  useEffect(() => {
    const timer = setTimeout(() => mudarSlide(1), 7000);
    return () => clearTimeout(timer);
  }, [atual]);

  return (
    <section className={styles.hero}>
      {SLIDES.map((s, i) => (
        <div
          key={s.title}
          className={`${styles.slide} ${i === atual ? styles.slideActive : ''}`}
          style={{ backgroundImage: `url('${s.image}')` }}
        >
          <div className={styles.heroContent}>
            <h1>{s.title}</h1>
            <p>{s.text}</p>
            <Link href={s.href} className={styles.ctaBtn}>{s.cta}</Link>
          </div>
        </div>
      ))}

      <button type="button" className={`${styles.navArrow} ${styles.arrowLeft}`}
        onClick={() => mudarSlide(-1)} aria-label="Anterior"><ChevronLeft aria-hidden="true" /></button>
      <button type="button" className={`${styles.navArrow} ${styles.arrowRight}`}
        onClick={() => mudarSlide(1)} aria-label="Próximo"><ChevronRight aria-hidden="true" /></button>
    </section>
  );
}

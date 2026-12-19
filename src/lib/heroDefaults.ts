import type { HeroContent } from './admin/types';

export const DEFAULT_HERO: HeroContent = {
  title: 'Um abraço de Natal para as crianças que mais precisam',
  text: 'Ajude-nos a levar alimentação, saúde, educação e um Natal com esperança a crianças em situação de vulnerabilidade e aos orfanatos que cuidam delas em Moçambique.',
  images: [
    '/images/hero/hero-1.jpg',
    '/images/hero/hero-2.jpg',
    '/images/hero/hero-3.jpg',
    '/images/hero/hero-4.jpg',
  ],
};

// Enquadramento (para os rostos aparecerem) das fotos de origem
export const HERO_POSITIONS: Record<string, string> = {
  '/images/hero/hero-1.jpg': 'center 40%',
  '/images/hero/hero-2.jpg': 'center 52%',
  '/images/hero/hero-3.jpg': 'center 28%',
  '/images/hero/hero-4.jpg': 'center 40%',
};

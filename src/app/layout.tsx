import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'AbracoDeNatal.com — Natal dos Pequenos Guerreiros',
  description: 'Projeto escolar educativo: doações para crianças em situação de vulnerabilidade e apoio a orfanatos em Moçambique.',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="pt">
      <body>{children}</body>
    </html>
  );
}

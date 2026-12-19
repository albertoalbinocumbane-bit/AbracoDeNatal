'use client';

import { NAV_ITEMS, type ViewId } from '@/lib/views';

interface HeaderProps {
  active: ViewId;
  onDonateClick: () => void;
  userEmail: string | null;
  onLoginClick: () => void;
  onLogout: () => void;
}

export function Header({ active, onDonateClick, userEmail, onLoginClick, onLogout }: HeaderProps) {
  return (
    <>
          <header className="header">
        <div className="container header-inner">
          <a href="#topo" className="logo">
            AbracoDeNatal.com
          </a>
          <nav className="nav" aria-label="Menu principal">
            {NAV_ITEMS.map((item) => (
              <a
                key={item.id}
                href={`#${item.id}`}
                className={`nav-btn ${active === item.id ? 'active' : ''}`}
                aria-current={active === item.id ? 'page' : undefined}
              >
                {item.label}
              </a>
            ))}
          </nav>
          {userEmail ? (
            <button type="button" className="btn btn-outline" onClick={onLogout}>
              Sair
            </button>
          ) : (
            <button type="button" className="btn btn-outline" onClick={onLoginClick}>
              Entrar
            </button>
          )}
          <button type="button" className="btn btn-primary" onClick={onDonateClick}>
            Doar agora
          </button>
        </div>
      </header>
    </>
  );
}
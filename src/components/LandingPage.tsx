'use client';

import { ContentIcon } from './ContentIcon';

import { useEffect, useState } from 'react';
import type { Session } from '@supabase/supabase-js';
import { getBrowserSupabase } from '@/lib/supabase/client';
import { FAQ_ITEMS, NEEDS_LIST, TRANSPARENCY_ITEMS } from '@/lib/data';
import { getPublicContent } from '@/app/actions/content';
import type { SiteContent } from '@/lib/admin/types';
import { viewFromHash, type ViewId } from '@/lib/views';
import { Header } from './Header';
import { Hero } from './Hero';
import { FaqAccordion } from './FaqAccordion';
import { ClosingBlock } from './ClosingBlock';
import { DonationModal } from './DonationModal';
import { Footer } from './Footer';
import { AuthModal } from './AuthModal';
import { BeneficiaryForm } from './BeneficiaryForm';

export function LandingPage() {
  const [view, setView] = useState<ViewId>('inicio');
  const [modalOpen, setModalOpen] = useState(false);
  const [authOpen, setAuthOpen] = useState(false);
  const [pendingDonate, setPendingDonate] = useState(false);
  const [userEmail, setUserEmail] = useState<string | null>(null);
  const [userName, setUserName] = useState('');
  const [accessToken, setAccessToken] = useState('');
  const [content, setContent] = useState<SiteContent>({}); // textos editados na área de gestão

  // Mostra só a secção indicada no endereço (#sobre, #faq, ...)
  useEffect(() => {
    function syncView() {
      setView(viewFromHash(window.location.hash));
      window.scrollTo({ top: 0 });
    }
    syncView();
    window.addEventListener('hashchange', syncView);
    return () => window.removeEventListener('hashchange', syncView);
  }, []);

  // Textos editáveis: se não houver nada guardado, usa os textos por defeito
  useEffect(() => {
    getPublicContent().then(setContent).catch(() => {});
  }, []);

  useEffect(() => {
    const supabase = getBrowserSupabase();
    if (!supabase) return;

    function applySession(session: Session | null) {
      setUserEmail(session?.user.email ?? null);
      setAccessToken(session?.access_token ?? '');
      const meta = session?.user.user_metadata;
      setUserName(meta?.full_name || meta?.name || '');
    }

    supabase.auth.getSession().then(({ data }) => applySession(data.session));

    const { data: sub } = supabase.auth.onAuthStateChange((event, session) => {
      applySession(session);
      // Voltou do login com Google a partir do botão "Doar": continua para a doação
      if (event === 'SIGNED_IN' && session) {
        try {
          if (sessionStorage.getItem('abraco:afterAuth') === 'donate') {
            sessionStorage.removeItem('abraco:afterAuth');
            setModalOpen(true);
          }
        } catch {
          /* sem sessionStorage */
        }
      }
    });
    return () => sub.subscription.unsubscribe();
  }, []);

  // Só abre o modal de doação se o doador tiver sessão iniciada
  function openDonate() {
    if (accessToken) {
      setModalOpen(true);
    } else {
      setPendingDonate(true); // depois de entrar, continua para a doação
      setAuthOpen(true);
    }
  }

  function openLogin() {
    setPendingDonate(false); // quem só quer entrar não vê o modal de doação
    setAuthOpen(true);
  }

  async function handleLogout() {
    await getBrowserSupabase()?.auth.signOut();
  }

  return (
    <>
      <Header
        active={view}
        onDonateClick={openDonate}
        userEmail={userEmail}
        onLoginClick={openLogin}
        onLogout={handleLogout}
      />

      <main className="view">
        {view === 'inicio' && <Hero onDonateClick={openDonate} content={content.hero} />}

        {view === 'sobre' && (
          <section className="section">
            <div className="container">
              <h2 className="section-title">Cada criança merece um Natal com esperança</h2>
              <p className="section-lead">
                Muitas crianças enfrentam falta de alimentação adequada, saúde e condições
                básicas de vida. A sua doação é dirigida exclusivamente a crianças em situação de
                vulnerabilidade e aos orfanatos que cuidam delas:
              </p>
              <div className="grid-2">
                {(content.needs ?? NEEDS_LIST).map((item) => (
                  <div className="card need-card" key={item.text}>
                    <span className="need-icon" aria-hidden="true">
                      <ContentIcon name={item.icon} />
                    </span>
                    <p>{item.text}</p>
                  </div>
                ))}
              </div>
            </div>
          </section>
        )}

        {view === 'como-funciona' && (
          <section className="section">
            <div className="container">
              <h2 className="section-title">Do seu abraço até à criança</h2>
              <p className="section-lead">
                Crie a sua conta, escolha o objetivo da doação (alimentação, saúde, educação,
                Natal ou apoio a orfanatos) e, se quiser, o orfanato que a recebe. Os orfanatos e
                tutores cadastram-se e são verificados antes de receberem qualquer apoio.
              </p>
              <button type="button" className="btn btn-primary" onClick={openDonate}>
                Doar para crianças e orfanatos
              </button>
            </div>
          </section>
        )}

        {view === 'transparencia' && (
          <section className="section">
            <div className="container">
              <h2 className="section-title">Transparência e prestação de contas</h2>
              <div className="grid-2">
                {(content.transparency ?? TRANSPARENCY_ITEMS).map((item) => (
                  <div className="card need-card" key={item.id}>
                    <span className="need-icon" aria-hidden="true">
                      <ContentIcon name={item.icon} />
                    </span>
                    <div>
                      <strong>{item.title}</strong>
                      <p>{item.text}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </section>
        )}

        {view === 'cadastro' && (
          <section className="section">
            <div className="container">
              <h2 className="section-title">Cadastro de orfanatos e tutores</h2>
              <p className="section-lead">
                É responsável por um orfanato, centro de acolhimento ou tutor legal de crianças em
                situação vulnerável? Cadastre-se para receber apoio. Os dados serão analisados
                antes da aprovação.
              </p>
              <BeneficiaryForm />
            </div>
          </section>
        )}

        {view === 'faq' && (
          <section className="section">
            <div className="container">
              <h2 className="section-title">Perguntas frequentes</h2>
              <FaqAccordion items={content.faq ?? FAQ_ITEMS} />
            </div>
          </section>
        )}

        <ClosingBlock />
      </main>

      <Footer />
      <DonationModal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        accessToken={accessToken}
        donorName={userName}
        donorEmail={userEmail ?? ''}
      />
      <AuthModal
        open={authOpen}
        wantsToDonate={pendingDonate}
        onClose={() => setAuthOpen(false)}
        onSuccess={() => {
          setAuthOpen(false);
          if (pendingDonate) setModalOpen(true);
          setPendingDonate(false);
        }}
      />
    </>
  );
}

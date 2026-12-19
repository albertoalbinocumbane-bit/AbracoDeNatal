'use client';

import { useEffect, useState, FormEvent } from 'react';
import { getBrowserSupabase } from '@/lib/supabase/client';

interface AuthModalProps {
  open: boolean;
  onClose: () => void;
  onSuccess: () => void;
  wantsToDonate: boolean; // se entrou a partir de "Doar", continua para a doação depois do Google
}

const MIN_PASSWORD = 6;

// Traduz as mensagens (em inglês) do Supabase para português simples
function translateAuthError(message: string): string {
  const m = message.toLowerCase();
  if (m.includes('already registered') || m.includes('already been registered'))
    return 'Este e-mail já tem conta. Clique em "Já tenho conta" para entrar.';
  if (m.includes('invalid login credentials'))
    return 'E-mail ou palavra-passe incorretos.';
  if (m.includes('email not confirmed'))
    return 'Confirme o seu e-mail (veja a caixa de entrada e o spam) antes de entrar.';
  if (m.includes('rate limit') || m.includes('too many'))
    return 'Demasiadas tentativas. Aguarde alguns minutos e tente de novo.';
  if (m.includes('password'))
    return `A palavra-passe é fraca. Use pelo menos ${MIN_PASSWORD} caracteres.`;
  if (m.includes('email') && m.includes('invalid'))
    return 'E-mail inválido. Verifique se escreveu corretamente.';
  if (m.includes('signups not allowed') || m.includes('signup is disabled'))
    return 'A criação de contas está desativada no Supabase.';
  if (m.includes('failed to fetch') || m.includes('network'))
    return 'Sem ligação à Internet ou ao Supabase. Tente novamente.';
  return 'Não foi possível concluir. Tente novamente.';
}

export function AuthModal({ open, onClose, onSuccess, wantsToDonate }: AuthModalProps) {
  const [mode, setMode] = useState<'login' | 'signup'>('signup');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [status, setStatus] = useState<{ ok: boolean; message: string } | null>(null);

  // Fecha com a tecla Esc
  useEffect(() => {
    if (!open) return;
    function onKey(e: KeyboardEvent) {
      if (e.key === 'Escape') onClose();
    }
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  if (!open) return null;

  const missing = MIN_PASSWORD - password.length;

  function switchMode(next: 'login' | 'signup') {
    setStatus(null);
    setMode(next);
  }

  // Entrar / criar conta com o Gmail (Google). A página sai para a Google e volta.
  async function handleGoogle() {
    setStatus(null);
    const supabase = getBrowserSupabase();
    if (!supabase) {
      setStatus({
        ok: false,
        message: 'Configuração em falta: preencha o .env.local e reinicie o servidor (npm run dev).',
      });
      return;
    }
    try {
      sessionStorage.setItem('abraco:afterAuth', wantsToDonate ? 'donate' : '');
    } catch {
      /* navegador sem sessionStorage: segue sem lembrar a intenção */
    }
    const { error } = await supabase.auth.signInWithOAuth({
      provider: 'google',
      options: { redirectTo: `${window.location.origin}/` },
    });
    if (error) {
      setStatus({ ok: false, message: 'Não foi possível abrir o login com Google. Tente novamente.' });
    }
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setStatus(null);

    const cleanEmail = email.trim().toLowerCase();
    if (mode === 'signup' && name.trim().length < 2) {
      setStatus({ ok: false, message: 'Escreva o seu nome.' });
      return;
    }
    if (password.length < MIN_PASSWORD) {
      setStatus({ ok: false, message: `A palavra-passe precisa de pelo menos ${MIN_PASSWORD} caracteres.` });
      return;
    }

    const supabase = getBrowserSupabase();
    if (!supabase) {
      setStatus({
        ok: false,
        message: 'Configuração em falta: preencha o .env.local e reinicie o servidor (npm run dev).',
      });
      return;
    }

    setLoading(true);
    try {
      if (mode === 'signup') {
        const { data, error } = await supabase.auth.signUp({
          email: cleanEmail,
          password,
          options: { data: { full_name: name.trim() } },
        });

        if (error) {
          setStatus({ ok: false, message: translateAuthError(error.message) });
        } else if (data.user && data.user.identities?.length === 0) {
          // Supabase devolve "sucesso" sem criar nada quando o e-mail já existe
          setStatus({ ok: false, message: 'Este e-mail já tem conta. Clique em "Já tenho conta" para entrar.' });
        } else if (!data.session) {
          // Confirmação de e-mail ativa no Supabase
          setPassword('');
          setMode('login');
          setStatus({
            ok: true,
            message: 'Conta criada! Enviámos um e-mail de confirmação. Confirme-o e depois entre.',
          });
        } else {
          onSuccess();
        }
      } else {
        const { error } = await supabase.auth.signInWithPassword({
          email: cleanEmail,
          password,
        });
        if (error) {
          setStatus({ ok: false, message: translateAuthError(error.message) });
        } else {
          onSuccess();
        }
      }
    } catch {
      setStatus({ ok: false, message: 'Sem ligação à Internet ou ao Supabase. Tente novamente.' });
    } finally {
      setLoading(false);
    }
  }

  return (
    <div
      className="modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-label="Conta de doador"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="modal">
        <button type="button" className="modal-close" onClick={onClose} aria-label="Fechar">
          ×
        </button>
        <h2 style={{ fontFamily: 'Georgia, serif', marginBottom: 6 }}>
          {mode === 'signup' ? 'Criar conta de doador' : 'Entrar na sua conta'}
        </h2>
        <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem', marginBottom: 14 }}>
          {mode === 'signup'
            ? 'Leva menos de um minuto: nome, e-mail e uma palavra-passe.'
            : 'Use o e-mail e a palavra-passe com que criou a conta.'}
        </p>

        <button
          type="button"
          className="btn btn-outline"
          style={{ width: '100%', gap: 10, marginBottom: 12 }}
          onClick={handleGoogle}
        >
          <svg width="18" height="18" viewBox="0 0 48 48" aria-hidden="true">
            <path fill="#EA4335" d="M24 9.5c3.5 0 6.6 1.2 9.1 3.6l6.8-6.8C35.8 2.4 30.3 0 24 0 14.6 0 6.5 5.4 2.6 13.2l7.9 6.1C12.4 13.6 17.7 9.5 24 9.5z" />
            <path fill="#4285F4" d="M46.1 24.5c0-1.6-.1-3.1-.4-4.5H24v9h12.4c-.5 2.9-2.2 5.3-4.6 6.9l7.4 5.8c4.3-4 6.9-9.9 6.9-17.2z" />
            <path fill="#FBBC05" d="M10.5 28.7c-.5-1.4-.8-3-.8-4.7s.3-3.2.8-4.7l-7.9-6.1C.9 16.4 0 20.1 0 24s.9 7.6 2.6 10.8l7.9-6.1z" />
            <path fill="#34A853" d="M24 48c6.5 0 11.9-2.1 15.9-5.8l-7.4-5.8c-2.1 1.4-4.8 2.3-8.5 2.3-6.3 0-11.6-4.1-13.5-9.8l-7.9 6.1C6.5 42.6 14.6 48 24 48z" />
          </svg>
          Continuar com Google (Gmail)
        </button>
        <div style={{ textAlign: 'center', color: 'var(--text-muted)', fontSize: '0.8rem', marginBottom: 12 }}>
          ou use o e-mail
        </div>

        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          {mode === 'signup' && (
            <input
              type="text"
              className="input"
              placeholder="Nome completo"
              autoComplete="name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
            />
          )}
          <input
            type="email"
            className="input"
            placeholder="E-mail"
            autoComplete="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
          />

          <div style={{ position: 'relative' }}>
            <input
              type={showPassword ? 'text' : 'password'}
              className="input"
              style={{ paddingRight: 84 }}
              placeholder={`Palavra-passe (mín. ${MIN_PASSWORD} caracteres)`}
              autoComplete={mode === 'signup' ? 'new-password' : 'current-password'}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
            <button
              type="button"
              onClick={() => setShowPassword((v) => !v)}
              aria-label={showPassword ? 'Ocultar palavra-passe' : 'Mostrar palavra-passe'}
              style={{
                position: 'absolute',
                right: 14,
                top: '50%',
                transform: 'translateY(-50%)',
                background: 'none',
                border: 'none',
                color: 'var(--primary)',
                fontWeight: 600,
                fontSize: '0.85rem',
                cursor: 'pointer',
              }}
            >
              {showPassword ? 'Ocultar' : 'Mostrar'}
            </button>
          </div>
          {mode === 'signup' && password.length > 0 && missing > 0 && (
            <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
              Faltam {missing} {missing === 1 ? 'caractere' : 'caracteres'}.
            </span>
          )}

          <button type="submit" className="btn btn-primary" disabled={loading}>
            {loading ? 'A processar...' : mode === 'signup' ? 'Criar conta' : 'Entrar'}
          </button>
        </form>

        {status && <div className={`feedback ${status.ok ? 'ok' : 'err'}`}>{status.message}</div>}

        <button
          type="button"
          className="btn btn-outline"
          style={{ width: '100%', marginTop: 12 }}
          onClick={() => switchMode(mode === 'signup' ? 'login' : 'signup')}
        >
          {mode === 'signup' ? 'Já tenho conta' : 'Criar uma conta nova'}
        </button>
      </div>
    </div>
  );
}

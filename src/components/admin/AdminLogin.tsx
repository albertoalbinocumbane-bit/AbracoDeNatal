'use client';

import { useState, FormEvent } from 'react';
import { getBrowserSupabase } from '@/lib/supabase/client';
import styles from '@/app/admin/admin.module.css';

export function AdminLogin() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError('');
    const supabase = getBrowserSupabase();
    if (!supabase) {
      setError('Configuração em falta: preencha o .env.local e reinicie o servidor.');
      return;
    }
    setLoading(true);
    const { error: err } = await supabase.auth.signInWithPassword({ email: email.trim().toLowerCase(), password });
    if (err) setError('E-mail ou palavra-passe incorretos.');
    setLoading(false);
  }

  async function handleGoogle() {
    setError('');
    const supabase = getBrowserSupabase();
    if (!supabase) {
      setError('Configuração em falta: preencha o .env.local e reinicie o servidor.');
      return;
    }
    await supabase.auth.signInWithOAuth({
      provider: 'google',
      options: { redirectTo: `${window.location.origin}/admin` },
    });
  }

  return (
    <div className={`${styles.card} ${styles.center}`}>
      <h1 className={styles.cardTitle}>Área de gestão</h1>
      <p className={styles.muted} style={{ marginBottom: 14 }}>
        Entre com a conta da equipa. Se ainda não tem conta, crie-a primeiro no site e peça ao Super Administrador para lhe dar acesso.
      </p>
      <button type="button" className="btn btn-outline" style={{ width: '100%', marginBottom: 12 }} onClick={handleGoogle}>
        Continuar com Google (Gmail)
      </button>
      <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
        <input type="email" className="input" placeholder="E-mail" autoComplete="email"
          value={email} onChange={(e) => setEmail(e.target.value)} required />
        <input type="password" className="input" placeholder="Palavra-passe" autoComplete="current-password"
          value={password} onChange={(e) => setPassword(e.target.value)} required />
        <button type="submit" className="btn btn-primary" disabled={loading}>
          {loading ? 'A entrar...' : 'Entrar'}
        </button>
      </form>
      {error && <div className="feedback err">{error}</div>}
      <p style={{ marginTop: 16, fontSize: '0.85rem' }}>
        <a href="/" style={{ color: 'var(--primary)', fontWeight: 600 }}>← Voltar ao site</a>
      </p>
    </div>
  );
}

'use client';

import { useState, FormEvent } from 'react';
import { subscribeNewsletter } from '@/app/actions/newsletter';

export function NewsletterForm() {
  const [email, setEmail] = useState('');
  const [firstName, setFirstName] = useState('');
  const [status, setStatus] = useState<{ ok: boolean; message: string } | null>(null);
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setLoading(true);
    setStatus(null);

    const res = await subscribeNewsletter(email, firstName);
    setStatus(res);
    if (res.ok) {
      setEmail('');
      setFirstName('');
    }
    setLoading(false);
  }

  return (
    <div>
      <form className="newsletter-form" onSubmit={handleSubmit}>
        <input
          type="email"
          className="input"
          placeholder="E-mail*"
          autoComplete="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          required
        />
        <input
          type="text"
          className="input"
          placeholder="Primeiro nome"
          autoComplete="given-name"
          value={firstName}
          onChange={(e) => setFirstName(e.target.value)}
        />
        <button type="submit" className="btn btn-primary" disabled={loading}>
          {loading ? 'A enviar...' : 'Subscrever'}
        </button>
      </form>
      {status && (
        <div className={`feedback ${status.ok ? 'ok' : 'err'}`}>{status.message}</div>
      )}
    </div>
  );
}

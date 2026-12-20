'use client';

import { TreePine } from 'lucide-react';

import { useEffect, useState, FormEvent } from 'react';
import { submitDonation } from '@/app/actions/donations';
import { listVerifiedOrphanages } from '@/app/actions/orphanages';
import { DONATION_OBJECTIVES, type DonationObjective } from '@/lib/objectives';
import type { DonationFrequency, OrphanageOption } from '@/lib/types';

interface DonationModalProps {
  open: boolean;
  onClose: () => void;
  accessToken: string;
  donorName: string;
  donorEmail: string;
}

const PRESET_AMOUNTS = [250, 500, 1000, 2500, 5000];
const MIN_AMOUNT = 50;
const MAX_AMOUNT = 500000;

export function DonationModal({ open, onClose, accessToken, donorName, donorEmail }: DonationModalProps) {
  const [step, setStep] = useState<1 | 2>(1);
  const [frequency, setFrequency] = useState<DonationFrequency>('once');
  const [preset, setPreset] = useState<number | 'other'>(1000);
  const [customAmount, setCustomAmount] = useState('');
  const [objective, setObjective] = useState<DonationObjective>('apoio_orfanatos');
  const [orphanageId, setOrphanageId] = useState('');
  const [orphanages, setOrphanages] = useState<OrphanageOption[]>([]);
  const [name, setName] = useState(donorName);
  const [loading, setLoading] = useState(false);
  const [status, setStatus] = useState<{ ok: boolean; message: string } | null>(null);

  // Ao abrir: volta ao passo 1, preenche o nome da conta e carrega os orfanatos
  useEffect(() => {
    if (!open) return;
    setStep(1);
    setStatus(null);
    setName(donorName);
    listVerifiedOrphanages().then(setOrphanages);
  }, [open, donorName]);

  if (!open) return null;

  const amount = preset === 'other' ? Math.round(Number(customAmount)) : preset;
  const amountValid = Number.isInteger(amount) && amount >= MIN_AMOUNT && amount <= MAX_AMOUNT;
  const objectiveLabel = DONATION_OBJECTIVES.find((o) => o.value === objective)?.label;
  const freqLabel = frequency === 'monthly' ? 'mensal' : 'única';

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    if (!amountValid) return;
    setLoading(true);
    setStatus(null);

    const res = await submitDonation({
      amount,
      frequency,
      objective,
      orphanageId: orphanageId || undefined,
      donorName: name.trim() || undefined,
      accessToken,
    });
    setStatus(res);
    setLoading(false);
  }

  const done = status?.ok === true;

  return (
    <div
      className="modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-label="Doar para crianças"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="modal">
        <button type="button" className="modal-close" onClick={onClose} aria-label="Fechar">
          ×
        </button>

        {done ? (
          <div style={{ textAlign: 'center', padding: '12px 0' }}>
            <TreePine size={40} color="var(--primary)" aria-hidden="true" />
            <h2 style={{ fontFamily: 'Georgia, serif', margin: '8px 0' }}>Obrigado!</h2>
            <div className="feedback ok">{status?.message}</div>
            <button type="button" className="btn btn-primary" style={{ marginTop: 16 }} onClick={onClose}>
              Fechar
            </button>
          </div>
        ) : step === 1 ? (
          <>
            <h2 style={{ fontFamily: 'Georgia, serif', textAlign: 'center', marginBottom: 4 }}>
              Escolha o valor da doação
            </h2>
            <p style={{ color: 'var(--text-muted)', fontSize: '0.85rem', textAlign: 'center' }}>
              Apenas demonstração para trabalho escolar — nenhum pagamento real é cobrado.
            </p>

            <div className="toggle-group">
              <button
                type="button"
                className={`btn ${frequency === 'once' ? 'btn-primary' : 'btn-outline'}`}
                onClick={() => setFrequency('once')}
              >
                Única
              </button>
              <button
                type="button"
                className={`btn ${frequency === 'monthly' ? 'btn-primary' : 'btn-outline'}`}
                onClick={() => setFrequency('monthly')}
              >
                Mensal
              </button>
            </div>

            <div className="amounts-grid">
              {PRESET_AMOUNTS.map((val) => (
                <button
                  key={val}
                  type="button"
                  className={`amount-btn ${preset === val ? 'active' : ''}`}
                  onClick={() => setPreset(val)}
                >
                  {val.toLocaleString('pt-PT')} MT
                </button>
              ))}
              <button
                type="button"
                className={`amount-btn ${preset === 'other' ? 'active' : ''}`}
                onClick={() => setPreset('other')}
              >
                Outro valor
              </button>
            </div>

            {preset === 'other' && (
              <input
                type="number"
                className="input"
                style={{ width: '100%', marginBottom: 12 }}
                placeholder={`Escreva o valor em MT (mín. ${MIN_AMOUNT})`}
                min={MIN_AMOUNT}
                max={MAX_AMOUNT}
                value={customAmount}
                onChange={(e) => setCustomAmount(e.target.value)}
                autoFocus
              />
            )}

            <label style={{ fontSize: '0.85rem', fontWeight: 600, display: 'block', marginBottom: 6 }}>
              Para que quer ajudar?
            </label>
            <select
              className="input"
              style={{ marginBottom: 16 }}
              value={objective}
              onChange={(e) => setObjective(e.target.value as DonationObjective)}
            >
              {DONATION_OBJECTIVES.map((o) => (
                <option key={o.value} value={o.value}>{o.label}</option>
              ))}
            </select>

            {preset === 'other' && customAmount !== '' && !amountValid && (
              <div className="feedback err">
                Escolha um valor entre {MIN_AMOUNT} MT e {MAX_AMOUNT.toLocaleString('pt-PT')} MT.
              </div>
            )}

            <button
              type="button"
              className="btn btn-primary"
              style={{ width: '100%', marginTop: 8 }}
              disabled={!amountValid}
              onClick={() => setStep(2)}
            >
              {amountValid ? `Continuar — ${amount.toLocaleString('pt-PT')} MT ${freqLabel}` : 'Escolha um valor'}
            </button>
          </>
        ) : (
          <form onSubmit={handleSubmit}>
            <button
              type="button"
              onClick={() => setStep(1)}
              style={{ background: 'none', border: 'none', color: 'var(--primary)', fontWeight: 600, cursor: 'pointer', marginBottom: 8 }}
            >
              ← Voltar
            </button>
            <h2 style={{ fontFamily: 'Georgia, serif', textAlign: 'center', marginBottom: 4 }}>
              Doar {amount.toLocaleString('pt-PT')} MT
            </h2>
            <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem', textAlign: 'center', marginBottom: 16 }}>
              Doação {freqLabel} · {objectiveLabel}
            </p>

            <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              <label style={{ fontSize: '0.85rem', fontWeight: 600 }}>Orfanato (opcional)</label>
              <select className="input" value={orphanageId} onChange={(e) => setOrphanageId(e.target.value)}>
                <option value="">Fundo geral de orfanatos</option>
                {orphanages.map((o) => (
                  <option key={o.id} value={o.id}>
                    {o.name} — {o.location}
                  </option>
                ))}
              </select>

              <label style={{ fontSize: '0.85rem', fontWeight: 600 }}>Nome do doador</label>
              <input
                type="text"
                className="input"
                placeholder="Nome (opcional)"
                value={name}
                onChange={(e) => setName(e.target.value)}
              />
              <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>
                Conta: <strong>{donorEmail}</strong>
              </p>
            </div>

            <button type="submit" className="btn btn-primary" style={{ width: '100%', marginTop: 16 }} disabled={loading}>
              {loading ? 'A processar...' : `Confirmar doação de ${amount.toLocaleString('pt-PT')} MT`}
            </button>
            {status && !status.ok && <div className="feedback err">{status.message}</div>}
          </form>
        )}
      </div>
    </div>
  );
}

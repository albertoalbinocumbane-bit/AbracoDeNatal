'use client';

import { useState, FormEvent } from 'react';
import { registerBeneficiary } from '@/app/actions/beneficiaries';
import { ORGANIZATION_TYPES, type OrganizationType } from '@/lib/objectives';

const PROVINCES = [
  'Maputo Cidade', 'Maputo Província', 'Gaza', 'Inhambane', 'Sofala',
  'Manica', 'Tete', 'Zambézia', 'Nampula', 'Cabo Delgado', 'Niassa',
];

export function BeneficiaryForm() {
  const [organizationType, setOrganizationType] = useState<OrganizationType>('orphanage');
  const [organizationName, setOrganizationName] = useState('');
  const [registrationNumber, setRegistrationNumber] = useState('');
  const [fullName, setFullName] = useState('');
  const [phone, setPhone] = useState('');
  const [province, setProvince] = useState('Maputo Cidade');
  const [district, setDistrict] = useState('');
  const [childrenCount, setChildrenCount] = useState(1);
  const [needs, setNeeds] = useState('');
  const [loading, setLoading] = useState(false);
  const [status, setStatus] = useState<{ ok: boolean; message: string } | null>(null);

  const isInstitution = organizationType !== 'legal_guardian';

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setLoading(true);
    setStatus(null);

    const res = await registerBeneficiary({
      organizationType,
      organizationName,
      registrationNumber,
      fullName,
      phone,
      province,
      district,
      childrenCount,
      needs,
    });
    setStatus(res);
    if (res.ok) {
      setOrganizationName(''); setRegistrationNumber(''); setFullName('');
      setPhone(''); setDistrict(''); setChildrenCount(1); setNeeds('');
    }
    setLoading(false);
  }

  return (
    <div>
      <form
        onSubmit={handleSubmit}
        style={{ display: 'flex', flexDirection: 'column', gap: 10, maxWidth: 520 }}
      >
        <select className="input" value={organizationType}
          onChange={(e) => setOrganizationType(e.target.value as OrganizationType)}>
          {ORGANIZATION_TYPES.map((t) => (
            <option key={t.value} value={t.value}>{t.label}</option>
          ))}
        </select>

        {isInstitution && (
          <>
            <input className="input" placeholder="Nome da instituição" value={organizationName}
              onChange={(e) => setOrganizationName(e.target.value)} required />
            <input className="input" placeholder="Nº de registo / alvará (se existir)"
              value={registrationNumber} onChange={(e) => setRegistrationNumber(e.target.value)} />
          </>
        )}

        <input className="input" placeholder="Nome da pessoa responsável" value={fullName}
          onChange={(e) => setFullName(e.target.value)} required />
        <input className="input" placeholder="Telefone / M-Pesa / e-Mola (ex.: 84 123 4567)" value={phone}
          onChange={(e) => setPhone(e.target.value)} required />
        <select className="input" value={province} onChange={(e) => setProvince(e.target.value)}>
          {PROVINCES.map((p) => <option key={p} value={p}>{p}</option>)}
        </select>
        <input className="input" placeholder="Distrito / bairro" value={district}
          onChange={(e) => setDistrict(e.target.value)} required />
        <input className="input" type="number" min={1} placeholder="Número de crianças a cargo"
          value={childrenCount} onChange={(e) => setChildrenCount(Number(e.target.value))} required />
        <textarea className="input" rows={3} placeholder="Principais necessidades das crianças (opcional)"
          value={needs} onChange={(e) => setNeeds(e.target.value)} />
        <button type="submit" className="btn btn-primary" disabled={loading}>
          {loading ? 'A enviar...' : 'Cadastrar para receber apoio'}
        </button>
      </form>
      {status && <div className={`feedback ${status.ok ? 'ok' : 'err'}`}>{status.message}</div>}
    </div>
  );
}

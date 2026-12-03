'use client';

import { useState, useTransition } from 'react';
import { Button, Checkbox, Input, NativeSelect, useToast } from '@/components/ui';
import { saveCustomer, type CustomerInput } from '@/app/(app)/clientes/actions';
import { UFS, isValidDocument, onlyDigits } from '@/lib/doc';
import { ORIGIN_LABELS } from '@/lib/labels';

export interface SavedCustomer {
  id: string;
  name: string;
  trade_name: string | null;
  whatsapp: string | null;
  city: string | null;
  state: string | null;
  document: string | null;
  seller_id: string | null;
  origin: string;
}

export function CustomerQuickForm({
  onSaved,
  sellers,
}: {
  onSaved: (c: SavedCustomer) => void;
  sellers?: { id: string; full_name: string }[];
}) {
  const toast = useToast();
  const [pending, start] = useTransition();
  const [f, setF] = useState<CustomerInput>({
    name: '',
    trade_name: '',
    document: '',
    whatsapp: '',
    email: '',
    city: '',
    state: '',
    origin: 'organico',
    marketing_consent: true,
    seller_id: null,
  });
  const set = (k: keyof CustomerInput, v: unknown) => setF((x) => ({ ...x, [k]: v }));
  const docErr =
    f.document && onlyDigits(f.document).length >= 11 && !isValidDocument(f.document)
      ? 'CPF/CNPJ inválido'
      : undefined;
  return (
    <form
      className="grid gap-3 sm:grid-cols-2"
      onSubmit={(e) => {
        e.preventDefault();
        start(async () => {
          const r = await saveCustomer(f);
          if (!r.ok) return void toast.error('Não foi possível salvar', r.error);
          toast.success('Cliente cadastrada');
          onSaved({
            id: r.data!.id,
            name: f.name,
            trade_name: f.trade_name || null,
            whatsapp: f.whatsapp,
            city: f.city || null,
            state: f.state || null,
            document: f.document || null,
            seller_id: f.seller_id ?? null,
            origin: f.origin ?? 'organico',
          });
        });
      }}
    >
      <Input
        label="Nome / razão social"
        value={f.name}
        onChange={(e) => set('name', e.target.value)}
        required
      />
      <Input
        label="Nome da loja"
        value={f.trade_name ?? ''}
        onChange={(e) => set('trade_name', e.target.value)}
      />
      <Input
        label="WhatsApp"
        value={f.whatsapp}
        onChange={(e) => set('whatsapp', e.target.value)}
        placeholder="(62) 99999-9999"
        inputMode="tel"
        required
      />
      <Input
        label="CPF / CNPJ"
        value={f.document ?? ''}
        onChange={(e) => set('document', e.target.value)}
        error={docErr}
        inputMode="numeric"
      />
      <Input label="Cidade" value={f.city ?? ''} onChange={(e) => set('city', e.target.value)} />
      <NativeSelect
        label="UF"
        value={f.state ?? ''}
        onChange={(e) => set('state', e.target.value)}
        placeholder="UF"
        options={UFS.map((u) => ({ value: u, label: u }))}
      />
      <NativeSelect
        label="Como chegou"
        value={f.origin ?? 'organico'}
        onChange={(e) => set('origin', e.target.value)}
        options={[
          'click_to_whatsapp',
          'meta_ads',
          'instagram',
          'indicacao',
          'loja_fisica',
          'organico',
          'outro',
        ].map((o) => ({ value: o, label: ORIGIN_LABELS[o]! }))}
      />
      <Input
        label="Código do anúncio (opcional)"
        value={f.attribution_code ?? ''}
        onChange={(e) => set('attribution_code', e.target.value)}
        placeholder="Ex.: AB12CD"
        hint="Vem na mensagem de quem clicou no link rastreado"
      />
      {sellers && sellers.length > 0 && (
        <NativeSelect
          label="Vendedora responsável"
          value={f.seller_id ?? ''}
          onChange={(e) => set('seller_id', e.target.value || null)}
          placeholder="Sem vendedora"
          options={sellers.map((s) => ({ value: s.id, label: s.full_name }))}
        />
      )}
      <div className="sm:col-span-2">
        <Checkbox
          checked={!!f.marketing_consent}
          onChange={(v) => set('marketing_consent', v)}
          label="Cliente autorizou receber novidades e uso dos dados para anúncios (LGPD)"
        />
      </div>
      <div className="flex justify-end sm:col-span-2">
        <Button type="submit" loading={pending}>
          Cadastrar cliente
        </Button>
      </div>
    </form>
  );
}

'use client';

import { Copy, Link2, RotateCw } from 'lucide-react';
import { useState, useTransition } from 'react';
import { Button, Card, Input, NativeSelect, useToast } from '@/components/ui';
import { parseBRL } from '@/lib/money';
import { retryEvent, saveSpend } from './actions';

export function SpendEditor({ campaign, month, cents }: { campaign: string; month: string; cents: number }) {
  const [v, setV] = useState(cents ? (cents / 100).toFixed(2).replace('.', ',') : '');
  const [, start] = useTransition();
  const toast = useToast();
  return (
    <input
      aria-label={`Investimento ${campaign}`}
      value={v}
      placeholder="0,00"
      inputMode="decimal"
      onChange={(e) => setV(e.target.value)}
      onBlur={() =>
        start(async () => {
          const n = parseBRL(v) ?? 0;
          if (n === cents) return;
          const r = await saveSpend(campaign, month, n);
          if (!r.ok) toast.error('Não foi possível salvar', r.error);
          else toast.success('Investimento salvo');
        })
      }
      className="w-28 rounded-xs border border-line-strong bg-card px-2 py-1 text-right font-mono text-sm outline-none focus:border-line-focus"
    />
  );
}

export function RetryButton({ id }: { id: string }) {
  const [pending, start] = useTransition();
  const toast = useToast();
  return (
    <Button
      size="sm"
      variant="ghost"
      iconLeft={RotateCw}
      loading={pending}
      onClick={() =>
        start(async () => {
          const r = await retryEvent(id);
          if (!r.ok) toast.error(r.error);
          else toast.success('Reenfileirado');
        })
      }
    >
      Reenviar
    </Button>
  );
}

export function TrackedLink({
  siteUrl,
  sellers,
}: {
  siteUrl: string;
  sellers: { id: string; full_name: string }[];
}) {
  const toast = useToast();
  const [f, setF] = useState({ v: '', utm_campaign: '', utm_content: '', msg: '' });
  const p = new URLSearchParams({ utm_source: 'facebook', utm_medium: 'paid' });
  if (f.v) p.set('v', f.v);
  if (f.utm_campaign) p.set('utm_campaign', f.utm_campaign);
  if (f.utm_content) p.set('utm_content', f.utm_content);
  if (f.msg) p.set('msg', f.msg);
  const url = `${siteUrl.replace(/\/$/, '')}/w?${p}`;
  return (
    <Card
      title="Link rastreado para anúncios"
      subtitle="Use no botão do anúncio, na bio ou na landing. O Meta acrescenta o fbclid sozinho. Para Click-to-WhatsApp, o ctwa_clid chega pelo webhook."
    >
      <div className="grid gap-3 md:grid-cols-4">
        <NativeSelect
          label="Vendedora que atende"
          value={f.v}
          onChange={(e) => setF({ ...f, v: e.target.value })}
          placeholder="WhatsApp da loja"
          options={sellers.map((s) => ({ value: s.id, label: s.full_name }))}
        />
        <Input
          label="Campanha (utm_campaign)"
          value={f.utm_campaign}
          onChange={(e) => setF({ ...f, utm_campaign: e.target.value })}
        />
        <Input
          label="Anúncio (utm_content)"
          value={f.utm_content}
          onChange={(e) => setF({ ...f, utm_content: e.target.value })}
        />
        <Input
          label="Mensagem inicial"
          value={f.msg}
          onChange={(e) => setF({ ...f, msg: e.target.value })}
          placeholder="Olá! Vim pelo anúncio…"
        />
      </div>
      <div className="mt-3 flex items-center gap-2 rounded-md bg-sunken p-2.5">
        <Link2 size={16} className="flex-none text-fg-muted" />
        <span className="min-w-0 flex-1 truncate font-mono text-xs">{url}</span>
        <Button
          size="sm"
          variant="secondary"
          iconLeft={Copy}
          onClick={async () => {
            await navigator.clipboard.writeText(url);
            toast.success('Link copiado');
          }}
        >
          Copiar
        </Button>
      </div>
    </Card>
  );
}

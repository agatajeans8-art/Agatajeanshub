import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { createClient } from '@supabase/supabase-js';
import { Badge } from '@/components/ui';
import { env, isSupabaseConfigured } from '@/lib/env';
import { formatBRL } from '@/lib/money';
import { formatDateBR } from '@/lib/dates';
import { STATUS_LABELS, STATUS_TONE, type OrderStatus } from '@/lib/orders';
import { SHIPPING_LABELS } from '@/lib/labels';
import { formatPhoneBR, waLink } from '@/lib/whatsapp';
import { compareSizes } from '@/lib/sku';
import { CopyPix } from './copy-pix';

export const metadata: Metadata = { title: 'Seu pedido', robots: { index: false, follow: false } };
export const dynamic = 'force-dynamic';

interface PublicOrder {
  code: string;
  status: OrderStatus;
  created_at: string;
  customer: string | null;
  seller: string | null;
  seller_phone: string | null;
  subtotal_cents: number;
  discount_cents: number;
  shipping_cents: number;
  total_cents: number;
  items_count: number;
  shipping_type: string | null;
  tracking_code: string | null;
  store: { name: string; phone: string | null };
  pix_key: string | null;
  payment_instructions: string | null;
  items: {
    ref: string;
    name: string;
    color: string;
    size: string;
    qty: number;
    unit_price_cents: number;
    total_cents: number;
    image: string | null;
  }[];
}

export default async function PublicOrderPage({ params }: { params: Promise<{ token: string }> }) {
  const { token } = await params;
  if (!isSupabaseConfigured() || !/^[a-f0-9]{24,}$/.test(token)) notFound();
  const supabase = createClient(env.supabaseUrl, env.supabaseAnonKey, { auth: { persistSession: false } });
  const { data } = await supabase.rpc('get_public_order', { p_token: token });
  const o = data as unknown as PublicOrder | null;
  if (!o) notFound();
  const groups = new Map<string, PublicOrder['items']>();
  for (const i of [...o.items].sort((a, b) => compareSizes(a.size, b.size))) {
    const k = `${i.ref}|${i.color}`;
    groups.set(k, [...(groups.get(k) ?? []), i]);
  }
  const contact = o.seller_phone ?? o.store.phone;
  return (
    <main className="mx-auto flex min-h-dvh max-w-xl flex-col gap-4 p-4">
      <header className="hero-surface flex items-center justify-between rounded-xl p-5">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/brand/agata-logo-white.svg" alt="Agata Jeans Wear" className="h-14" />
        <div className="text-right">
          <div className="type-caption text-fg-inverse-muted">Pedido</div>
          <div className="font-mono text-2xl font-semibold">{o.code}</div>
          <div className="type-caption text-fg-inverse-muted">{formatDateBR(o.created_at)}</div>
        </div>
      </header>
      <section className="flex items-center justify-between rounded-card border border-line-subtle bg-card p-4">
        <div>
          <div className="type-caption text-fg-muted">Olá, {o.customer?.split(' ')[0]}</div>
          <div className="font-ui font-semibold">{o.items_count} peças</div>
        </div>
        <Badge tone={STATUS_TONE[o.status]}>{STATUS_LABELS[o.status]}</Badge>
      </section>
      <section className="flex flex-col gap-3 rounded-card border border-line-subtle bg-card p-4">
        {[...groups.values()].map((list) => {
          const f = list[0]!;
          return (
            <div
              key={`${f.ref}${f.color}`}
              className="flex gap-3 border-b border-line-subtle pb-3 last:border-0 last:pb-0"
            >
              <div className="size-16 flex-none overflow-hidden rounded-md bg-neutral-100">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                {f.image && <img src={f.image} alt={f.name} className="size-full object-cover" />}
              </div>
              <div className="min-w-0 flex-1">
                <div className="font-ui text-sm font-semibold">
                  {f.name} — {f.color}
                </div>
                <div className="font-mono text-xs text-fg-muted">{f.ref}</div>
                <div className="mt-1 flex flex-wrap gap-1">
                  {list.map((i) => (
                    <span key={i.size} className="rounded-xs bg-neutral-100 px-1.5 py-0.5 font-mono text-2xs">
                      {i.size} × {i.qty}
                    </span>
                  ))}
                </div>
              </div>
              <div className="text-right font-mono text-sm font-semibold">
                {formatBRL(list.reduce((s, i) => s + i.total_cents, 0))}
              </div>
            </div>
          );
        })}
      </section>
      <section className="flex flex-col gap-1.5 rounded-card border border-line-subtle bg-card p-4 text-sm">
        <div className="flex justify-between">
          <span className="text-fg-muted">Subtotal</span>
          <span>{formatBRL(o.subtotal_cents)}</span>
        </div>
        {o.discount_cents > 0 && (
          <div className="flex justify-between">
            <span className="text-fg-muted">Desconto</span>
            <span className="text-positive">−{formatBRL(o.discount_cents)}</span>
          </div>
        )}
        <div className="flex justify-between">
          <span className="text-fg-muted">
            Frete {o.shipping_type ? `(${SHIPPING_LABELS[o.shipping_type]})` : ''}
          </span>
          <span>{formatBRL(o.shipping_cents)}</span>
        </div>
        <div className="mt-1 flex items-baseline justify-between border-t border-line-subtle pt-2">
          <span className="font-semibold">Total</span>
          <span className="font-display text-3xl font-medium tracking-tight">{formatBRL(o.total_cents)}</span>
        </div>
        {o.tracking_code && (
          <div className="mt-2 rounded-sm bg-sunken p-2 text-center">
            Rastreio: <b className="font-mono">{o.tracking_code}</b>
          </div>
        )}
      </section>
      {['rascunho', 'aguardando_pagamento'].includes(o.status) && (o.pix_key || o.payment_instructions) && (
        <section className="flex flex-col gap-2 rounded-card border border-line-subtle bg-card p-4">
          <h2 className="type-card-title">Pagamento</h2>
          {o.pix_key && <CopyPix pix={o.pix_key} />}
          {o.payment_instructions && (
            <p className="whitespace-pre-line type-caption text-fg-muted">{o.payment_instructions}</p>
          )}
        </section>
      )}
      {contact && (
        <a
          href={waLink(contact, `Olá! Sobre o pedido ${o.code}…`)}
          className="flex h-12 items-center justify-center rounded-pill bg-green-400 font-ui font-semibold text-fg no-underline hover:no-underline"
        >
          Falar com {o.seller?.split(' ')[0] ?? 'a loja'} no WhatsApp
        </a>
      )}
      <footer className="pb-6 text-center type-caption text-fg-muted">
        {o.store.name} {o.store.phone ? `· ${formatPhoneBR(o.store.phone)}` : ''}
      </footer>
    </main>
  );
}

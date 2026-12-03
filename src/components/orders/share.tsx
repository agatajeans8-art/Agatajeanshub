'use client';

import { Copy, MessageCircle } from 'lucide-react';
import { Button, useToast } from '@/components/ui';
import { SHIPPING_LABELS } from '@/lib/labels';
import { orderSummaryText, waLink } from '@/lib/whatsapp';

export interface ShareData {
  code: string;
  public_token: string;
  subtotal_cents: number;
  discount_cents: number;
  shipping_cents: number;
  total_cents: number;
  shipping_type: string | null;
  customers: { name: string; trade_name: string | null; whatsapp: string | null } | null;
  profiles: { full_name: string } | null;
  order_items: { ref: string; name: string; color: string; size: string; qty: number; total_cents: number }[];
}

export function buildShare(o: ShareData, siteUrl: string, paymentHint?: string) {
  const url = `${siteUrl.replace(/\/$/, '')}/p/${o.public_token}`;
  const text = orderSummaryText({
    code: o.code,
    customerName: o.customers?.trade_name || o.customers?.name || 'Cliente',
    sellerName: o.profiles?.full_name,
    items: o.order_items,
    subtotal_cents: o.subtotal_cents,
    discount_cents: o.discount_cents,
    shipping_cents: o.shipping_cents,
    total_cents: o.total_cents,
    shippingLabel: o.shipping_type ? SHIPPING_LABELS[o.shipping_type] : undefined,
    publicUrl: url,
    paymentHint,
  });
  return { url, text, wa: waLink(o.customers?.whatsapp, text) };
}

export function ShareButtons({
  data,
  siteUrl,
  paymentHint,
  size = 'md',
}: {
  data: ShareData;
  siteUrl: string;
  paymentHint?: string;
  size?: 'sm' | 'md' | 'lg';
}) {
  const toast = useToast();
  const s = buildShare(data, siteUrl, paymentHint);
  return (
    <div className="flex flex-wrap gap-2">
      <Button
        size={size}
        variant="success"
        iconLeft={MessageCircle}
        onClick={() => window.open(s.wa, '_blank', 'noopener')}
      >
        Enviar no WhatsApp
      </Button>
      <Button
        size={size}
        variant="secondary"
        iconLeft={Copy}
        onClick={async () => {
          await navigator.clipboard.writeText(s.url);
          toast.success('Link copiado', s.url);
        }}
      >
        Copiar link
      </Button>
    </div>
  );
}

'use client';

import { MessageCircle } from 'lucide-react';
import { Button } from '@/components/ui';
import { markContacted } from '@/app/(app)/clientes/actions';
import { waLink } from '@/lib/whatsapp';

/** Abre o WhatsApp com a mensagem sugerida e registra o contato (para "Não pode perder sem contato"). */
export function WhatsAppAction({
  customerId,
  phone,
  message,
  size = 'sm',
  label = 'Chamar no WhatsApp',
}: {
  customerId: string;
  phone: string | null;
  message: string;
  size?: 'sm' | 'md';
  label?: string;
}) {
  return (
    <Button
      size={size}
      variant="success"
      iconLeft={MessageCircle}
      disabled={!phone}
      onClick={() => {
        window.open(waLink(phone, message), '_blank', 'noopener');
        void markContacted(customerId);
      }}
    >
      {label}
    </Button>
  );
}

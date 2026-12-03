'use client';

import { ClipboardPlus } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { useState, useTransition } from 'react';
import { Button, Card, Input, useToast } from '@/components/ui';
import { formatDateBR, today } from '@/lib/dates';
import { openInventory } from '../actions';

export function NewInventory() {
  const [name, setName] = useState(`Inventário ${formatDateBR(today())}`);
  const [pending, start] = useTransition();
  const router = useRouter();
  const toast = useToast();
  return (
    <Card title="Novo inventário" subtitle="Congela o saldo esperado de todas as variações ativas.">
      <div className="flex flex-col gap-3">
        <Input label="Nome" value={name} onChange={(e) => setName(e.target.value)} />
        <Button
          iconLeft={ClipboardPlus}
          loading={pending}
          onClick={() =>
            start(async () => {
              const r = await openInventory(name);
              if (!r.ok) return void toast.error('Não foi possível abrir', r.error);
              router.push(`/estoque/inventario/${r.data}`);
            })
          }
        >
          Abrir contagem
        </Button>
      </div>
    </Card>
  );
}

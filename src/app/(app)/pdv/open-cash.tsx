'use client';

import { LockOpen } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { useState, useTransition } from 'react';
import { Button, Card, Input, useToast } from '@/components/ui';
import { parseBRL } from '@/lib/money';
import { openCash } from './actions';

export function OpenCash() {
  const [value, setValue] = useState('200,00');
  const [pending, start] = useTransition();
  const router = useRouter();
  const toast = useToast();
  return (
    <div className="mx-auto mt-10 max-w-md">
      <Card title="Abrir caixa" subtitle="Informe o valor em dinheiro no início do turno (fundo de troco).">
        <form
          className="flex flex-col gap-4"
          onSubmit={(e) => {
            e.preventDefault();
            start(async () => {
              const r = await openCash(parseBRL(value) ?? 0);
              if (!r.ok) return void toast.error('Não foi possível abrir', r.error);
              toast.success('Caixa aberto. Boas vendas!');
              router.refresh();
            });
          }}
        >
          <Input
            label="Fundo de troco"
            prefix="R$"
            value={value}
            onChange={(e) => setValue(e.target.value)}
            inputMode="decimal"
            size="lg"
            autoFocus
          />
          <Button type="submit" size="lg" iconLeft={LockOpen} loading={pending}>
            Abrir caixa
          </Button>
        </form>
      </Card>
    </div>
  );
}

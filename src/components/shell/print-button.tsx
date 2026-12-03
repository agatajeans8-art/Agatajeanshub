'use client';
import { Printer } from 'lucide-react';
import { Button } from '@/components/ui';

export function PrintButton({ label = 'Imprimir' }: { label?: string }) {
  return (
    <Button iconLeft={Printer} onClick={() => window.print()}>
      {label}
    </Button>
  );
}

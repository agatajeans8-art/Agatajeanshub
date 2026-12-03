'use client';
import { Printer } from 'lucide-react';
import { useEffect } from 'react';
import { Button } from '@/components/ui';

export function AutoPrint({ button }: { button?: boolean }) {
  useEffect(() => {
    if (!button) setTimeout(() => window.print(), 400);
  }, [button]);
  return button ? (
    <Button size="sm" iconLeft={Printer} onClick={() => window.print()}>
      Imprimir
    </Button>
  ) : null;
}

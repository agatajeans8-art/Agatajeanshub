'use client';
import { Copy } from 'lucide-react';
import { useState } from 'react';
import { Button } from '@/components/ui';

export function CopyPix({ pix }: { pix: string }) {
  const [ok, setOk] = useState(false);
  return (
    <div className="flex items-center gap-2 rounded-md bg-sunken p-2">
      <span className="min-w-0 flex-1 truncate font-mono text-sm">{pix}</span>
      <Button
        size="sm"
        variant="secondary"
        iconLeft={Copy}
        onClick={async () => {
          await navigator.clipboard.writeText(pix);
          setOk(true);
          setTimeout(() => setOk(false), 2000);
        }}
      >
        {ok ? 'Copiado' : 'Copiar Pix'}
      </Button>
    </div>
  );
}

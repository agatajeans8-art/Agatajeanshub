'use client';
import { useState, useTransition } from 'react';
import { Switch, useToast } from '@/components/ui';
import { setConsent } from '../actions';

export function ConsentToggle({ customerId, granted }: { customerId: string; granted: boolean }) {
  const [on, setOn] = useState(granted);
  const [, start] = useTransition();
  const toast = useToast();
  return (
    <div className="flex flex-col gap-1">
      <Switch
        checked={on}
        onChange={(v) => {
          setOn(v);
          start(async () => {
            const r = await setConsent(customerId, v);
            if (!r.ok) {
              setOn(!v);
              toast.error('Não foi possível registrar', r.error);
            } else toast.success(v ? 'Consentimento registrado' : 'Consentimento revogado');
          });
        }}
        label="Consentimento LGPD (marketing e Meta)"
      />
      <span className="type-caption text-fg-muted">
        Sem consentimento, os eventos não são enviados ao Meta.
      </span>
    </div>
  );
}

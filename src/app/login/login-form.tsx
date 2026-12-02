'use client';

import { KeyRound, Mail } from 'lucide-react';
import { useActionState, useState } from 'react';
import { Button, Input, SegmentedControl } from '@/components/ui';
import { signIn, type LoginState } from './actions';

export function LoginForm({ next }: { next?: string }) {
  const [mode, setMode] = useState<'senha' | 'link'>('senha');
  const [state, action, pending] = useActionState<LoginState, FormData>(signIn, {});
  return (
    <form action={action} className="mt-6 flex flex-col gap-4">
      <SegmentedControl
        fullWidth
        value={mode}
        onChange={setMode}
        options={[
          { value: 'senha', label: 'Com senha', icon: KeyRound },
          { value: 'link', label: 'Link por e-mail', icon: Mail },
        ]}
      />
      <input type="hidden" name="mode" value={mode} />
      <input type="hidden" name="next" value={next ?? ''} />
      <Input
        name="email"
        type="email"
        label="E-mail"
        autoComplete="email"
        required
        placeholder="voce@agatajeans.com.br"
      />
      {mode === 'senha' && (
        <Input name="password" type="password" label="Senha" autoComplete="current-password" required />
      )}
      {state.error && <p className="type-caption text-negative">{state.error}</p>}
      {state.sent && (
        <p className="type-caption text-positive">Enviamos um link de acesso para o seu e-mail.</p>
      )}
      <Button type="submit" size="lg" fullWidth loading={pending}>
        {mode === 'senha' ? 'Entrar' : 'Enviar link de acesso'}
      </Button>
    </form>
  );
}

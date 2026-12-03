'use client';
import { useState, useTransition } from 'react';
import { Button, Input, useToast } from '@/components/ui';
import { changePassword, updateMyProfile } from './actions';

export function ProfileForm({ name, phone, email }: { name: string; phone: string; email: string }) {
  const [f, setF] = useState({ name, phone, password: '' });
  const [pending, start] = useTransition();
  const toast = useToast();
  return (
    <div className="flex flex-col gap-3">
      <Input label="E-mail" value={email} readOnly />
      <Input label="Nome" value={f.name} onChange={(e) => setF({ ...f, name: e.target.value })} />
      <Input
        label="WhatsApp"
        value={f.phone}
        onChange={(e) => setF({ ...f, phone: e.target.value })}
        hint="Usado no link rastreado e no contato do pedido"
      />
      <Button
        loading={pending}
        onClick={() =>
          start(async () => {
            const r = await updateMyProfile(f.name, f.phone);
            if (r.ok) toast.success('Perfil salvo');
            else toast.error(r.error);
          })
        }
      >
        Salvar
      </Button>
      <div className="mt-4 border-t border-line-subtle pt-4">
        <Input
          label="Nova senha"
          type="password"
          value={f.password}
          onChange={(e) => setF({ ...f, password: e.target.value })}
          autoComplete="new-password"
        />
        <Button
          className="mt-3"
          variant="secondary"
          loading={pending}
          onClick={() =>
            start(async () => {
              const r = await changePassword(f.password);
              if (r.ok) {
                toast.success('Senha alterada');
                setF({ ...f, password: '' });
              } else toast.error(r.error);
            })
          }
        >
          Alterar senha
        </Button>
      </div>
    </div>
  );
}

import Image from 'next/image';
import Link from 'next/link';
import { redirect } from 'next/navigation';
import { getProfile } from '@/lib/auth';
import { homeFor, type Role } from '@/lib/roles';
import { isSupabaseConfigured } from '@/lib/env';
import { LoginForm } from './login-form';

export const metadata = { title: 'Entrar' };

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ next?: string; erro?: string }>;
}) {
  const sp = await searchParams;
  const profile = await getProfile();
  if (profile) redirect(homeFor(profile.role as Role));
  return (
    <main className="grid min-h-dvh lg:grid-cols-2">
      <section className="hero-surface relative hidden flex-col justify-between p-10 lg:flex">
        <Image src="/brand/agata-logo-white.svg" alt="Agata Jeans Wear" width={180} height={167} priority />
        <div>
          <h1 className="font-display text-5xl leading-tight font-light">
            Gestão completa do atacado, <span className="font-semibold">na palma da mão.</span>
          </h1>
          <p className="mt-4 max-w-md text-fg-inverse-muted">
            Vendas, pedidos do WhatsApp, PDV, estoque, clientes e metas em um só lugar.
          </p>
        </div>
        <span className="type-caption text-fg-inverse-muted">AgataHub Jeans</span>
      </section>
      <section className="flex flex-col items-center justify-center gap-8 p-6">
        <Image
          src="/brand/agata-logo-navy.svg"
          alt="Agata Jeans Wear"
          width={120}
          height={111}
          priority
          className="lg:hidden"
        />
        <div className="w-full max-w-sm">
          <h2 className="type-h2">Entrar</h2>
          <p className="mt-1 type-caption text-fg-muted">Use o e-mail cadastrado pela administração.</p>
          {!isSupabaseConfigured() && (
            <div className="mt-4 rounded-md bg-[var(--status-warning-bg)] p-3 type-caption text-[var(--status-warning-fg)]">
              Banco ainda não conectado. Você pode revisar o design em{' '}
              <Link href="/design" className="font-semibold underline">
                /design
              </Link>
              .
            </div>
          )}
          {sp.erro && (
            <div className="mt-4 rounded-md bg-[var(--status-danger-bg)] p-3 type-caption text-negative">
              Link inválido ou expirado. Peça um novo.
            </div>
          )}
          <LoginForm next={sp.next} />
        </div>
      </section>
    </main>
  );
}

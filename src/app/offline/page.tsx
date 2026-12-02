import Image from 'next/image';

export const metadata = { title: 'Sem conexão' };

export default function Offline() {
  return (
    <main className="flex min-h-dvh flex-col items-center justify-center gap-4 p-6 text-center">
      <Image src="/brand/agata-logo-navy.svg" alt="Agata Jeans Wear" width={120} height={111} />
      <h1 className="type-h2">Sem conexão</h1>
      <p className="max-w-sm type-caption text-fg-muted">
        Verifique a internet do aparelho. Assim que a conexão voltar, recarregue a página.
      </p>
    </main>
  );
}

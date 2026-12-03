'use client';
import { useRouter } from 'next/navigation';
import { SearchInput } from '@/components/ui';

export function SearchBox({ q }: { q: string }) {
  const router = useRouter();
  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        const v = new FormData(e.currentTarget).get('q');
        router.push(`/busca?q=${encodeURIComponent(String(v ?? ''))}`);
      }}
    >
      <SearchInput name="q" defaultValue={q} autoFocus placeholder="Número do pedido, REF, nome, WhatsApp…" />
    </form>
  );
}

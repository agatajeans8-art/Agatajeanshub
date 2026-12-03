'use client';

import { ImagePlus, Star, Trash2 } from 'lucide-react';
import { useRef, useTransition } from 'react';
import { Button, IconButton, useToast } from '@/components/ui';
import { createClient } from '@/lib/supabase/client';
import { cn } from '@/lib/cn';
import { addProductImage, removeProductImage, setCoverImage } from '../actions';

export function ProductImages({
  productId,
  storeId,
  images,
  canEdit,
}: {
  productId: string;
  storeId: string;
  images: { id: string; url: string; is_cover: boolean }[];
  canEdit: boolean;
}) {
  const input = useRef<HTMLInputElement>(null);
  const [pending, start] = useTransition();
  const toast = useToast();
  const upload = (files: FileList | null) => {
    if (!files?.length) return;
    start(async () => {
      const supabase = createClient();
      for (const file of Array.from(files)) {
        const ext = file.name.split('.').pop()?.toLowerCase() || 'jpg';
        const path = `${storeId}/${productId}/${crypto.randomUUID()}.${ext}`;
        const { error } = await supabase.storage
          .from('product-images')
          .upload(path, file, { contentType: file.type, upsert: false });
        if (error) {
          toast.error('Falha no envio da foto', error.message);
          continue;
        }
        const { data } = supabase.storage.from('product-images').getPublicUrl(path);
        const r = await addProductImage(productId, path, data.publicUrl);
        if (!r.ok) toast.error('Falha ao salvar a foto', r.error);
      }
      toast.success('Fotos enviadas');
    });
  };
  return (
    <div className="flex flex-col gap-3">
      <div className="grid grid-cols-3 gap-2">
        {images.map((img) => (
          <div
            key={img.id}
            className={cn(
              'group relative aspect-[3/4] overflow-hidden rounded-md bg-neutral-100',
              img.is_cover && 'ring-2 ring-navy-800',
            )}
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={img.url} alt="Foto do produto" className="size-full object-cover" />
            {canEdit && (
              <div className="absolute inset-x-1 bottom-1 flex justify-between opacity-0 transition-opacity group-hover:opacity-100">
                <IconButton
                  icon={Star}
                  size="sm"
                  label="Usar como capa"
                  onClick={() => start(async () => void (await setCoverImage(productId, img.id)))}
                />
                <IconButton
                  icon={Trash2}
                  size="sm"
                  label="Remover foto"
                  onClick={() => start(async () => void (await removeProductImage(productId, img.id)))}
                />
              </div>
            )}
          </div>
        ))}
      </div>
      {images.length === 0 && (
        <p className="type-caption text-fg-muted">Nenhuma foto ainda. A primeira vira a capa.</p>
      )}
      {canEdit && (
        <>
          <input
            ref={input}
            type="file"
            accept="image/*"
            multiple
            hidden
            onChange={(e) => upload(e.target.files)}
          />
          <Button
            variant="secondary"
            iconLeft={ImagePlus}
            loading={pending}
            onClick={() => input.current?.click()}
          >
            Enviar fotos
          </Button>
        </>
      )}
    </div>
  );
}

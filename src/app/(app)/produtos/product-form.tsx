'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { Plus, Save, Trash2 } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { useState, useTransition } from 'react';
import { useFieldArray, useForm } from 'react-hook-form';
import { z } from 'zod';
import { Button, Card, Input, NativeSelect, Switch, Tag, Textarea, useToast } from '@/components/ui';
import { formatBRL, parseBRL } from '@/lib/money';
import { buildSku } from '@/lib/sku';
import { saveProduct } from './actions';

const FITS = [
  'Skinny',
  'Mom',
  'Wide leg',
  'Flare',
  'Reta',
  'Cargo',
  'Boyfriend',
  'Pantalona',
  'Short',
  'Saia',
  'Jaqueta',
  'Macacão',
];

const schema = z.object({
  ref: z.string().trim().min(1, 'Informe a REF'),
  name: z.string().trim().min(2, 'Informe o nome comercial'),
  category_id: z.string(),
  collection_id: z.string(),
  supplier_id: z.string(),
  grid_id: z.string().min(1, 'Escolha a grade'),
  fit: z.string(),
  fabric: z.string(),
  description: z.string(),
  ncm: z.string().regex(/^(\d{8})?$/, 'NCM tem 8 dígitos'),
  price: z.string().refine((v) => parseBRL(v) !== null, 'Preço inválido'),
  grid_discount: z.string(),
  cost: z.string(),
  min_stock: z.string(),
  active: z.boolean(),
  tiers: z.array(z.object({ min_qty: z.string(), price: z.string() })),
});
type FormValues = z.infer<typeof schema>;

export interface ProductFormProps {
  product?: {
    id: string;
    ref: string;
    name: string;
    category_id: string | null;
    collection_id: string | null;
    supplier_id: string | null;
    grid_id: string | null;
    fit: string | null;
    fabric: string | null;
    description: string | null;
    ncm: string | null;
    wholesale_price_cents: number;
    closed_grid_discount_bps: number;
    min_stock: number;
    active: boolean;
  };
  colors?: string[];
  cost?: number | null;
  tiers?: { min_qty: number; price_cents: number }[];
  canSeeCost: boolean;
  categories: { id: string; name: string }[];
  collections: { id: string; name: string }[];
  suppliers: { id: string; name: string }[];
  grids: { id: string; name: string; sizes: string[]; is_default: boolean }[];
  defaultDiscountBps: number;
}

const centsToInput = (c: number | null | undefined) => (c ? (c / 100).toFixed(2).replace('.', ',') : '');

export function ProductForm(p: ProductFormProps) {
  const router = useRouter();
  const toast = useToast();
  const [pending, start] = useTransition();
  const [colors, setColors] = useState<string[]>(p.colors ?? []);
  const [colorInput, setColorInput] = useState('');
  const defaultGrid = p.grids.find((g) => g.is_default)?.id ?? p.grids[0]?.id ?? '';
  const { register, handleSubmit, watch, setValue, control, formState } = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: {
      ref: p.product?.ref ?? '',
      name: p.product?.name ?? '',
      category_id: p.product?.category_id ?? '',
      collection_id: p.product?.collection_id ?? '',
      supplier_id: p.product?.supplier_id ?? '',
      grid_id: p.product?.grid_id ?? defaultGrid,
      fit: p.product?.fit ?? '',
      fabric: p.product?.fabric ?? '',
      description: p.product?.description ?? '',
      ncm: p.product?.ncm ?? '',
      price: centsToInput(p.product?.wholesale_price_cents),
      grid_discount: String((p.product?.closed_grid_discount_bps ?? p.defaultDiscountBps) / 100).replace(
        '.',
        ',',
      ),
      cost: centsToInput(p.cost),
      min_stock: String(p.product?.min_stock ?? 12),
      active: p.product?.active ?? true,
      tiers: (p.tiers ?? []).map((t) => ({ min_qty: String(t.min_qty), price: centsToInput(t.price_cents) })),
    },
  });
  const tiers = useFieldArray({ control, name: 'tiers' });
  const errors = formState.errors;
  const grid = p.grids.find((g) => g.id === watch('grid_id'));
  const ref = watch('ref');
  const price = parseBRL(watch('price')) ?? 0;
  const disc = Math.round(Number(watch('grid_discount').replace(',', '.')) * 100) || 0;
  const cost = parseBRL(watch('cost'));

  const addColor = () => {
    const c = colorInput.trim();
    if (c && !colors.some((x) => x.toLowerCase() === c.toLowerCase())) setColors([...colors, c]);
    setColorInput('');
  };

  const onSubmit = (v: FormValues) => {
    if (!colors.length) {
      toast.error('Informe ao menos uma cor/lavagem');
      return;
    }
    start(async () => {
      const r = await saveProduct({
        id: p.product?.id,
        ref: v.ref,
        name: v.name,
        category_id: v.category_id || null,
        collection_id: v.collection_id || null,
        supplier_id: v.supplier_id || null,
        grid_id: v.grid_id,
        fit: v.fit || null,
        fabric: v.fabric || null,
        wash: colors[0] ?? null,
        description: v.description || null,
        ncm: v.ncm || null,
        wholesale_price_cents: parseBRL(v.price) ?? 0,
        closed_grid_discount_bps: disc,
        min_stock: Number(v.min_stock) || 0,
        active: v.active,
        cost_cents: p.canSeeCost && v.cost ? (parseBRL(v.cost) ?? 0) : undefined,
        colors,
        tiers: v.tiers
          .filter((t) => Number(t.min_qty) > 0 && parseBRL(t.price) !== null)
          .map((t) => ({ min_qty: Number(t.min_qty), price_cents: parseBRL(t.price)! })),
      });
      if (!r.ok) {
        toast.error('Não foi possível salvar', r.error);
        return;
      }
      toast.success(
        'Produto salvo',
        r.data?.created ? `${r.data.created} variações criadas com SKU e EAN.` : undefined,
      );
      if (!p.product) router.push(`/produtos/${r.data!.id}`);
      else router.refresh();
    });
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="grid gap-4 lg:grid-cols-3">
      <Card title="Dados da referência" className="lg:col-span-2">
        <div className="grid gap-4 sm:grid-cols-2">
          <Input
            label="REF"
            {...register('ref')}
            error={errors.ref?.message}
            placeholder="AG1024"
            className="font-mono uppercase"
          />
          <Input
            label="Nome comercial"
            {...register('name')}
            error={errors.name?.message}
            placeholder="Calça mom Lara"
          />
          <NativeSelect
            label="Categoria"
            {...register('category_id')}
            placeholder="Sem categoria"
            options={p.categories.map((c) => ({ value: c.id, label: c.name }))}
          />
          <NativeSelect
            label="Modelagem"
            {...register('fit')}
            placeholder="Selecione"
            options={FITS.map((f) => ({ value: f, label: f }))}
          />
          <NativeSelect
            label="Coleção"
            {...register('collection_id')}
            placeholder="Sem coleção"
            options={p.collections.map((c) => ({ value: c.id, label: c.name }))}
          />
          <NativeSelect
            label="Fornecedor / facção"
            {...register('supplier_id')}
            placeholder="Não informado"
            options={p.suppliers.map((c) => ({ value: c.id, label: c.name }))}
          />
          <Input label="Tecido / composição" {...register('fabric')} placeholder="98% algodão 2% elastano" />
          <Input
            label="NCM"
            {...register('ncm')}
            error={errors.ncm?.message}
            placeholder="62046200"
            hint="Pronto para nota fiscal futura"
            inputMode="numeric"
          />
          <div className="sm:col-span-2">
            <Textarea
              label="Descrição"
              {...register('description')}
              rows={3}
              placeholder="Detalhes de caimento, bolsos, lavagem…"
            />
          </div>
        </div>
      </Card>

      <div className="flex flex-col gap-4">
        <Card title="Preço">
          <div className="flex flex-col gap-4">
            <Input
              label="Preço de atacado (peça)"
              prefix="R$"
              {...register('price')}
              error={errors.price?.message}
              inputMode="decimal"
              placeholder="0,00"
            />
            <Input
              label="Desconto da grade fechada"
              suffix="%"
              {...register('grid_discount')}
              inputMode="decimal"
              hint={
                price
                  ? `Peça na grade fechada: ${formatBRL(Math.round((price * (10000 - disc)) / 10000))}`
                  : 'Uma peça de cada tamanho'
              }
            />
            {p.canSeeCost && (
              <Input
                label="Custo (peça)"
                prefix="R$"
                {...register('cost')}
                inputMode="decimal"
                hint={
                  cost && price
                    ? `Margem bruta: ${Math.round(((price - cost) / price) * 100)}%`
                    : 'Visível só para gestão e estoque'
                }
              />
            )}
            <div className="flex flex-col gap-2">
              <span className="type-label">Preço por quantidade (opcional)</span>
              {tiers.fields.map((f, i) => (
                <div key={f.id} className="flex items-end gap-2">
                  <Input
                    size="sm"
                    label={i === 0 ? 'A partir de' : undefined}
                    suffix="pç"
                    {...register(`tiers.${i}.min_qty`)}
                    inputMode="numeric"
                  />
                  <Input
                    size="sm"
                    label={i === 0 ? 'Preço' : undefined}
                    prefix="R$"
                    {...register(`tiers.${i}.price`)}
                    inputMode="decimal"
                  />
                  <Button
                    size="sm"
                    variant="ghost"
                    iconLeft={Trash2}
                    aria-label="Remover faixa"
                    onClick={() => tiers.remove(i)}
                  />
                </div>
              ))}
              <Button
                size="sm"
                variant="secondary"
                iconLeft={Plus}
                onClick={() => tiers.append({ min_qty: '', price: '' })}
              >
                Adicionar faixa
              </Button>
            </div>
          </div>
        </Card>
        <Card title="Situação">
          <div className="flex flex-col gap-4">
            <Switch checked={watch('active')} onChange={(v) => setValue('active', v)} label="Produto ativo" />
            <Input label="Estoque mínimo da REF" suffix="pç" {...register('min_stock')} inputMode="numeric" />
          </div>
        </Card>
      </div>

      <Card
        title="Grade e lavagens"
        subtitle="As variações (cor × tamanho) são geradas com SKU e código de barras."
        className="lg:col-span-3"
      >
        <div className="grid gap-4 md:grid-cols-3">
          <NativeSelect
            label="Grade de tamanhos"
            {...register('grid_id')}
            error={errors.grid_id?.message}
            options={p.grids.map((g) => ({ value: g.id, label: `${g.name} (${g.sizes.join(', ')})` }))}
          />
          <div className="flex flex-col gap-1.5 md:col-span-2">
            <span className="type-label">Cores / lavagens</span>
            <div className="flex gap-2">
              <Input
                containerClassName="flex-1"
                value={colorInput}
                placeholder="Ex.: Azul médio, Black, Off white"
                onChange={(e) => setColorInput(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ',') {
                    e.preventDefault();
                    addColor();
                  }
                }}
              />
              <Button variant="secondary" iconLeft={Plus} onClick={addColor}>
                Adicionar
              </Button>
            </div>
            <div className="flex flex-wrap gap-2">
              {colors.map((c) => (
                <Tag key={c} onRemove={() => setColors(colors.filter((x) => x !== c))}>
                  {c}
                </Tag>
              ))}
            </div>
          </div>
        </div>
        {grid && colors.length > 0 && ref && (
          <div className="mt-4 rounded-md bg-sunken p-3">
            <div className="type-caption text-fg-muted">
              {colors.length * grid.sizes.length} variações · exemplo de SKU:{' '}
              <span className="font-mono text-fg">{buildSku(ref, colors[0]!, grid.sizes[0]!)}</span>
            </div>
          </div>
        )}
      </Card>

      <div className="flex justify-end gap-2 lg:col-span-3">
        <Button variant="secondary" onClick={() => router.back()}>
          Cancelar
        </Button>
        <Button type="submit" iconLeft={Save} loading={pending}>
          Salvar produto
        </Button>
      </div>
    </form>
  );
}

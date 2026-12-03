'use client';

import { CalendarPlus, ChevronLeft, ChevronRight, Divide, Save, Trash2 } from 'lucide-react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useState, useTransition } from 'react';
import {
  Badge,
  Button,
  Card,
  Checkbox,
  DataTable,
  Input,
  ProgressBar,
  StatCard,
  useToast,
} from '@/components/ui';
import type { GoalProgress } from '@/lib/goals';
import { formatBRL, formatPct, parseBRL } from '@/lib/money';
import { formatDateBR, monthLabel } from '@/lib/dates';
import {
  addHoliday,
  removeHoliday,
  setCalendar,
  setCommissionRule,
  setSellerGoal,
  setStoreGoal,
} from './actions';

interface SellerRow {
  id: string;
  name: string;
  goal: number;
  sold: number;
  progress: GoalProgress;
  rule: { rate_bps: number; goal_bonus_bps: number; goal_bonus_fixed_cents: number };
  commission: { base_cents: number; bonus_cents: number; total_cents: number; goal_hit: boolean };
  [k: string]: unknown;
}

const WD = ['Dom', 'Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb'];
const brIn = (c: number) => (c / 100).toFixed(2).replace('.', ',');

export function GoalsEditor({
  month,
  prevMonth,
  nextMonth,
  store,
  sellers,
  weekdays,
  holidays,
}: {
  month: string;
  prevMonth: string;
  nextMonth: string;
  store: { goal: number; sold: number; progress: GoalProgress };
  sellers: SellerRow[];
  weekdays: number[];
  holidays: { id: string; day: string; name: string }[];
}) {
  const router = useRouter();
  const toast = useToast();
  const [pending, start] = useTransition();
  const [storeGoal, setStoreGoalV] = useState(brIn(store.goal || 10000000));
  const [goals, setGoals] = useState<Record<string, string>>(
    Object.fromEntries(sellers.map((s) => [s.id, brIn(s.goal)])),
  );
  const [rules, setRules] = useState<Record<string, { rate: string; bonus: string; fixed: string }>>(
    Object.fromEntries(
      sellers.map((s) => [
        s.id,
        {
          rate: String(s.rule.rate_bps / 100).replace('.', ','),
          bonus: String(s.rule.goal_bonus_bps / 100).replace('.', ','),
          fixed: brIn(s.rule.goal_bonus_fixed_cents),
        },
      ]),
    ),
  );
  const [wd, setWd] = useState(weekdays);
  const [hol, setHol] = useState({ day: '', name: '' });
  const run = (fn: () => Promise<{ ok: boolean; error?: string }>, msg: string) =>
    start(async () => {
      const r = await fn();
      if (!r.ok) return void toast.error('Não foi possível salvar', r.error);
      toast.success(msg);
      router.refresh();
    });
  const pctIn = (s: string) => Math.round((Number(s.replace(',', '.')) || 0) * 100);
  return (
    <div className="flex flex-col gap-4">
      <div className="flex items-center gap-2">
        <Link
          href={`/metas?mes=${prevMonth}`}
          aria-label="Mês anterior"
          className="inline-flex size-8 items-center justify-center rounded-pill border border-line bg-card"
        >
          <ChevronLeft size={16} />
        </Link>
        <h2 className="type-h2 capitalize">
          {monthLabel(month, true)} de {month.slice(0, 4)}
        </h2>
        <Link
          href={`/metas?mes=${nextMonth}`}
          aria-label="Próximo mês"
          className="inline-flex size-8 items-center justify-center rounded-pill border border-line bg-card"
        >
          <ChevronRight size={16} />
        </Link>
      </div>
      <div className="grid gap-4 lg:grid-cols-3">
        <Card title="Meta da loja">
          <div className="flex flex-col gap-3">
            <Input
              label="Meta do mês"
              prefix="R$"
              value={storeGoal}
              onChange={(e) => setStoreGoalV(e.target.value)}
              inputMode="decimal"
            />
            <div className="flex flex-wrap gap-2">
              <Button
                iconLeft={Divide}
                loading={pending}
                onClick={() =>
                  run(
                    () => setStoreGoal(month, parseBRL(storeGoal) ?? 0, true),
                    'Meta definida e dividida igualmente',
                  )
                }
              >
                Salvar e dividir igualmente
              </Button>
              <Button
                variant="secondary"
                onClick={() =>
                  run(() => setStoreGoal(month, parseBRL(storeGoal) ?? 0, false), 'Meta da loja salva')
                }
              >
                Só a loja
              </Button>
            </div>
            <ProgressBar
              value={store.progress.pct}
              label={`${formatBRL(store.sold)} vendido`}
              valueLabel={formatPct(store.progress.pct, { sign: false })}
            />
            <div className="grid grid-cols-2 gap-2 text-sm">
              <div>
                <div className="type-caption text-fg-muted">Projeção</div>
                <b>{formatBRL(store.progress.projection_cents)}</b>
              </div>
              <div>
                <div className="type-caption text-fg-muted">Meta do dia</div>
                <b>{formatBRL(store.progress.daily_needed_cents)}</b>
              </div>
              <div>
                <div className="type-caption text-fg-muted">Dias úteis no mês</div>
                <b>{store.progress.business_days_total}</b>
              </div>
              <div>
                <div className="type-caption text-fg-muted">Restantes</div>
                <b>{store.progress.business_days_left}</b>
              </div>
            </div>
          </div>
        </Card>
        <div className="grid grid-cols-2 gap-3 lg:col-span-2">
          {sellers.map((s) => (
            <StatCard
              key={s.id}
              variant="card"
              label={s.name}
              value={formatPct(s.progress.pct, { sign: false, digits: 0 })}
              delta={
                s.commission.goal_hit ? (
                  <Badge tone="success" variant="solid" size="sm">
                    Meta batida
                  </Badge>
                ) : undefined
              }
              caption={`${formatBRL(s.sold)} de ${formatBRL(s.goal)} · comissão ${formatBRL(s.commission.total_cents)}`}
            />
          ))}
        </div>
      </div>
      <Card
        title="Metas e comissões por vendedora"
        subtitle="Comissão sobre pedidos pagos (mercadoria, sem frete). Bônus ao bater a meta."
        padded={false}
        bodyClassName="px-4 pb-4"
      >
        <DataTable
          minWidth={900}
          rows={sellers}
          columns={[
            { key: 'name', label: 'Vendedora', render: (s) => <b className="font-semibold">{s.name}</b> },
            {
              key: 'goal',
              label: 'Meta do mês',
              render: (s) => (
                <Input
                  size="sm"
                  prefix="R$"
                  value={goals[s.id] ?? ''}
                  onChange={(e) => setGoals({ ...goals, [s.id]: e.target.value })}
                  inputMode="decimal"
                  containerClassName="w-36"
                />
              ),
            },
            {
              key: 'rate',
              label: 'Comissão',
              render: (s) => (
                <Input
                  size="sm"
                  suffix="%"
                  value={rules[s.id]?.rate ?? ''}
                  onChange={(e) => setRules({ ...rules, [s.id]: { ...rules[s.id]!, rate: e.target.value } })}
                  containerClassName="w-24"
                  inputMode="decimal"
                />
              ),
            },
            {
              key: 'bonus',
              label: 'Bônus meta',
              render: (s) => (
                <Input
                  size="sm"
                  suffix="%"
                  value={rules[s.id]?.bonus ?? ''}
                  onChange={(e) => setRules({ ...rules, [s.id]: { ...rules[s.id]!, bonus: e.target.value } })}
                  containerClassName="w-24"
                  inputMode="decimal"
                />
              ),
            },
            {
              key: 'fixed',
              label: 'Bônus fixo',
              render: (s) => (
                <Input
                  size="sm"
                  prefix="R$"
                  value={rules[s.id]?.fixed ?? ''}
                  onChange={(e) => setRules({ ...rules, [s.id]: { ...rules[s.id]!, fixed: e.target.value } })}
                  containerClassName="w-32"
                  inputMode="decimal"
                />
              ),
            },
            {
              key: 'commission',
              label: 'Comissão prevista',
              align: 'right',
              render: (s) => formatBRL(s.commission.total_cents),
            },
            {
              key: 'save',
              label: '',
              render: (s) => (
                <Button
                  size="sm"
                  variant="secondary"
                  iconLeft={Save}
                  onClick={() =>
                    run(async () => {
                      const a = await setSellerGoal(month, s.id, parseBRL(goals[s.id] ?? '') ?? 0);
                      if (!a.ok) return a;
                      const r = rules[s.id]!;
                      return setCommissionRule(s.id, pctIn(r.rate), pctIn(r.bonus), parseBRL(r.fixed) ?? 0);
                    }, `${s.name}: salvo`)
                  }
                >
                  Salvar
                </Button>
              ),
            },
          ]}
        />
      </Card>
      <div className="grid gap-4 lg:grid-cols-2">
        <Card title="Dias de funcionamento" subtitle="Usados na divisão da meta por dia útil e na projeção.">
          <div className="flex flex-wrap gap-4">
            {WD.map((d, i) => (
              <Checkbox
                key={d}
                checked={wd.includes(i)}
                onChange={(v) => setWd(v ? [...wd, i].sort() : wd.filter((x) => x !== i))}
                label={d}
              />
            ))}
          </div>
          <Button
            className="mt-4"
            variant="secondary"
            onClick={() => run(() => setCalendar(wd), 'Dias de funcionamento salvos')}
          >
            Salvar dias
          </Button>
        </Card>
        <Card title="Feriados">
          <div className="flex flex-wrap items-end gap-2">
            <Input
              type="date"
              label="Data"
              value={hol.day}
              onChange={(e) => setHol({ ...hol, day: e.target.value })}
              containerClassName="w-44"
            />
            <Input
              label="Nome"
              value={hol.name}
              onChange={(e) => setHol({ ...hol, name: e.target.value })}
              containerClassName="flex-1"
            />
            <Button
              iconLeft={CalendarPlus}
              disabled={!hol.day || !hol.name}
              onClick={() => run(() => addHoliday(hol.day, hol.name), 'Feriado adicionado')}
            >
              Adicionar
            </Button>
          </div>
          <ul className="mt-3 flex flex-col gap-1">
            {holidays.map((h) => (
              <li key={h.id} className="flex items-center justify-between text-sm">
                <span>
                  {formatDateBR(h.day)} · {h.name}
                </span>
                <button
                  type="button"
                  aria-label="Remover feriado"
                  className="cursor-pointer border-0 bg-transparent p-1 text-fg-muted"
                  onClick={() => run(() => removeHoliday(h.id), 'Feriado removido')}
                >
                  <Trash2 size={14} />
                </button>
              </li>
            ))}
            {!holidays.length && <li className="type-caption text-fg-muted">Nenhum feriado cadastrado.</li>}
          </ul>
        </Card>
      </div>
    </div>
  );
}

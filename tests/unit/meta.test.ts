import { describe, expect, it } from 'vitest';
import {
  buildServerEvent,
  chooseDestination,
  isTooOld,
  nextAttemptAt,
  normalize,
  sha256Hex,
} from '../../supabase/functions/_shared/meta';

const customer = {
  id: 'c-1',
  name: 'Ana Paula Souza',
  email: ' Ana@Loja.COM ',
  whatsapp: '(62) 99876-5432',
  city: 'Goiânia',
  state: 'GO',
  zip: '74.000-000',
};

describe('Meta CAPI — normalização e hash', () => {
  it('normaliza conforme a documentação', () => {
    expect(normalize.em(' Ana@Loja.COM ')).toBe('ana@loja.com');
    expect(normalize.ph('(62) 99876-5432')).toBe('5562998765432');
    expect(normalize.ph('+55 62 99876-5432')).toBe('5562998765432');
    expect(normalize.ct('São Luís')).toBe('saoluis');
    expect(normalize.st('GO')).toBe('go');
    expect(normalize.zp('74.000-000')).toBe('74000000');
  });
  it('SHA-256 hex', async () => {
    expect(await sha256Hex('abc')).toBe('ba7816bf8f01cfea414140de5dae2223b00361a396177a9cb410ff61f20015ad');
  });
  it('Purchase com valor real em BRL, contents e dados hasheados', async () => {
    const { event, dest } = await buildServerEvent(
      {
        event_name: 'Purchase',
        event_id: 'purchase_1',
        event_time: '2026-12-01T15:00:00Z',
        value_cents: 248990,
        channel: 'whatsapp',
      },
      customer,
      { fbc: 'fb.1.123.abc', fbp: 'fb.1.123.456' },
      [{ sku: 'AG1-AZUC-38', qty: 2, unit_price_cents: 9990 }],
    );
    expect(dest.kind).toBe('pixel');
    expect(event.action_source).toBe('chat');
    expect(event.event_time).toBe(1796137200);
    const ud = event.user_data as Record<string, unknown>;
    expect(ud.em).toEqual([await sha256Hex('ana@loja.com')]);
    expect(ud.ph).toEqual([await sha256Hex('5562998765432')]);
    expect(ud.external_id).toEqual([await sha256Hex('c-1')]);
    expect(ud.fbc).toBe('fb.1.123.abc'); // não hasheado
    expect(event.custom_data).toMatchObject({
      currency: 'BRL',
      value: 2489.9,
      contents: [{ id: 'AG1-AZUC-38', quantity: 2, item_price: 99.9 }],
    });
    expect((event.custom_data as Record<string, unknown>).num_items).toBeUndefined();
  });
  it('Click-to-WhatsApp vai para o dataset com business_messaging', async () => {
    expect(chooseDestination({ ctwa_clid: 'ARAxyz' }, null).kind).toBe('pixel');
    const { event, dest } = await buildServerEvent(
      {
        event_name: 'Purchase',
        event_id: 'purchase_2',
        event_time: new Date().toISOString(),
        value_cents: 10000,
        channel: 'whatsapp',
      },
      customer,
      { ctwa_clid: 'ARAxyz' },
      [],
      { wabaId: '1234567890' },
    );
    expect(dest.kind).toBe('dataset');
    expect(event.action_source).toBe('business_messaging');
    expect(event.messaging_channel).toBe('whatsapp');
    const ud = event.user_data as Record<string, unknown>;
    expect(ud.ctwa_clid).toBe('ARAxyz');
    expect(ud.whatsapp_business_account_id).toBe('1234567890');
  });
  it('Lead sem custom_data; PDV como physical_store; limites', async () => {
    const lead = await buildServerEvent(
      { event_name: 'Lead', event_id: 'lead_1', event_time: new Date().toISOString(), value_cents: null },
      customer,
      null,
      [],
    );
    expect(lead.event.custom_data).toBeUndefined();
    expect(lead.event.action_source).toBe('system_generated');
    const pdv = await buildServerEvent(
      {
        event_name: 'Purchase',
        event_id: 'p',
        event_time: new Date().toISOString(),
        value_cents: 100,
        channel: 'pdv',
      },
      customer,
      null,
      [],
    );
    expect(pdv.event.action_source).toBe('physical_store');
    expect(isTooOld(new Date(Date.now() - 8 * 86_400_000).toISOString())).toBe(true);
    expect(isTooOld(new Date(Date.now() - 2 * 86_400_000).toISOString())).toBe(false);
    const now = Date.UTC(2026, 0, 1);
    expect(nextAttemptAt(3, now)).toBe(new Date(now + 8 * 60_000).toISOString());
  });
});

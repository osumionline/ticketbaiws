import { describe, expect, it, vi } from 'vitest';

import {
  TicketBaiWsClient,
  type TicketBaiWsCreateCompanyRequest,
  type TicketBaiWsUpdateCompanyRequest,
} from '../../src/index.js';

const COMPANY_REQUEST: TicketBaiWsCreateCompanyRequest = {
  nombre_social: 'Example Company S.L.',
  nif: 'B01000012',
  direccion: 'Example Street 1',
  poblacion: 'Madrid',
  provincia: 'Madrid',
  cp: '28001',
  diputacion: 4,
};

function createClient(returnData: unknown): {
  readonly client: TicketBaiWsClient;
  readonly fetchImplementation: ReturnType<
    typeof vi.fn<typeof globalThis.fetch>
  >;
} {
  const fetchImplementation = vi
    .fn<typeof globalThis.fetch>()
    .mockResolvedValue(
      new Response(
        JSON.stringify({
          result: 'OK',
          return: returnData,
          msg: null,
        }),
        {
          status: 200,
        },
      ),
    );

  const client = new TicketBaiWsClient({
    token: 'mock-developer-token',
    issuerNif: '00000014Z',
    environment: 'production',
    fetch: fetchImplementation,
  });

  return {
    client,
    fetchImplementation,
  };
}

describe('TicketBaiWS companies SII', (): void => {
  it.each([true, false])(
    'serializes sii=%s when creating a company',
    async (sii: boolean): Promise<void> => {
      const request: TicketBaiWsCreateCompanyRequest = {
        ...COMPANY_REQUEST,
        sii,
      };

      const { client, fetchImplementation } = createClient({
        ...COMPANY_REQUEST,
        sii,
      });

      const response = await client.companies.create(request);

      expect(response.return.sii).toBe(sii);

      expect(fetchImplementation).toHaveBeenCalledOnce();

      const [input, init] = fetchImplementation.mock.calls[0] ?? [];

      expect(input).toBe('https://api.ticketbaiws.eus/empresas/');

      expect(init?.method).toBe('POST');
      expect(init?.body).toBe(JSON.stringify(request));
    },
  );

  it.each([true, false])(
    'serializes sii=%s when updating a company',
    async (sii: boolean): Promise<void> => {
      const request: TicketBaiWsUpdateCompanyRequest = {
        sii,
      };

      const { client, fetchImplementation } = createClient({
        ...COMPANY_REQUEST,
        sii,
      });

      const response = await client.companies.update('B01000012', request);

      expect(response.return.sii).toBe(sii);

      expect(fetchImplementation).toHaveBeenCalledOnce();

      const [input, init] = fetchImplementation.mock.calls[0] ?? [];

      expect(input).toBe('https://api.ticketbaiws.eus/empresas/B01000012/');

      expect(init?.method).toBe('PUT');
      expect(init?.body).toBe(JSON.stringify(request));
    },
  );

  it('does not add sii when creating a company without it', async (): Promise<void> => {
    const { client, fetchImplementation } = createClient(COMPANY_REQUEST);

    await client.companies.create(COMPANY_REQUEST);

    const [, init] = fetchImplementation.mock.calls[0] ?? [];

    expect(init?.body).toBe(JSON.stringify(COMPANY_REQUEST));
  });

  it('does not add sii when updating unrelated fields', async (): Promise<void> => {
    const request: TicketBaiWsUpdateCompanyRequest = {
      nombre_comercial: 'Updated Company',
    };

    const { client, fetchImplementation } = createClient({
      ...COMPANY_REQUEST,
      ...request,
    });

    await client.companies.update('B01000012', request);

    const [, init] = fetchImplementation.mock.calls[0] ?? [];

    expect(init?.body).toBe(JSON.stringify(request));
  });

  it('exposes the SII setting when listing companies', async (): Promise<void> => {
    const { client, fetchImplementation } = createClient([
      {
        ...COMPANY_REQUEST,
        sii: true,
      },
      {
        ...COMPANY_REQUEST,
        sii: false,
      },
      COMPANY_REQUEST,
    ]);

    const response = await client.companies.list();

    expect(response.return).toHaveLength(3);

    expect(response.return[0]?.sii).toBe(true);
    expect(response.return[1]?.sii).toBe(false);
    expect(response.return[2]?.sii).toBeUndefined();

    const [input, init] = fetchImplementation.mock.calls[0] ?? [];

    expect(input).toBe('https://api.ticketbaiws.eus/empresas/');

    expect(init?.method).toBe('GET');
  });

  it('preserves independent SPFE and SII settings', async (): Promise<void> => {
    const request: TicketBaiWsUpdateCompanyRequest = {
      spfe: true,
      sii: false,
    };

    const { client, fetchImplementation } = createClient({
      ...COMPANY_REQUEST,
      ...request,
    });

    const response = await client.companies.update('B01000012', request);

    expect(response.return.spfe).toBe(true);
    expect(response.return.sii).toBe(false);

    const [, init] = fetchImplementation.mock.calls[0] ?? [];

    expect(init?.body).toBe(JSON.stringify(request));
  });
});

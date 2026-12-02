import { describe, expect, it, vi } from 'vitest';

import {
  TicketBaiWsClient,
  type TicketBaiWsCompany,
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

const COMPANY_RESPONSE: TicketBaiWsCompany = {
  id: '100',
  id_licencia: '200',
  epigrafe: '',
  nombre_social: COMPANY_REQUEST.nombre_social,
  nombre_comercial: 'Example Company',
  nif: COMPANY_REQUEST.nif,
  direccion: COMPANY_REQUEST.direccion,
  poblacion: COMPANY_REQUEST.poblacion,
  provincia: COMPANY_REQUEST.provincia,
  cp: COMPANY_REQUEST.cp,
  email: 'example@example.com',
  web: 'https://example.com',
  diputacion: 4,
  token: 'mock-production-token',
  token_test: 'mock-test-token',
  autorenovacion: false,
  spfe: false,
  sii: false,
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
        ...COMPANY_RESPONSE,
        sii,
      });

      const response = await client.companies.create(request);

      expect(response.return.sii).toBe(sii);
      expect(response.return.spfe).toBe(false);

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
        ...COMPANY_RESPONSE,
        sii,
      });

      const response = await client.companies.update('B01000012', request);

      expect(response.return.sii).toBe(sii);
      expect(response.return.spfe).toBe(false);

      expect(fetchImplementation).toHaveBeenCalledOnce();

      const [input, init] = fetchImplementation.mock.calls[0] ?? [];

      expect(input).toBe('https://api.ticketbaiws.eus/empresas/B01000012/');

      expect(init?.method).toBe('PUT');
      expect(init?.body).toBe(JSON.stringify(request));
    },
  );

  it('does not add SII or SPFE when creating a company without them', async (): Promise<void> => {
    const { client, fetchImplementation } = createClient(COMPANY_RESPONSE);

    const response = await client.companies.create(COMPANY_REQUEST);

    expect(response.return.sii).toBe(false);
    expect(response.return.spfe).toBe(false);

    const [, init] = fetchImplementation.mock.calls[0] ?? [];

    expect(init?.body).toBe(JSON.stringify(COMPANY_REQUEST));
  });

  it('does not add SII or SPFE when updating unrelated fields', async (): Promise<void> => {
    const request: TicketBaiWsUpdateCompanyRequest = {
      nombre_comercial: 'Updated Company',
    };

    const { client, fetchImplementation } = createClient({
      ...COMPANY_RESPONSE,
      ...request,
      sii: true,
      spfe: false,
    });

    const response = await client.companies.update('B01000012', request);

    expect(response.return.sii).toBe(true);
    expect(response.return.spfe).toBe(false);

    const [, init] = fetchImplementation.mock.calls[0] ?? [];

    expect(init?.body).toBe(JSON.stringify(request));
  });

  it('exposes SII and SPFE settings when listing companies', async (): Promise<void> => {
    const companies: readonly TicketBaiWsCompany[] = [
      {
        ...COMPANY_RESPONSE,
        id: '100',
        sii: false,
        spfe: false,
      },
      {
        ...COMPANY_RESPONSE,
        id: '101',
        sii: true,
        spfe: false,
      },
      {
        ...COMPANY_RESPONSE,
        id: '102',
        sii: false,
        spfe: true,
      },
      {
        ...COMPANY_RESPONSE,
        id: '103',
        sii: true,
        spfe: true,
      },
    ];

    const { client, fetchImplementation } = createClient(companies);

    const response = await client.companies.list();

    expect(response.return).toEqual(companies);
    expect(response.return).toHaveLength(4);

    expect(response.return.map(({ sii, spfe }) => ({ sii, spfe }))).toEqual([
      { sii: false, spfe: false },
      { sii: true, spfe: false },
      { sii: false, spfe: true },
      { sii: true, spfe: true },
    ]);

    const [input, init] = fetchImplementation.mock.calls[0] ?? [];

    expect(input).toBe('https://api.ticketbaiws.eus/empresas/');
    expect(init?.method).toBe('GET');
  });

  it.each([
    { sii: false, spfe: false },
    { sii: true, spfe: false },
    { sii: false, spfe: true },
    { sii: true, spfe: true },
  ])(
    'preserves SII=$sii and SPFE=$spfe settings',
    async ({ sii, spfe }): Promise<void> => {
      const request: TicketBaiWsUpdateCompanyRequest = {
        sii,
        spfe,
      };

      const { client, fetchImplementation } = createClient({
        ...COMPANY_RESPONSE,
        ...request,
      });

      const response = await client.companies.update('B01000012', request);

      expect(response.return.sii).toBe(sii);
      expect(response.return.spfe).toBe(spfe);

      const [, init] = fetchImplementation.mock.calls[0] ?? [];

      expect(init?.body).toBe(JSON.stringify(request));
    },
  );
});

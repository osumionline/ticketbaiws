import { describe, expect, it, vi } from 'vitest';

import {
  TicketBaiWsClient,
  TicketBaiWsConfigurationError,
} from '../../src/index.js';

import type {
  TicketBaiWsCreateCompanyRequest,
  TicketBaiWsCreateLicenseRequest,
} from '../../src/index.js';

const COMPANY_REQUEST: TicketBaiWsCreateCompanyRequest = {
  id_licencia: 999,
  nombre_social: 'Example Company S.L.',
  nif: 'B01000012',
  direccion: 'Example Street 1',
  poblacion: 'Vitoria-Gasteiz',
  provincia: 'Álava',
  cp: '01001',
  diputacion: 1,
};

const LICENSE_REQUEST: TicketBaiWsCreateLicenseRequest = {
  plan: 3,
  cantidad: 1,
  meses_anos: 1,
  modalidad: 'mensual',
};

interface ProductionOnlyTestCase {
  readonly name: string;
  readonly execute: (client: TicketBaiWsClient) => Promise<unknown>;
}

const testCases: readonly ProductionOnlyTestCase[] = [
  {
    name: 'companies.create',
    execute: (client): Promise<unknown> =>
      client.companies.create(COMPANY_REQUEST),
  },
  {
    name: 'companies.update',
    execute: (client): Promise<unknown> =>
      client.companies.update('B01000012', {
        nombre_comercial: 'Updated Company',
      }),
  },
  {
    name: 'companies.list',
    execute: (client): Promise<unknown> => client.companies.list(),
  },
  {
    name: 'licenses.create',
    execute: (client): Promise<unknown> =>
      client.licenses.create(LICENSE_REQUEST),
  },
  {
    name: 'licenses.list',
    execute: (client): Promise<unknown> => client.licenses.list(),
  },
  {
    name: 'validation.aeat',
    execute: (client): Promise<unknown> =>
      client.validation.aeat({
        nif: 'B01000012',
      }),
  },
  {
    name: 'validation.vies',
    execute: (client): Promise<unknown> =>
      client.validation.vies({
        nif: 'B01000012',
        pais: 'ES',
      }),
  },
  {
    name: 'invoices.getFacturaE',
    execute: (client): Promise<unknown> =>
      client.invoices.getFacturaE({
        serie: 'A',
        numero: '1',
      }),
  },
  {
    name: 'bizkaia.epigraphs.list',
    execute: (client): Promise<unknown> => client.bizkaia.epigraphs.list(),
  },
];

describe('TicketBaiWS production-only operations', (): void => {
  it.each(testCases)(
    'rejects $name in the test environment',
    async ({ execute }): Promise<void> => {
      const fetchImplementation = vi.fn<typeof globalThis.fetch>();

      const client = new TicketBaiWsClient({
        token: 'test-token',
        issuerNif: '00000014Z',
        environment: 'test',
        fetch: fetchImplementation,
        retry: {
          maxRetries: 3,
          methods: ['GET', 'POST', 'PUT', 'DELETE'],
        },
      });

      await expect(execute(client)).rejects.toThrow(
        TicketBaiWsConfigurationError,
      );

      expect(fetchImplementation).not.toHaveBeenCalled();
    },
  );

  it.each(testCases)(
    'allows $name in the production environment',
    async ({ execute }): Promise<void> => {
      const fetchImplementation = vi
        .fn<typeof globalThis.fetch>()
        .mockResolvedValue(
          new Response(
            JSON.stringify({
              result: 'OK',
              return: [],
              msg: null,
            }),
            {
              status: 200,
            },
          ),
        );

      const client = new TicketBaiWsClient({
        token: 'production-token',
        issuerNif: '00000014Z',
        environment: 'production',
        fetch: fetchImplementation,
      });

      await expect(execute(client)).resolves.toMatchObject({
        result: 'OK',
      });

      expect(fetchImplementation).toHaveBeenCalledOnce();

      const [input] = fetchImplementation.mock.calls[0] ?? [];

      expect(input).toEqual(
        expect.stringContaining('https://api.ticketbaiws.eus/'),
      );
    },
  );

  it('keeps test operations available after rejecting a production-only operation', async (): Promise<void> => {
    const apiResponse = {
      result: 'OK',
      return: null,
      msg: 'Ready',
    };

    const fetchImplementation = vi
      .fn<typeof globalThis.fetch>()
      .mockResolvedValue(
        new Response(JSON.stringify(apiResponse), {
          status: 200,
        }),
      );

    const client = new TicketBaiWsClient({
      token: 'test-token',
      issuerNif: '00000014Z',
      environment: 'test',
      fetch: fetchImplementation,
    });

    await expect(client.companies.list()).rejects.toThrow(
      TicketBaiWsConfigurationError,
    );

    expect(fetchImplementation).not.toHaveBeenCalled();

    await expect(client.system.status()).resolves.toEqual(apiResponse);

    expect(fetchImplementation).toHaveBeenCalledOnce();

    const [input] = fetchImplementation.mock.calls[0] ?? [];

    expect(input).toBe('https://api-test.ticketbaiws.eus/status/');
  });

  it('keeps company and account credentials independent', async (): Promise<void> => {
    const fetchImplementation = vi
      .fn<typeof globalThis.fetch>()
      .mockImplementation(
        async (): Promise<Response> =>
          new Response(
            JSON.stringify({
              result: 'OK',
              return: [],
              msg: null,
            }),
            {
              status: 200,
            },
          ),
      );

    const companyClient = new TicketBaiWsClient({
      token: 'company-test-token',
      issuerNif: 'B01000012',
      environment: 'test',
      fetch: fetchImplementation,
    });

    const accountClient = new TicketBaiWsClient({
      token: 'account-developer-token',
      issuerNif: '00000014Z',
      environment: 'production',
      fetch: fetchImplementation,
    });

    await companyClient.system.status();
    await accountClient.companies.list();
    await accountClient.licenses.list();
    await companyClient.system.status();

    expect(fetchImplementation).toHaveBeenCalledTimes(4);

    const expectedRequests = [
      {
        url: 'https://api-test.ticketbaiws.eus/status/',
        token: 'company-test-token',
        nif: 'B01000012',
      },
      {
        url: 'https://api.ticketbaiws.eus/empresas/',
        token: 'account-developer-token',
        nif: '00000014Z',
      },
      {
        url: 'https://api.ticketbaiws.eus/licencias/',
        token: 'account-developer-token',
        nif: '00000014Z',
      },
      {
        url: 'https://api-test.ticketbaiws.eus/status/',
        token: 'company-test-token',
        nif: 'B01000012',
      },
    ];

    expectedRequests.forEach((expected, index): void => {
      const [input, init] = fetchImplementation.mock.calls[index] ?? [];

      const headers = new Headers(init?.headers);

      expect(input).toBe(expected.url);
      expect(headers.get('Token')).toBe(expected.token);
      expect(headers.get('Nif')).toBe(expected.nif);
    });
  });

  it('provides an explicit configuration error message', async (): Promise<void> => {
    const fetchImplementation = vi.fn<typeof globalThis.fetch>();

    const client = new TicketBaiWsClient({
      token: 'test-token',
      issuerNif: '00000014Z',
      environment: 'test',
      fetch: fetchImplementation,
    });

    await expect(client.licenses.list()).rejects.toThrow(
      'This TicketBaiWS operation is only available in the production environment.',
    );

    expect(fetchImplementation).not.toHaveBeenCalled();
  });
});

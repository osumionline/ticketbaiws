import { describe, expect, it, vi } from 'vitest';

import type {
  TicketBaiWsListSiiRecordsRequest,
  TicketBaiWsSiiIssuedInvoiceRecord,
  TicketBaiWsSiiReceivedInvoiceRecord,
} from '../../src/index.js';

import {
  TicketBaiWsApiError,
  TicketBaiWsClient,
  TicketBaiWsResponseError,
} from '../../src/index.js';

const ISSUED_RECORD: TicketBaiWsSiiIssuedInvoiceRecord = {
  id: 512,
  serie: 'A',
  numero: '2026000245',
  factura: 'A2026000245',
  fecha_emision: '24/11/2026',
  periodo: '2026-11',
  libro: 'emitidas',
  territorio: 'AEAT',
  operacion: 'alta',
  estado: 'CORRECTO',
  csv: 'EXAMPLE-CSV',
  errores: [],
  avisos: [],
  fecha_limite: '30/11/2026',
  fecha_envio: '24/11/2026 10:12:03',
  intentos: 1,
};

const RECEIVED_RECORD: TicketBaiWsSiiReceivedInvoiceRecord = {
  id: 845,
  serie: 'B',
  numero: '0001',
  factura: 'B0001',
  fecha_emision: '24/11/2026',
  periodo: '2026-11',
  libro: 'recibidas',
  territorio: 'AEAT',
  operacion: 'alta',
  estado: 'PENDIENTE',
  csv: '',
  errores: [],
  avisos: [],
  fecha_limite: '30/11/2026',
  fecha_envio: null,
  intentos: 0,
  nif_emisor: 'B01000012',
  nombre_emisor: 'Proveedor de ejemplo S.L.',
};

describe.each([
  {
    environment: 'test' as const,
    baseUrl: 'https://api-test.ticketbaiws.eus/',
  },
  {
    environment: 'production' as const,
    baseUrl: 'https://api.ticketbaiws.eus/',
  },
])(
  'TicketBaiWS SII submission queue ($environment)',
  ({ environment, baseUrl }): void => {
    function createClient(apiResponse: unknown): {
      readonly client: TicketBaiWsClient;
      readonly fetchImplementation: ReturnType<
        typeof vi.fn<typeof globalThis.fetch>
      >;
    } {
      const fetchImplementation = vi
        .fn<typeof globalThis.fetch>()
        .mockResolvedValueOnce(
          new Response(JSON.stringify(apiResponse), {
            status: 200,
          }),
        );

      const client = new TicketBaiWsClient({
        token: environment + '-token',
        issuerNif: '00000014Z',
        environment,
        fetch: fetchImplementation,
      });

      return {
        client,
        fetchImplementation,
      };
    }

    function expectGetRequest(
      fetchImplementation: ReturnType<typeof vi.fn<typeof globalThis.fetch>>,
      expectedUrl: string,
    ): void {
      expect(fetchImplementation).toHaveBeenCalledOnce();

      const [input, init] = fetchImplementation.mock.calls[0] ?? [];

      expect(input).toBe(expectedUrl);
      expect(init?.method).toBe('GET');
      expect(init?.body).toBeUndefined();

      const headers = new Headers(init?.headers);

      expect(headers.get('Accept')).toBe('application/json');
      expect(headers.get('Token')).toBe(environment + '-token');
      expect(headers.get('Nif')).toBe('00000014Z');
      expect(headers.has('Content-Type')).toBe(false);
    }

    it('lists records from both invoice books without filters', async (): Promise<void> => {
      const apiResponse = {
        result: 'OK',
        return: [RECEIVED_RECORD, ISSUED_RECORD],
        msg: null,
      };

      const { client, fetchImplementation } = createClient(apiResponse);

      const response = await client.sii.list();

      expect(response).toEqual(apiResponse);
      expect(response.return).toHaveLength(2);

      expect(response.return.map((record) => record.libro)).toEqual([
        'recibidas',
        'emitidas',
      ]);

      expectGetRequest(fetchImplementation, baseUrl + 'sii-envios/');
    });

    it.each([
      {
        libro: 'emitidas' as const,
        record: ISSUED_RECORD,
      },
      {
        libro: 'recibidas' as const,
        record: RECEIVED_RECORD,
      },
    ])(
      'filters records by invoice book $libro',
      async ({ libro, record }): Promise<void> => {
        const apiResponse = {
          result: 'OK',
          return: [record],
          msg: null,
        };

        const { client, fetchImplementation } = createClient(apiResponse);

        const response = await client.sii.list({
          libro,
        });

        expect(response).toEqual(apiResponse);
        expect(response.return[0]?.libro).toBe(libro);

        expectGetRequest(
          fetchImplementation,
          baseUrl + 'sii-envios/?libro=' + libro,
        );
      },
    );

    it('serializes all supported submission queue filters', async (): Promise<void> => {
      const filters: TicketBaiWsListSiiRecordsRequest = {
        serie: 'A & B',
        numero: '000245',
        factura: 'A & B/000245',
        estado: 'INCORRECTO',
        desde: '01/11/2026',
        hasta: '30/11/2026',
        limite: 100,
        offset: 200,
        libro: 'recibidas',
      };

      const { client, fetchImplementation } = createClient({
        result: 'OK',
        return: [],
        msg: null,
      });

      const response = await client.sii.list(filters);

      expect(response.return).toEqual([]);

      expectGetRequest(
        fetchImplementation,
        baseUrl +
          'sii-envios/' +
          '?serie=A+%26+B' +
          '&numero=000245' +
          '&factura=A+%26+B%2F000245' +
          '&estado=INCORRECTO' +
          '&desde=01%2F11%2F2026' +
          '&hasta=30%2F11%2F2026' +
          '&limite=100' +
          '&offset=200' +
          '&libro=recibidas',
      );
    });

    it('supports pagination starting at offset zero', async (): Promise<void> => {
      const { client, fetchImplementation } = createClient({
        result: 'OK',
        return: [],
        msg: null,
      });

      const response = await client.sii.list({
        limite: 50,
        offset: 0,
      });

      expect(response.return).toEqual([]);

      expectGetRequest(
        fetchImplementation,
        baseUrl + 'sii-envios/?limite=50&offset=0',
      );
    });

    it('does not forward unsupported query parameters', async (): Promise<void> => {
      const filters = {
        estado: 'CORRECTO' as const,
        nif_emisor: 'B01000012',
        unsupported: true,
      };

      const { client, fetchImplementation } = createClient({
        result: 'OK',
        return: [],
        msg: null,
      });

      await client.sii.list(filters);

      expectGetRequest(
        fetchImplementation,
        baseUrl + 'sii-envios/?estado=CORRECTO',
      );
    });

    it('throws an API error when SII is not enabled', async (): Promise<void> => {
      const apiResponse = {
        result: 'ERROR',
        return: null,
        msg: 'SII is not enabled for this company',
      };

      const { client, fetchImplementation } = createClient(apiResponse);

      await expect(client.sii.list()).rejects.toBeInstanceOf(
        TicketBaiWsApiError,
      );

      expectGetRequest(fetchImplementation, baseUrl + 'sii-envios/');
    });

    it.each(['PENDING', 'PARTIAL'] as const)(
      'rejects an unexpected general %s response',
      async (result): Promise<void> => {
        const { client, fetchImplementation } = createClient({
          result,
          return: [],
          msg: null,
        });

        await expect(client.sii.list()).rejects.toBeInstanceOf(
          TicketBaiWsResponseError,
        );

        expectGetRequest(fetchImplementation, baseUrl + 'sii-envios/');
      },
    );
  },
);

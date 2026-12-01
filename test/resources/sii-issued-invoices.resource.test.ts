import { describe, expect, it, vi } from 'vitest';
import type {
  TicketBaiWsListSiiIssuedInvoicesRequest,
  TicketBaiWsSiiIssuedInvoiceRecord,
} from '../../src/index.js';
import {
  TicketBaiWsApiError,
  TicketBaiWsClient,
  TicketBaiWsResponseError,
} from '../../src/index.js';

const RECORD: TicketBaiWsSiiIssuedInvoiceRecord = {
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
  'TicketBaiWS SII issued invoices ($environment)',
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

    it('lists issued invoice records without filters', async (): Promise<void> => {
      const apiResponse = {
        result: 'OK',
        return: [RECORD],
        msg: null,
      };

      const { client, fetchImplementation } = createClient(apiResponse);

      const response = await client.sii.issuedInvoices.list();

      expect(response).toEqual(apiResponse);
      expect(response.return).toHaveLength(1);
      expect(response.return[0]?.estado).toBe('CORRECTO');
      expect(response.return[0]?.csv).toBe('EXAMPLE-CSV');

      expectGetRequest(
        fetchImplementation,
        baseUrl + 'sii-envios/?libro=emitidas',
      );
    });

    it('serializes all supported query filters', async (): Promise<void> => {
      const filters: TicketBaiWsListSiiIssuedInvoicesRequest = {
        serie: 'A & B',
        numero: '000245',
        factura: 'A & B/000245',
        estado: 'INCORRECTO',
        desde: '01/11/2026',
        hasta: '30/11/2026',
        limite: 1000,
        offset: 1000,
      };

      const { client, fetchImplementation } = createClient({
        result: 'OK',
        return: [],
        msg: null,
      });

      const response = await client.sii.issuedInvoices.list(filters);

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
          '&limite=1000' +
          '&offset=1000' +
          '&libro=emitidas',
      );
    });

    it('preserves pending records and additional properties', async (): Promise<void> => {
      const pendingRecord: TicketBaiWsSiiIssuedInvoiceRecord = {
        ...RECORD,
        estado: 'PENDIENTE',
        csv: '',
        fecha_envio: null,
        intentos: 0,
        additional_field: 'example',
      };

      const { client, fetchImplementation } = createClient({
        result: 'OK',
        return: [pendingRecord],
        msg: null,
      });

      const response = await client.sii.issuedInvoices.list({
        estado: 'PENDIENTE',
      });

      expect(response.return[0]).toEqual(pendingRecord);
      expect(response.return[0]?.csv).toBe('');
      expect(response.return[0]?.fecha_envio).toBeNull();
      expect(response.return[0]?.intentos).toBe(0);
      expect(response.return[0]?.['additional_field']).toBe('example');

      expectGetRequest(
        fetchImplementation,
        baseUrl + 'sii-envios/?estado=PENDIENTE&libro=emitidas',
      );
    });

    it('throws an API error when SII is not enabled', async (): Promise<void> => {
      const apiResponse = {
        result: 'ERROR',
        return: null,
        msg: 'SII is not enabled for this company',
      };

      const { client, fetchImplementation } = createClient(apiResponse);

      await expect(client.sii.issuedInvoices.list()).rejects.toBeInstanceOf(
        TicketBaiWsApiError,
      );

      expectGetRequest(
        fetchImplementation,
        baseUrl + 'sii-envios/?libro=emitidas',
      );
    });

    it('rejects unexpected general PENDING responses', async (): Promise<void> => {
      const { client, fetchImplementation } = createClient({
        result: 'PENDING',
        return: [],
        msg: null,
      });

      await expect(client.sii.issuedInvoices.list()).rejects.toBeInstanceOf(
        TicketBaiWsResponseError,
      );

      expectGetRequest(
        fetchImplementation,
        baseUrl + 'sii-envios/?libro=emitidas',
      );
    });

    it('always queries the issued invoice book', async (): Promise<void> => {
      const filters = {
        estado: 'CORRECTO' as const,
        libro: 'recibidas' as const,
        offset: 0,
      };

      const apiResponse = {
        result: 'OK',
        return: [RECORD],
        msg: null,
      };

      const { client, fetchImplementation } = createClient(apiResponse);

      const response = await client.sii.issuedInvoices.list(filters);

      expect(response).toEqual(apiResponse);
      expect(response.return[0]?.libro).toBe('emitidas');

      expectGetRequest(
        fetchImplementation,
        baseUrl + 'sii-envios/?estado=CORRECTO&offset=0&libro=emitidas',
      );
    });
  },
);

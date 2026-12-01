import { describe, expect, it, vi } from 'vitest';
import type {
  TicketBaiWsCancelSiiReceivedInvoice,
  TicketBaiWsCancelSiiReceivedInvoicesRequest,
  TicketBaiWsListSiiReceivedInvoicesRequest,
  TicketBaiWsSiiReceivedInvoice,
  TicketBaiWsSiiReceivedInvoiceRecord,
  TicketBaiWsSubmitSiiReceivedInvoicesRequest,
} from '../../src/index.js';
import {
  TicketBaiWsApiError,
  TicketBaiWsClient,
  TicketBaiWsResponseError,
} from '../../src/index.js';

const INVOICE: TicketBaiWsSiiReceivedInvoice = {
  fecha: '20/11/2026',
  fecha_registro_contable: '24/11/2026',
  nombre_social: 'Proveedor de ejemplo S.L.',
  nif: 'B01000012',
  pais: 'ES',
  serie: 'A',
  num_factura: '2026-0715',
  descripcion: 'Material de oficina',
  importe_total: 121,
  bases: [
    {
      base_imponible: 100,
      tipo_iva: 21,
      tipo_req: 0,
      cuota_soportada: 21,
      cuota_deducible: 21,
      tipo: 'gasto',
    },
  ],
  prorrata: 100,
  simplificada: false,
  importacion: false,
  inversion_sujeto_pasivo: false,
  regimen_iva: '01',
  rectificativa: false,
};

const CANCEL_INVOICE: TicketBaiWsCancelSiiReceivedInvoice = {
  nif: 'B01000012',
  pais: 'ES',
  serie: 'A',
  num_factura: '2026-0715',
  fecha: '20/11/2026',
};

const RECORD: TicketBaiWsSiiReceivedInvoiceRecord = {
  id: 845,
  serie: 'A',
  numero: '2026-0715',
  factura: 'A2026-0715',
  fecha_emision: '20/11/2026',
  periodo: '2026-11',
  libro: 'recibidas',
  territorio: 'GIPUZKOA',
  operacion: 'alta',
  estado: 'CORRECTO',
  csv: 'EXAMPLE-CSV',
  errores: [],
  avisos: [],
  fecha_limite: '28/11/2026',
  fecha_envio: '24/11/2026 10:15:41',
  intentos: 1,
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
  'TicketBaiWS SII received invoices ($environment)',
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

    function expectRequest(
      fetchImplementation: ReturnType<typeof vi.fn<typeof globalThis.fetch>>,
      method: 'GET' | 'POST' | 'DELETE',
      expectedUrl: string,
      body?: unknown,
    ): void {
      expect(fetchImplementation).toHaveBeenCalledOnce();

      const [input, init] = fetchImplementation.mock.calls[0] ?? [];

      expect(input).toBe(expectedUrl);
      expect(init?.method).toBe(method);

      const headers = new Headers(init?.headers);

      expect(headers.get('Accept')).toBe('application/json');
      expect(headers.get('Token')).toBe(environment + '-token');
      expect(headers.get('Nif')).toBe('00000014Z');

      if (body === undefined) {
        expect(init?.body).toBeUndefined();
        expect(headers.has('Content-Type')).toBe(false);
      } else {
        expect(init?.body).toBe(JSON.stringify(body));
        expect(headers.get('Content-Type')).toBe('application/json');
      }
    }

    it('lists received invoice records without filters', async (): Promise<void> => {
      const apiResponse = {
        result: 'OK',
        return: [RECORD],
        msg: null,
      };

      const { client, fetchImplementation } = createClient(apiResponse);

      const response = await client.sii.receivedInvoices.list();

      expect(response).toEqual(apiResponse);
      expect(response.return).toHaveLength(1);
      expect(response.return[0]?.libro).toBe('recibidas');
      expect(response.return[0]?.territorio).toBe('GIPUZKOA');
      expect(response.return[0]?.nif_emisor).toBe('B01000012');
      expect(response.return[0]?.nombre_emisor).toBe(
        'Proveedor de ejemplo S.L.',
      );

      expectRequest(fetchImplementation, 'GET', baseUrl + 'sii-recibidas/');
    });

    it('preserves structured errors and warnings in received invoice records', async (): Promise<void> => {
      const record: TicketBaiWsSiiReceivedInvoiceRecord = {
        ...RECORD,
        estado: 'INCORRECTO',
        csv: '',
        errores: [
          {
            codigo: '1104',
            descripcion: 'Invalid invoice identifier',
          },
        ],
        avisos: [
          {
            codigo: 'EXAMPLE-WARNING',
            descripcion: 'Example warning',
            additional_field: true,
          },
        ],
      };

      const { client, fetchImplementation } = createClient({
        result: 'OK',
        return: [record],
        msg: null,
      });

      const response = await client.sii.receivedInvoices.list({
        estado: 'INCORRECTO',
      });

      expect(response.return[0]).toEqual(record);
      expect(response.return[0]?.csv).toBe('');
      expect(response.return[0]?.errores[0]?.codigo).toBe('1104');
      expect(response.return[0]?.errores[0]?.descripcion).toBe(
        'Invalid invoice identifier',
      );
      expect(response.return[0]?.avisos[0]?.['additional_field']).toBe(true);

      expectRequest(
        fetchImplementation,
        'GET',
        baseUrl + 'sii-recibidas/?estado=INCORRECTO',
      );
    });

    it('serializes all supported query filters', async (): Promise<void> => {
      const filters: TicketBaiWsListSiiReceivedInvoicesRequest = {
        serie: 'A',
        numero: '2026-0715',
        factura: 'A2026-0715',
        estado: 'CORRECTO',
        desde: '01/11/2026',
        hasta: '30/11/2026',
        limite: 100,
        offset: 200,
        nif_emisor: 'B01000012',
      };

      const { client, fetchImplementation } = createClient({
        result: 'OK',
        return: [RECORD],
        msg: null,
      });

      await client.sii.receivedInvoices.list(filters);

      expectRequest(
        fetchImplementation,
        'GET',
        baseUrl +
          'sii-recibidas/' +
          '?serie=A' +
          '&numero=2026-0715' +
          '&factura=A2026-0715' +
          '&estado=CORRECTO' +
          '&desde=01%2F11%2F2026' +
          '&hasta=30%2F11%2F2026' +
          '&limite=100' +
          '&offset=200' +
          '&nif_emisor=B01000012',
      );
    });

    it('supports pagination starting at offset zero', async (): Promise<void> => {
      const filters: TicketBaiWsListSiiReceivedInvoicesRequest = {
        limite: 50,
        offset: 0,
      };

      const apiResponse = {
        result: 'OK',
        return: [RECORD],
        msg: null,
      };

      const { client, fetchImplementation } = createClient(apiResponse);

      const response = await client.sii.receivedInvoices.list(filters);

      expect(response).toEqual(apiResponse);

      expectRequest(
        fetchImplementation,
        'GET',
        baseUrl + 'sii-recibidas/?limite=50&offset=0',
      );
    });

    it.each([{ sincrono: true }, { sincrono: false }, { sincrono: undefined }])(
      'submits received invoices with sincrono=$sincrono',
      async ({ sincrono }): Promise<void> => {
        const request: TicketBaiWsSubmitSiiReceivedInvoicesRequest = {
          ...(sincrono === undefined ? {} : { sincrono }),
          facturas: [INVOICE],
        };

        const apiResponse = {
          result: 'OK',
          return: [
            {
              serie: INVOICE.serie,
              num_factura: INVOICE.num_factura,
              nif: INVOICE.nif,
              result: 'OK',
              id: 845,
              operacion: 'alta',
              errores: [],
              avisos: [],
              ...(sincrono === true
                ? {
                    estado: 'CORRECTO',
                    csv: 'EXAMPLE-CSV',
                  }
                : {}),
            },
          ],
          msg: null,
        };

        const { client, fetchImplementation } = createClient(apiResponse);

        const response = await client.sii.receivedInvoices.submit(request);

        expect(response).toEqual(apiResponse);
        expect(response.return[0]?.result).toBe('OK');

        expectRequest(
          fetchImplementation,
          'POST',
          baseUrl + 'sii-recibidas/',
          request,
        );
      },
    );

    it('submits received invoices using the importe alias without a surcharge rate', async (): Promise<void> => {
      const invoice: TicketBaiWsSiiReceivedInvoice = {
        ...INVOICE,
        bases: [
          {
            importe: 100,
            tipo_iva: 21,
          },
        ],
      };

      const request: TicketBaiWsSubmitSiiReceivedInvoicesRequest = {
        facturas: [invoice],
      };

      const apiResponse = {
        result: 'OK',
        return: [
          {
            serie: 'A',
            num_factura: invoice.num_factura,
            nif: invoice.nif,
            result: 'OK',
            id: 845,
            operacion: 'alta',
            errores: [],
            avisos: [],
          },
        ],
        msg: null,
      };

      const { client, fetchImplementation } = createClient(apiResponse);

      const response = await client.sii.receivedInvoices.submit(request);

      expect(response).toEqual(apiResponse);

      expectRequest(
        fetchImplementation,
        'POST',
        baseUrl + 'sii-recibidas/',
        request,
      );
    });

    it('submits received invoices with rectification references', async (): Promise<void> => {
      const invoice: TicketBaiWsSiiReceivedInvoice = {
        ...INVOICE,
        num_factura: '2026-0716',
        rectificativa: true,
        serie_factura_rectificada: 'A',
        num_factura_rectificada: INVOICE.num_factura,
        fecha_rectificada: INVOICE.fecha,
        clave_rectificativa: 'R1',
        tipo_rectificativa: 'I',
        importe_total: -12.1,
        bases: [
          {
            base_imponible: -10,
            tipo_iva: 21,
          },
        ],
      };

      const request: TicketBaiWsSubmitSiiReceivedInvoicesRequest = {
        sincrono: true,
        facturas: [invoice],
      };

      const apiResponse = {
        result: 'OK',
        return: [
          {
            serie: 'A',
            num_factura: invoice.num_factura,
            nif: invoice.nif,
            result: 'OK',
            id: 846,
            operacion: 'alta',
            estado: 'CORRECTO',
            csv: 'EXAMPLE-CSV',
            errores: [],
            avisos: [],
          },
        ],
        msg: null,
      };

      const { client, fetchImplementation } = createClient(apiResponse);

      const response = await client.sii.receivedInvoices.submit(request);

      expect(response).toEqual(apiResponse);

      expectRequest(
        fetchImplementation,
        'POST',
        baseUrl + 'sii-recibidas/',
        request,
      );
    });

    it('preserves individual errors in a PARTIAL batch response', async (): Promise<void> => {
      const secondInvoice: TicketBaiWsSiiReceivedInvoice = {
        ...INVOICE,
        num_factura: '2026-0716',
      };

      const request: TicketBaiWsSubmitSiiReceivedInvoicesRequest = {
        facturas: [INVOICE, secondInvoice],
      };

      const apiResponse = {
        result: 'PARTIAL',
        return: [
          {
            serie: 'A',
            num_factura: INVOICE.num_factura,
            nif: INVOICE.nif,
            result: 'OK',
            id: 845,
            operacion: 'alta',
            errores: [],
            avisos: [],
          },
          {
            serie: 'A',
            num_factura: secondInvoice.num_factura,
            nif: secondInvoice.nif,
            result: 'ERROR',
            id: null,
            operacion: null,
            errores: [
              {
                codigo: 'DATOS',
                descripcion: 'Invalid invoice data',
              },
            ],
            avisos: [],
          },
        ],
        msg: '1 invoice(s) with errors',
      };

      const { client, fetchImplementation } = createClient(apiResponse);

      const response = await client.sii.receivedInvoices.submit(request);

      expect(response).toEqual(apiResponse);
      expect(response.result).toBe('PARTIAL');
      expect(response.return).toHaveLength(2);
      expect(response.return[0]?.result).toBe('OK');
      expect(response.return[1]?.result).toBe('ERROR');
      expect(response.return[1]?.id).toBeNull();
      expect(response.return[1]?.operacion).toBeNull();
      expect(response.return[1]?.errores).toHaveLength(1);

      expectRequest(
        fetchImplementation,
        'POST',
        baseUrl + 'sii-recibidas/',
        request,
      );
    });

    it.each([{ sincrono: true }, { sincrono: false }, { sincrono: undefined }])(
      'cancels received invoices with sincrono=$sincrono',
      async ({ sincrono }): Promise<void> => {
        const request: TicketBaiWsCancelSiiReceivedInvoicesRequest = {
          ...(sincrono === undefined ? {} : { sincrono }),
          facturas: [CANCEL_INVOICE],
        };

        const apiResponse = {
          result: 'OK',
          return: [
            {
              serie: 'A',
              num_factura: CANCEL_INVOICE.num_factura,
              nif: CANCEL_INVOICE.nif,
              result: 'OK',
              id: 901,
              operacion: 'baja',
              errores: [],
              ...(sincrono === true
                ? {
                    estado: 'CORRECTO',
                    csv: 'EXAMPLE-CSV',
                  }
                : {}),
            },
          ],
          msg: null,
        };

        const { client, fetchImplementation } = createClient(apiResponse);

        const response = await client.sii.receivedInvoices.cancel(request);

        expect(response).toEqual(apiResponse);
        expect(response.return[0]?.result).toBe('OK');

        expectRequest(
          fetchImplementation,
          'DELETE',
          baseUrl + 'sii-recibidas/',
          request,
        );
      },
    );

    it.each([846, null])(
      'preserves discarded cancellation results with id=%s',
      async (id: number | null): Promise<void> => {
        const request: TicketBaiWsCancelSiiReceivedInvoicesRequest = {
          facturas: [CANCEL_INVOICE],
        };

        const apiResponse = {
          result: 'OK',
          return: [
            {
              serie: 'A',
              num_factura: CANCEL_INVOICE.num_factura,
              nif: CANCEL_INVOICE.nif,
              result: 'OK',
              id,
              operacion: 'descartada',
              errores: [],
            },
          ],
          msg: null,
        };

        const { client, fetchImplementation } = createClient(apiResponse);

        const response = await client.sii.receivedInvoices.cancel(request);

        expect(response).toEqual(apiResponse);
        expect(response.return[0]?.operacion).toBe('descartada');
        expect(response.return[0]?.id).toBe(id);
        expect(response.return[0]?.estado).toBeUndefined();
        expect(response.return[0]?.csv).toBeUndefined();

        expectRequest(
          fetchImplementation,
          'DELETE',
          baseUrl + 'sii-recibidas/',
          request,
        );
      },
    );

    it('preserves partial cancellation results', async (): Promise<void> => {
      const secondInvoice: TicketBaiWsCancelSiiReceivedInvoice = {
        ...CANCEL_INVOICE,
        num_factura: '2026-0799',
      };

      const request: TicketBaiWsCancelSiiReceivedInvoicesRequest = {
        facturas: [CANCEL_INVOICE, secondInvoice],
      };

      const apiResponse = {
        result: 'PARTIAL',
        return: [
          {
            serie: 'A',
            num_factura: CANCEL_INVOICE.num_factura,
            nif: CANCEL_INVOICE.nif,
            result: 'OK',
            id: 901,
            operacion: 'baja',
            errores: [],
          },
          {
            serie: 'A',
            num_factura: secondInvoice.num_factura,
            nif: secondInvoice.nif,
            result: 'ERROR',
            id: null,
            operacion: 'baja',
            errores: [
              {
                codigo: 'NO_EXISTE',
                descripcion: 'Invoice not found',
              },
            ],
          },
        ],
        msg: '1 invoice(s) with errors',
      };

      const { client, fetchImplementation } = createClient(apiResponse);

      const response = await client.sii.receivedInvoices.cancel(request);

      expect(response).toEqual(apiResponse);
      expect(response.result).toBe('PARTIAL');
      expect(response.return[0]?.result).toBe('OK');
      expect(response.return[1]?.result).toBe('ERROR');

      expectRequest(
        fetchImplementation,
        'DELETE',
        baseUrl + 'sii-recibidas/',
        request,
      );
    });

    it('preserves individual invoice errors when the general result is ERROR', async (): Promise<void> => {
      const request: TicketBaiWsSubmitSiiReceivedInvoicesRequest = {
        facturas: [INVOICE],
      };

      const apiResponse = {
        result: 'ERROR',
        return: [
          {
            serie: 'A',
            num_factura: INVOICE.num_factura,
            nif: INVOICE.nif,
            result: 'ERROR',
            id: null,
            operacion: null,
            errores: [
              {
                codigo: 'DATOS',
                descripcion: 'Invalid invoice data',
              },
            ],
            avisos: [],
          },
        ],
        msg: '1 invoice(s) with errors',
      };

      const { client, fetchImplementation } = createClient(apiResponse);

      try {
        await client.sii.receivedInvoices.submit(request);

        expect.unreachable();
      } catch (error: unknown) {
        expect(error).toBeInstanceOf(TicketBaiWsApiError);

        if (error instanceof TicketBaiWsApiError) {
          expect(error.apiResponse).toEqual(apiResponse);
          expect(error.apiResponse.return).toEqual(apiResponse.return);
        }
      }

      expectRequest(
        fetchImplementation,
        'POST',
        baseUrl + 'sii-recibidas/',
        request,
      );
    });

    it('throws an API error when the general submission result is ERROR', async (): Promise<void> => {
      const request: TicketBaiWsSubmitSiiReceivedInvoicesRequest = {
        facturas: [INVOICE],
      };

      const apiResponse = {
        result: 'ERROR',
        return: null,
        msg: 'SII is not enabled for this company',
      };

      const { client, fetchImplementation } = createClient(apiResponse);

      await expect(
        client.sii.receivedInvoices.submit(request),
      ).rejects.toBeInstanceOf(TicketBaiWsApiError);

      expectRequest(
        fetchImplementation,
        'POST',
        baseUrl + 'sii-recibidas/',
        request,
      );
    });

    it('rejects unexpected general PENDING responses', async (): Promise<void> => {
      const request: TicketBaiWsCancelSiiReceivedInvoicesRequest = {
        facturas: [CANCEL_INVOICE],
      };

      const { client, fetchImplementation } = createClient({
        result: 'PENDING',
        return: [],
        msg: null,
      });

      await expect(
        client.sii.receivedInvoices.cancel(request),
      ).rejects.toBeInstanceOf(TicketBaiWsResponseError);

      expectRequest(
        fetchImplementation,
        'DELETE',
        baseUrl + 'sii-recibidas/',
        request,
      );
    });
  },
);

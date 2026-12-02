import { describe, expect, expectTypeOf, it } from 'vitest';
import type {
  TicketBaiWsInvoiceStatusWebhookNotification,
  TicketBaiWsSiiBook,
  TicketBaiWsSiiError,
  TicketBaiWsSiiOperation,
  TicketBaiWsSiiSentWebhookNotification,
  TicketBaiWsSiiTerritory,
  TicketBaiWsSiiWebhookStatus,
  TicketBaiWsSpfeReceivedWebhookNotification,
  TicketBaiWsSpfeSentWebhookNotification,
  TicketBaiWsSpfeStatusWebhookNotification,
  TicketBaiWsWebhookEvent,
  TicketBaiWsWebhookNotification,
  TicketBaiWsWebhookNotificationByEvent,
  TicketBaiWsWebhookNotificationHeaders,
  TicketBaiWsWebhookSiiError,
  TicketBaiWsWebhookSpfeError,
} from '../../src/index.js';

const receivedNotification: TicketBaiWsSpfeReceivedWebhookNotification = {
  codigo_webhook: 'hook-01',
  nif: 'B89670855',
  evento: 'spfe_recibida',
  id: 57,
  factura: 'F2026-0153',
  fecha_factura: '03/11/2026',
  tipo_factura: '380',
  copia: false,
  nif_emisor: 'B01000012',
  nombre_emisor: 'Empresa de ejemplo S.L.',
  base: 250,
  cuota: 52.5,
  total: 302.5,
  vencimiento: '03/12/2026',
  estado: 'pendiente',
  localizador: '0000000000000000000000',
  fecha_descarga: '04/11/2026 10:05:12',
};

const siiNotification: TicketBaiWsSiiSentWebhookNotification = {
  codigo_webhook: 'hook-01',
  nif: 'B01000012',
  evento: 'sii_envio',
  serie: 'A',
  numero: '2026000245',
  fecha_emision: '24/11/2026',
  libro: 'emitidas',
  territorio: 'AEAT',
  nif_emisor: '',
  operacion: 'alta',
  estado: 'OK',
  csv: 'EXAMPLE-CSV',
  errores: [],
};

const siiReceivedNotification: TicketBaiWsSiiSentWebhookNotification = {
  codigo_webhook: 'hook-01',
  nif: 'B01000012',
  evento: 'sii_envio',
  serie: 'A',
  numero: '2026-0717',
  fecha_emision: '20/11/2026',
  libro: 'recibidas',
  territorio: 'GIPUZKOA',
  nif_emisor: 'B01000017',
  operacion: 'alta',
  estado: 'ERROR',
  csv: '',
  errores: [
    {
      codigo: '1104',
      descripcion: 'Valor del campo NumSerieFacturaEmisor no es válido',
    },
  ],
};

describe('TicketBaiWS webhook notification models', (): void => {
  it('represents a TicketBAI status notification with evento', (): void => {
    const notification = {
      codigo_webhook: 'hook-01',
      nif: 'B01000012',
      evento: 'cambio_estado',
      serie: 'A',
      numero: '2026000245',
      fecha_emision: '10/11/2026',
      estado: 'OK',
      avisos: '',
    } satisfies TicketBaiWsInvoiceStatusWebhookNotification;

    expect(notification.evento).toBe('cambio_estado');
    expect(notification.estado).toBe('OK');
    expect(notification.numero).toBe('2026000245');

    expectTypeOf(notification).toExtend<TicketBaiWsWebhookNotification>();
  });

  it('supports nullable TicketBAI warnings', (): void => {
    const notification: TicketBaiWsInvoiceStatusWebhookNotification = {
      codigo_webhook: 'hook-01',
      nif: 'B01000012',
      evento: 'cambio_estado',
      serie: 'A',
      numero: '2026000245',
      fecha_emision: '10/11/2026',
      estado: 'OK',
      avisos: null,
    };

    expect(notification.avisos).toBeNull();
  });

  it('represents a successful SPFE invoice submission', (): void => {
    const notification = {
      codigo_webhook: 'hook-01',
      nif: 'B01000012',
      evento: 'spfe_envio',
      serie: 'A',
      numero: '2026000245',
      fecha_emision: '10/11/2026',
      nif_cliente: 'B89670855',
      tipo: 'alta',
      estado: 'OK',
      errores: [],
      localizador: '0000000000000000000000',
    } satisfies TicketBaiWsSpfeSentWebhookNotification;

    expect(notification.evento).toBe('spfe_envio');
    expect(notification.estado).toBe('OK');
    expect(notification.errores).toEqual([]);

    expectTypeOf(notification).toExtend<TicketBaiWsWebhookNotification>();
  });

  it('represents structured SPFE submission errors', (): void => {
    const error: TicketBaiWsWebhookSpfeError = {
      codigo: 'E01',
      descripcion: 'Invoice rejected',
    };

    const notification: TicketBaiWsSpfeSentWebhookNotification = {
      codigo_webhook: 'hook-01',
      nif: 'B01000012',
      evento: 'spfe_envio',
      serie: 'A',
      numero: '2026000245',
      fecha_emision: '10/11/2026',
      nif_cliente: 'B89670855',
      tipo: 'alta',
      estado: 'ERROR',
      errores: [error],
      localizador: '',
    };

    expect(notification.errores).toEqual([error]);
    expect(notification.estado).toBe('ERROR');
  });

  it('represents a reported SPFE payment status', (): void => {
    const notification = {
      codigo_webhook: 'hook-01',
      nif: 'B01000012',
      evento: 'spfe_estado',
      id: 128,
      estado: 'pago',
      baja: false,
      factura: 'F2026-0153',
      fecha_factura: '03/11/2026',
      nif_emisor: 'B01000012',
      fecha: '10/11/2026',
      vencimiento: '03/12/2026',
      result: 'OK',
      errores: [],
    } satisfies TicketBaiWsSpfeStatusWebhookNotification;

    expect(notification.estado).toBe('pago');
    expect(notification.baja).toBe(false);
    expect(notification.result).toBe('OK');

    expectTypeOf(notification).toExtend<TicketBaiWsWebhookNotification>();
  });

  it('supports cancellation and nullable dates in SPFE statuses', (): void => {
    const notification: TicketBaiWsSpfeStatusWebhookNotification = {
      codigo_webhook: 'hook-01',
      nif: 'B01000012',
      evento: 'spfe_estado',
      id: 128,
      estado: 'impago',
      baja: true,
      factura: 'F2026-0153',
      fecha_factura: '03/11/2026',
      nif_emisor: 'B01000012',
      fecha: null,
      vencimiento: null,
      result: 'PENDING',
      errores: [],
    };

    expect(notification.baja).toBe(true);
    expect(notification.fecha).toBeNull();
    expect(notification.vencimiento).toBeNull();
    expect(notification.result).toBe('PENDING');
  });

  it('represents an invoice received through SPFE', (): void => {
    expect(receivedNotification.evento).toBe('spfe_recibida');
    expect(receivedNotification.estado).toBe('pendiente');
    expect(receivedNotification.total).toBe(302.5);
    expect(receivedNotification.tipo_factura).toBe('380');

    expectTypeOf(
      receivedNotification,
    ).toExtend<TicketBaiWsWebhookNotification>();
  });

  it('supports nullable received-invoice dates', (): void => {
    const notification: TicketBaiWsSpfeReceivedWebhookNotification = {
      ...receivedNotification,
      vencimiento: null,
      fecha_descarga: null,
    };

    expect(notification.vencimiento).toBeNull();
    expect(notification.fecha_descarga).toBeNull();
  });

  it.each([
    {
      estado: 'OK' as const,
      csv: 'EXAMPLE-CSV',
      errores: [],
    },
    {
      estado: 'ACEPTADO_CON_ERRORES' as const,
      csv: 'EXAMPLE-CSV',
      errores: [
        {
          codigo: 'EXAMPLE-WARNING',
          descripcion: 'Example tax authority warning',
        },
      ],
    },
    {
      estado: 'ERROR' as const,
      csv: '',
      errores: [
        {
          codigo: '1104',
          descripcion: 'Invalid invoice identifier',
        },
      ],
    },
  ])(
    'represents an SII notification with status $estado',
    ({ estado, csv, errores }): void => {
      const notification: TicketBaiWsSiiSentWebhookNotification = {
        ...siiNotification,
        estado,
        csv,
        errores,
      };

      expect(notification.evento).toBe('sii_envio');
      expect(notification.estado).toBe(estado);
      expect(notification.libro).toBe('emitidas');
      expect(notification.territorio).toBe('AEAT');
      expect(notification.nif_emisor).toBe('');
      expect(notification.csv).toBe(csv);
      expect(notification.errores).toEqual(errores);

      expectTypeOf(notification).toExtend<TicketBaiWsWebhookNotification>();
    },
  );

  it('represents structured SII submission errors', (): void => {
    const error: TicketBaiWsWebhookSiiError = {
      codigo: '1104',
      descripcion: 'Invalid invoice identifier',
    };

    const notification: TicketBaiWsSiiSentWebhookNotification = {
      ...siiNotification,
      estado: 'ERROR',
      csv: '',
      errores: [error],
    };

    expect(notification.estado).toBe('ERROR');
    expect(notification.csv).toBe('');
    expect(notification.errores).toEqual([error]);

    expectTypeOf<TicketBaiWsWebhookSiiError>().toEqualTypeOf<TicketBaiWsSiiError>();
  });

  it('supports all documented SII webhook operations', (): void => {
    const notifications = [
      {
        ...siiNotification,
        operacion: 'alta',
      },
      {
        ...siiNotification,
        operacion: 'modificacion',
      },
      {
        ...siiNotification,
        operacion: 'baja',
      },
    ] satisfies readonly TicketBaiWsSiiSentWebhookNotification[];

    expect(notifications.map((notification) => notification.operacion)).toEqual(
      ['alta', 'modificacion', 'baja'],
    );
  });

  it('represents SII received invoice notifications', (): void => {
    expect(siiReceivedNotification.evento).toBe('sii_envio');
    expect(siiReceivedNotification.libro).toBe('recibidas');
    expect(siiReceivedNotification.territorio).toBe('GIPUZKOA');
    expect(siiReceivedNotification.nif_emisor).toBe('B01000017');
    expect(siiReceivedNotification.estado).toBe('ERROR');
    expect(siiReceivedNotification.csv).toBe('');

    expect(siiReceivedNotification.errores).toHaveLength(1);
    expect(siiReceivedNotification.errores[0]?.codigo).toBe('1104');

    expectTypeOf(
      siiReceivedNotification,
    ).toExtend<TicketBaiWsWebhookNotification>();
  });

  it.each(['AEAT', 'ARABA', 'GIPUZKOA'] as const)(
    'supports SII received invoice notifications for %s',
    (territorio: TicketBaiWsSiiTerritory): void => {
      const notification: TicketBaiWsSiiSentWebhookNotification = {
        ...siiReceivedNotification,
        territorio,
      };

      expect(notification.libro).toBe('recibidas');
      expect(notification.territorio).toBe(territorio);
      expect(notification.nif_emisor).toBe('B01000017');
    },
  );

  it('narrows SII notifications using the evento discriminant', (): void => {
    function checkNotification(
      notification: TicketBaiWsWebhookNotification,
    ): void {
      if (notification.evento !== 'sii_envio') {
        throw new Error('Expected an SII notification.');
      }

      expectTypeOf(
        notification,
      ).toEqualTypeOf<TicketBaiWsSiiSentWebhookNotification>();

      expectTypeOf(
        notification.estado,
      ).toEqualTypeOf<TicketBaiWsSiiWebhookStatus>();

      expectTypeOf(notification.libro).toEqualTypeOf<TicketBaiWsSiiBook>();

      expectTypeOf(
        notification.territorio,
      ).toEqualTypeOf<TicketBaiWsSiiTerritory>();

      expectTypeOf(
        notification.operacion,
      ).toEqualTypeOf<TicketBaiWsSiiOperation>();

      expectTypeOf(notification.nif_emisor).toEqualTypeOf<string>();

      expectTypeOf(notification.csv).toEqualTypeOf<string>();

      expectTypeOf(notification.errores).toEqualTypeOf<
        readonly TicketBaiWsSiiError[]
      >();

      expect(notification.operacion).toBe('alta');

      if (notification.libro === 'emitidas') {
        expect(notification.nif_emisor).toBe('');
        expect(notification.csv).toBe('EXAMPLE-CSV');
      } else {
        expect(notification.nif_emisor).toBe('B01000017');
        expect(notification.csv).toBe('');
      }
    }

    checkNotification(siiNotification);
    checkNotification(siiReceivedNotification);
  });

  it('supports SII notification headers', (): void => {
    const headers: TicketBaiWsWebhookNotificationHeaders = {
      'X-TbaiWs-Id': 'hook-01',
      'X-TbaiWs-Environment': 'real',
      'X-TbaiWs-Topic': 'sii_envio',
      'X-Tbaiws-Hmac-Sha256': 'mock-base64-signature',
    };

    expect(headers['X-TbaiWs-Topic']).toBe('sii_envio');
  });

  it('models the notification headers', (): void => {
    const headers: TicketBaiWsWebhookNotificationHeaders = {
      'X-TbaiWs-Id': 'hook-01',
      'X-TbaiWs-Environment': 'test',
      'X-TbaiWs-Topic': 'spfe_estado',
      'X-Tbaiws-Hmac-Sha256': 'mock-base64-signature',
    };

    expect(headers['X-TbaiWs-Id']).toBe('hook-01');
    expect(headers['X-TbaiWs-Environment']).toBe('test');
    expect(headers['X-TbaiWs-Topic']).toBe('spfe_estado');
  });

  it('allows the signature header to be absent', (): void => {
    const headers: TicketBaiWsWebhookNotificationHeaders = {
      'X-TbaiWs-Id': 'hook-01',
      'X-TbaiWs-Environment': 'real',
      'X-TbaiWs-Topic': 'cambio_estado',
    };

    expect(headers['X-Tbaiws-Hmac-Sha256']).toBeUndefined();
  });

  it('maps each event to its corresponding payload', (): void => {
    expectTypeOf<
      TicketBaiWsWebhookNotificationByEvent['cambio_estado']
    >().toEqualTypeOf<TicketBaiWsInvoiceStatusWebhookNotification>();

    expectTypeOf<
      TicketBaiWsWebhookNotificationByEvent['spfe_envio']
    >().toEqualTypeOf<TicketBaiWsSpfeSentWebhookNotification>();

    expectTypeOf<
      TicketBaiWsWebhookNotificationByEvent['spfe_estado']
    >().toEqualTypeOf<TicketBaiWsSpfeStatusWebhookNotification>();

    expectTypeOf<
      TicketBaiWsWebhookNotificationByEvent['spfe_recibida']
    >().toEqualTypeOf<TicketBaiWsSpfeReceivedWebhookNotification>();

    expectTypeOf<
      TicketBaiWsWebhookNotificationByEvent['sii_envio']
    >().toEqualTypeOf<TicketBaiWsSiiSentWebhookNotification>();

    expectTypeOf<
      keyof TicketBaiWsWebhookNotificationByEvent
    >().toEqualTypeOf<TicketBaiWsWebhookEvent>();
  });

  it('uses evento as the TypeScript discriminant', (): void => {
    const notification: TicketBaiWsWebhookNotification = receivedNotification;

    if (notification.evento === 'spfe_recibida') {
      expectTypeOf(
        notification,
      ).toEqualTypeOf<TicketBaiWsSpfeReceivedWebhookNotification>();
      expect(notification.factura).toBe('F2026-0153');
    }
  });
});

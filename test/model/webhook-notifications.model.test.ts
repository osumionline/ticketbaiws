import { describe, expect, expectTypeOf, it } from 'vitest';
import type {
  TicketBaiWsInvoiceStatusWebhookNotification,
  TicketBaiWsSiiSentWebhookNotification,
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

// Illustrative fixture based on the declared SII webhook
// properties. The official example remains inconsistent.
const siiNotification: TicketBaiWsSiiSentWebhookNotification = {
  codigo_webhook: 'hook-01',
  nif: 'B01000012',
  evento: 'sii_envio',
  serie: 'A',
  numero: '2026000245',
  fecha_emision: '24/11/2026',
  estado: 'OK',
  libro: 'emitidas',
  operacion: 'alta',
  csv: 'EXAMPLE-CSV',
  errores: [],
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

  it.each(['OK', 'ACEPTADO_CON_ERRORES', 'ERROR'] as const)(
    'represents an SII notification with status %s',
    (estado: TicketBaiWsSiiWebhookStatus): void => {
      const notification: TicketBaiWsSiiSentWebhookNotification = {
        ...siiNotification,
        estado,
      };

      expect(notification.evento).toBe('sii_envio');
      expect(notification.estado).toBe(estado);
      expect(notification.libro).toBe('emitidas');

      expectTypeOf(notification).toExtend<TicketBaiWsWebhookNotification>();
    },
  );

  it('represents structured SII submission errors', (): void => {
    const error: TicketBaiWsWebhookSiiError = {
      codigo: 'EXAMPLE',
      descripcion: 'Example invoice error',
    };

    const notification: TicketBaiWsSiiSentWebhookNotification = {
      ...siiNotification,
      estado: 'ERROR',
      csv: null,
      errores: [error],
    };

    expect(notification.estado).toBe('ERROR');
    expect(notification.csv).toBeNull();
    expect(notification.errores).toEqual([error]);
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

  it('supports SII notifications without unconfirmed optional fields', (): void => {
    const notification: TicketBaiWsSiiSentWebhookNotification = {
      codigo_webhook: 'hook-01',
      nif: 'B01000012',
      evento: 'sii_envio',
      serie: 'A',
      numero: '2026000245',
      fecha_emision: '24/11/2026',
      estado: 'OK',
    };

    expect(notification.errores).toBeUndefined();
    expect(notification.libro).toBeUndefined();
    expect(notification.operacion).toBeUndefined();
    expect(notification.csv).toBeUndefined();
  });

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

      expect(notification.csv).toBe('EXAMPLE-CSV');
      expect(notification.operacion).toBe('alta');
    }

    checkNotification(siiNotification);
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

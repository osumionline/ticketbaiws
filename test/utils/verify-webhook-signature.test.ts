import { afterEach, describe, expect, it, vi } from 'vitest';

import {
  TicketBaiWsConfigurationError,
  verifyWebhookSignature,
} from '../../src/index.js';

const SECRET = 'key';

const BODY = 'The quick brown fox jumps over the lazy dog';

const SIGNATURE = '97yD9DBThCSxMpjmqm+xQ+9NWaFJRhdZl0edvC0aPNg=';

describe('verifyWebhookSignature', (): void => {
  afterEach((): void => {
    vi.unstubAllGlobals();
  });

  it('accepts a valid HMAC-SHA256 signature', async (): Promise<void> => {
    await expect(verifyWebhookSignature(BODY, SIGNATURE, SECRET)).resolves.toBe(
      true,
    );
  });

  it('accepts the original body as bytes', async (): Promise<void> => {
    const body: Uint8Array = new TextEncoder().encode(BODY);

    await expect(verifyWebhookSignature(body, SIGNATURE, SECRET)).resolves.toBe(
      true,
    );
  });

  it('accepts an empty body with a valid signature', async (): Promise<void> => {
    await expect(
      verifyWebhookSignature(
        '',
        'XV0TlWPJW1lnub2ajJsjOp3ttFByeUzSMtwbdIMmB9A=',
        SECRET,
      ),
    ).resolves.toBe(true);
  });

  it('rejects a modified body', async (): Promise<void> => {
    await expect(
      verifyWebhookSignature(`${BODY}.`, SIGNATURE, SECRET),
    ).resolves.toBe(false);
  });

  it('rejects an incorrect secret', async (): Promise<void> => {
    await expect(
      verifyWebhookSignature(BODY, SIGNATURE, 'incorrect-secret'),
    ).resolves.toBe(false);
  });

  it('rejects an incorrect but well-formed signature', async (): Promise<void> => {
    const signature = `A${SIGNATURE.slice(1)}`;

    await expect(verifyWebhookSignature(BODY, signature, SECRET)).resolves.toBe(
      false,
    );
  });

  it('rejects an empty secret', async (): Promise<void> => {
    await expect(verifyWebhookSignature(BODY, SIGNATURE, '')).resolves.toBe(
      false,
    );
  });

  it.each([undefined, null, ''])(
    'rejects a missing or empty signature: %s',
    async (signature: string | null | undefined): Promise<void> => {
      await expect(
        verifyWebhookSignature(BODY, signature, SECRET),
      ).resolves.toBe(false);
    },
  );

  it.each([
    'invalid-signature',
    '!',
    SIGNATURE.slice(0, -1),
    `${SIGNATURE}=`,
    `${SIGNATURE}\n`,
    ` ${SIGNATURE}`,
    `!${SIGNATURE.slice(1)}`,
    SIGNATURE.replace('+', '-'),
    SIGNATURE.replace('+', '_'),
    SIGNATURE.replace(/g=$/, 'h='),
    SIGNATURE.replace(/=$/, 'A'),
  ])(
    'rejects a malformed or non-canonical Base64 signature: %s',
    async (signature: string): Promise<void> => {
      await expect(
        verifyWebhookSignature(BODY, signature, SECRET),
      ).resolves.toBe(false);
    },
  );

  it('supports Unicode characters in the body and secret', async (): Promise<void> => {
    const body = '{ "evento": "cambio_estado", "nombre": "Iñaki" }\n';

    const secret = 'secret-ñ';

    const signature = 'EmwiJlKC/KRV2IhgcLtUMyr0GUE4txdB34DDMWjSeRo=';

    await expect(verifyWebhookSignature(body, signature, secret)).resolves.toBe(
      true,
    );
  });

  it('preserves the exact formatting of the JSON body', async (): Promise<void> => {
    const body = '{ "evento": "cambio_estado", "nombre": "Iñaki" }\n';

    const secret = 'secret-ñ';

    const signature = 'EmwiJlKC/KRV2IhgcLtUMyr0GUE4txdB34DDMWjSeRo=';

    const serializedBody: string = JSON.stringify(JSON.parse(body));

    await expect(verifyWebhookSignature(body, signature, secret)).resolves.toBe(
      true,
    );

    await expect(
      verifyWebhookSignature(serializedBody, signature, secret),
    ).resolves.toBe(false);
  });

  it('throws a configuration error when WebCrypto is unavailable', async (): Promise<void> => {
    vi.stubGlobal('crypto', undefined);

    await expect(
      verifyWebhookSignature(BODY, SIGNATURE, SECRET),
    ).rejects.toThrow(TicketBaiWsConfigurationError);
  });

  it('throws a configuration error when SubtleCrypto is unavailable', async (): Promise<void> => {
    vi.stubGlobal('crypto', {});

    await expect(
      verifyWebhookSignature(BODY, SIGNATURE, SECRET),
    ).rejects.toThrow(
      'WebCrypto is required to verify TicketBaiWS webhook signatures.',
    );
  });
});

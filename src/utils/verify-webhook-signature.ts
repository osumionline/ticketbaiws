import TicketBaiWsConfigurationError from '../errors/ticketbaiws-configuration-error.js';

/**
 * Verifies the HMAC-SHA256 signature of a TicketBaiWS webhook.
 *
 * The signature must be the Base64-encoded value received in the
 * X-Tbaiws-Hmac-Sha256 HTTP header.
 *
 * The original request body must be provided without parsing,
 * normalizing or serializing it again.
 *
 * This function uses the Web Crypto API and does not require
 * any external dependencies or a TicketBaiWsClient instance.
 *
 * @param rawBody Original webhook request body as UTF-8 text or bytes.
 * @param signature Base64-encoded signature received in the HTTP header.
 * @param secret Secret configured for the webhook.
 * @returns Whether the signature is valid for the given body and secret.
 * @throws {TicketBaiWsConfigurationError} If WebCrypto is unavailable.
 */
export async function verifyWebhookSignature(
  rawBody: string | Uint8Array,
  signature: string | null | undefined,
  secret: string,
): Promise<boolean> {
  if (!signature || secret.length === 0) {
    return false;
  }

  // A SHA-256 digest contains 32 bytes and requires
  // exactly 44 characters in canonical Base64 encoding.
  if (
    signature.length !== 44 ||
    !/^[A-Za-z0-9+/]{42}[AEIMQUYcgkosw048]=$/.test(signature)
  ) {
    return false;
  }

  const subtle: SubtleCrypto | undefined = globalThis.crypto?.subtle;

  if (subtle === undefined) {
    throw new TicketBaiWsConfigurationError(
      'WebCrypto is required to verify TicketBaiWS webhook signatures.',
    );
  }

  const encoder = new TextEncoder();

  const body =
    typeof rawBody === 'string'
      ? encoder.encode(rawBody)
      : new Uint8Array(rawBody);

  const signatureBytes = Uint8Array.from(
    atob(signature),
    (character: string): number => character.charCodeAt(0),
  );

  const key: CryptoKey = await subtle.importKey(
    'raw',
    encoder.encode(secret),
    {
      name: 'HMAC',
      hash: 'SHA-256',
    },
    false,
    ['verify'],
  );

  return subtle.verify('HMAC', key, signatureBytes, body);
}

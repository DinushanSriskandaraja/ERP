const encoder = new TextEncoder();
const decoder = new TextDecoder();

function base64UrlEncode(str: string): string {
  const buffer = encoder.encode(str);
  let binString = '';
  for (let i = 0; i < buffer.length; i++) {
    binString += String.fromCharCode(buffer[i]);
  }
  return btoa(binString)
    .replace(/\+/g, '-')
    .replace(/\//g, '_')
    .replace(/=/g, '');
}

function base64UrlDecode(str: string): string {
  const base64 = str.replace(/-/g, '+').replace(/_/g, '/');
  const binString = atob(base64);
  const bytes = new Uint8Array(binString.length);
  for (let i = 0; i < binString.length; i++) {
    bytes[i] = binString.charCodeAt(i);
  }
  return decoder.decode(bytes);
}

async function getCryptoKey(secret: string): Promise<CryptoKey> {
  const keyData = encoder.encode(secret);
  return crypto.subtle.importKey(
    'raw',
    keyData,
    { name: 'HMAC', hash: 'SHA-256' },
    false,
    ['sign', 'verify']
  );
}

/**
 * Sign payload into JWT token
 */
export async function signSession(payload: any): Promise<string> {
  const secret = process.env.JWT_SECRET || 'fallback_secret_key_tribetek_erp_2026';
  const header = base64UrlEncode(JSON.stringify({ alg: 'HS256', typ: 'JWT' }));
  const data = base64UrlEncode(JSON.stringify(payload));
  const key = await getCryptoKey(secret);
  
  const signatureBuffer = await crypto.subtle.sign(
    'HMAC',
    key,
    encoder.encode(`${header}.${data}`)
  );
  
  const signatureBytes = new Uint8Array(signatureBuffer);
  let binStr = '';
  for (let i = 0; i < signatureBytes.length; i++) {
    binStr += String.fromCharCode(signatureBytes[i]);
  }
  const signature = btoa(binStr)
    .replace(/\+/g, '-')
    .replace(/\//g, '_')
    .replace(/=/g, '');
    
  return `${header}.${data}.${signature}`;
}

/**
 * Verify JWT token and return payload
 */
export async function verifySession(token: string): Promise<any | null> {
  const secret = process.env.JWT_SECRET || 'fallback_secret_key_tribetek_erp_2026';
  try {
    const parts = token.split('.');
    if (parts.length !== 3) return null;
    const [header, data, signature] = parts;
    const key = await getCryptoKey(secret);
    
    const binarySignStr = atob(signature.replace(/-/g, '+').replace(/_/g, '/'));
    const signatureBuffer = new Uint8Array(
      binarySignStr.split('').map((c) => c.charCodeAt(0))
    );
    
    const isValid = await crypto.subtle.verify(
      'HMAC',
      key,
      signatureBuffer,
      encoder.encode(`${header}.${data}`)
    );
    
    if (!isValid) return null;
    
    const payload = JSON.parse(base64UrlDecode(data));
    if (payload.exp && Date.now() > payload.exp) {
      return null;
    }
    return payload;
  } catch (err) {
    return null;
  }
}

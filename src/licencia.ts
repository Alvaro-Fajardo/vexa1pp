// Activación de VEXA Pro con clave firmada.
//
// La app solo contiene la clave PÚBLICA: sirve para comprobar que una clave
// de licencia fue firmada por el generador de Alvaro, pero no permite crear
// claves nuevas. La clave privada vive únicamente en el generador privado
// (generador-claves.html), que nunca debe publicarse ni compartirse.
//
// Formato de la clave: VEXA-XXXX-XXXX-… (base32 de Crockford)
// Contenido firmado (10 bytes): versión, plan, nº de serie (4 bytes),
// días desde 2024-01-01 (2 bytes) y marca «VX». Firma ECDSA P-256 (64 bytes).

const CLAVE_PUBLICA_JWK: JsonWebKey = {
  kty: 'EC',
  crv: 'P-256',
  x: '0EnGI7qBhgkQtt02IR_YIYSaoGb6rsA5jXzEZSnj7l4',
  y: 'j26D-qww4GRNEt85BZWXpFb_Cj-EXSyjj5W4HkVawFA',
};

const PREFIJO_FIRMA = new TextEncoder().encode('VEXA-LICENCIA-V1');
const ALFABETO = '0123456789ABCDEFGHJKMNPQRSTVWXYZ';
const BYTES_DATOS = 10;
const BYTES_FIRMA = 64;
const LARGO_CLAVE = Math.ceil(((BYTES_DATOS + BYTES_FIRMA) * 8) / 5); // 119

export interface LicenciaInfo {
  serial: string;
  fechaEmision: string; // AAAA-MM-DD
  plan: 'pro';
}

export interface LicenciaGuardada {
  clave: string;
  activadaEn: string; // ISO
  serial?: string;
  // Última vez que Supabase confirmó que esta clave pertenece a este
  // dispositivo. Sin este dato es una activación antigua, anterior al
  // servidor, y la app intenta reclamarla al actualizar.
  servidorVerificadoEn?: string; // ISO
  servidorEstado?: string;
  migracionDesde?: string; // ISO, solo para activaciones antiguas
}

function decodificarBase32(texto: string): Uint8Array | null {
  let bits = 0;
  let valor = 0;
  const bytes: number[] = [];
  for (const ch of texto) {
    const idx = ALFABETO.indexOf(ch);
    if (idx < 0) return null;
    valor = (valor << 5) | idx;
    bits += 5;
    if (bits >= 8) {
      bits -= 8;
      bytes.push((valor >> bits) & 0xff);
    }
  }
  // Los bits sobrantes del final deben ser cero (clave no alterada).
  if (bits > 0 && (valor & ((1 << bits) - 1)) !== 0) return null;
  return new Uint8Array(bytes);
}

/** Deja la clave en forma comparable: mayúsculas, sin guiones ni espacios. */
export function normalizarClave(clave: string): string {
  return clave
    .toUpperCase()
    .replace(/^VEXA-?/, '')
    .replace(/[\s-]/g, '')
    .replace(/O/g, '0')
    .replace(/[IL]/g, '1');
}

/**
 * Comprueba una clave de licencia. Devuelve sus datos si la firma es válida
 * y es una clave VEXA Pro; null si no vale. Lanza si el navegador no puede
 * verificar firmas (contexto no seguro).
 */
export async function validarClave(clave: string): Promise<LicenciaInfo | null> {
  const limpia = normalizarClave(clave || '');
  if (limpia.length !== LARGO_CLAVE) return null;
  const bytes = decodificarBase32(limpia);
  if (!bytes || bytes.length !== BYTES_DATOS + BYTES_FIRMA) return null;

  const datos = bytes.slice(0, BYTES_DATOS);
  const firma = bytes.slice(BYTES_DATOS);
  // versión 1, plan 1 (Pro de por vida), marca «VX»
  if (datos[0] !== 1 || datos[1] !== 1 || datos[8] !== 0x56 || datos[9] !== 0x58) return null;

  if (!globalThis.crypto?.subtle) {
    throw new Error('Este navegador no puede comprobar la clave. Abre VEXA desde su dirección https.');
  }
  const clavePublica = await crypto.subtle.importKey(
    'jwk',
    CLAVE_PUBLICA_JWK,
    { name: 'ECDSA', namedCurve: 'P-256' },
    false,
    ['verify']
  );
  const mensaje = new Uint8Array(PREFIJO_FIRMA.length + datos.length);
  mensaje.set(PREFIJO_FIRMA);
  mensaje.set(datos, PREFIJO_FIRMA.length);
  const valida = await crypto.subtle.verify(
    { name: 'ECDSA', hash: 'SHA-256' },
    clavePublica,
    firma,
    mensaje
  );
  if (!valida) return null;

  const serial = Array.from(datos.slice(2, 6))
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('')
    .toUpperCase();
  const dias = (datos[6] << 8) | datos[7];
  const emision = new Date(Date.UTC(2024, 0, 1) + dias * 24 * 60 * 60 * 1000);
  return { serial, fechaEmision: emision.toISOString().slice(0, 10), plan: 'pro' };
}

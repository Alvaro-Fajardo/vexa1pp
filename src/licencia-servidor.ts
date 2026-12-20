// Validación en servidor de VEXA Pro: una clave = un dispositivo.
//
// Flujo:
// 1. La app comprueba localmente la firma ECDSA de la clave (licencia.ts).
// 2. Este módulo reclama esa clave en Supabase para un identificador y un
//    secreto aleatorios generados en este navegador/PWA.
// 3. Si otro móvil pega la misma clave, el servidor responde «ocupada».
// 4. La app vuelve a comprobar periódicamente. Sin conexión se respeta una
//    gracia de 30 días desde la última comprobación correcta; después hay
//    que conectarse una vez para confirmar que no fue liberada/revocada.
//
// Antes de publicar hay que pegar la clave pública anon/publishable del
// proyecto Supabase existente. Es una clave pública: la protección real está
// en RLS + funciones RPC de supabase/licencias.sql. Nunca poner aquí la
// clave service_role ni ninguna contraseña.

import { LicenciaInfo, normalizarClave } from './licencia';
import { cargarConfigSync } from './sincronizacion';

export const SUPABASE_LICENCIAS_URL = 'https://jtvimsxwuexuqtxinwre.supabase.co';
export const SUPABASE_LICENCIAS_ANON_KEY = 'sb_publishable_mXKXB1SG-Na9JzjXv3d7bQ_bCfRG1c8';

export const DIAS_GRACIA_SIN_CONEXION = 30;
export const HORAS_ENTRE_COMPROBACIONES = 24;

export type EstadoLicenciaServidor =
  | 'activada'
  | 'ya_activada_este_dispositivo'
  | 'activa_este_dispositivo'
  | 'ocupada'
  | 'liberada'
  | 'revocada'
  | 'no_registrada'
  | 'clave_no_valida'
  | 'demasiados_intentos'
  | 'datos_no_validos'
  | 'sin_permiso'
  | 'error_conexion'
  | 'sin_configurar';

export interface RespuestaLicenciaServidor {
  estado: EstadoLicenciaServidor;
  serial?: string;
  activada_en?: string | null;
  verificada_en?: string;
  mensaje?: string;
}

export interface IdentidadDispositivo {
  id: string;
  secreto: string;
  creadoEn: string;
}

const CLAVE_DISPOSITIVO = 'vexa-licencia-dispositivo-v1';

function bytesAleatoriosHex(cantidad: number): string {
  const bytes = new Uint8Array(cantidad);
  crypto.getRandomValues(bytes);
  return Array.from(bytes, (b) => b.toString(16).padStart(2, '0')).join('');
}

function uuidAleatorio(): string {
  if (typeof crypto.randomUUID === 'function') return crypto.randomUUID();
  const h = bytesAleatoriosHex(16);
  return `${h.slice(0, 8)}-${h.slice(8, 12)}-4${h.slice(13, 16)}-a${h.slice(17, 20)}-${h.slice(20)}`;
}

/**
 * Identidad de esta instalación de VEXA. No va en la copia de seguridad:
 * restaurar datos en otro móvil no traslada la activación. Borrar los datos
 * del navegador o reinstalar crea otra identidad y Alvaro tendrá que liberar
 * la clave desde el generador (o liberarla antes desde el móvil viejo).
 */
export function identidadDispositivo(): IdentidadDispositivo {
  try {
    const raw = localStorage.getItem(CLAVE_DISPOSITIVO);
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<IdentidadDispositivo>;
      if (parsed.id && parsed.secreto && parsed.secreto.length >= 32) {
        return {
          id: parsed.id,
          secreto: parsed.secreto,
          creadoEn: parsed.creadoEn || new Date().toISOString(),
        };
      }
    }
  } catch {
    /* se crea una identidad nueva abajo */
  }
  const identidad: IdentidadDispositivo = {
    id: uuidAleatorio(),
    secreto: bytesAleatoriosHex(32),
    creadoEn: new Date().toISOString(),
  };
  localStorage.setItem(CLAVE_DISPOSITIVO, JSON.stringify(identidad));
  return identidad;
}

export async function hashClaveLicencia(clave: string): Promise<string> {
  const datos = new TextEncoder().encode(normalizarClave(clave));
  const hash = await crypto.subtle.digest('SHA-256', datos);
  return Array.from(new Uint8Array(hash), (b) => b.toString(16).padStart(2, '0')).join('');
}

function configuracion(): { url: string; anonKey: string } | null {
  if (!SUPABASE_LICENCIAS_ANON_KEY.startsWith('PEGAR_')) {
    return { url: SUPABASE_LICENCIAS_URL, anonKey: SUPABASE_LICENCIAS_ANON_KEY };
  }
  // Ayuda para probar en el móvil de Alvaro antes de fijar la clave pública:
  // reutiliza la configuración de sincronización solo si apunta exactamente
  // al mismo proyecto. Un cliente no puede desviar licencias a su proyecto.
  const sync = cargarConfigSync();
  if (sync && sync.url.replace(/\/+$/, '') === SUPABASE_LICENCIAS_URL && sync.anonKey) {
    return { url: SUPABASE_LICENCIAS_URL, anonKey: sync.anonKey };
  }
  return null;
}

async function rpc(
  nombre: string,
  cuerpo: Record<string, unknown>
): Promise<RespuestaLicenciaServidor> {
  const cfg = configuracion();
  if (!cfg) {
    return {
      estado: 'sin_configurar',
      mensaje:
        'La activación en servidor todavía no está configurada en esta versión de VEXA.',
    };
  }
  if (typeof navigator !== 'undefined' && !navigator.onLine) {
    return {
      estado: 'error_conexion',
      mensaje: 'No hay conexión a internet. Conéctate y vuelve a intentarlo.',
    };
  }

  const controlador = new AbortController();
  const temporizador = window.setTimeout(() => controlador.abort(), 15000);
  try {
    const res = await fetch(`${cfg.url}/rest/v1/rpc/${nombre}`, {
      method: 'POST',
      signal: controlador.signal,
      headers: {
        apikey: cfg.anonKey,
        Authorization: `Bearer ${cfg.anonKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(cuerpo),
    });
    const texto = await res.text();
    let datos: any = null;
    try {
      datos = texto ? JSON.parse(texto) : null;
    } catch {
      datos = null;
    }
    if (!res.ok || !datos?.estado) {
      return {
        estado: 'error_conexion',
        mensaje:
          datos?.message ||
          'El servidor de licencias no respondió bien. Inténtalo de nuevo en un momento.',
      };
    }
    return datos as RespuestaLicenciaServidor;
  } catch {
    return {
      estado: 'error_conexion',
      mensaje:
        'No se pudo conectar con el servidor de licencias. Revisa internet y vuelve a intentarlo.',
    };
  } finally {
    window.clearTimeout(temporizador);
  }
}

function nombreDispositivo(): string {
  const plataforma =
    (navigator as any).userAgentData?.platform || navigator.platform || 'Dispositivo';
  return `VEXA en ${String(plataforma).slice(0, 60)}`;
}

export async function activarLicenciaEnServidor(
  clave: string,
  info: LicenciaInfo
): Promise<RespuestaLicenciaServidor> {
  const dispositivo = identidadDispositivo();
  return rpc('vexa_activar_licencia', {
    p_serial: info.serial,
    p_clave_hash: await hashClaveLicencia(clave),
    p_dispositivo_id: dispositivo.id,
    p_dispositivo_secreto: dispositivo.secreto,
    p_dispositivo_nombre: nombreDispositivo(),
  });
}

export async function comprobarLicenciaEnServidor(
  clave: string,
  info: LicenciaInfo
): Promise<RespuestaLicenciaServidor> {
  const dispositivo = identidadDispositivo();
  return rpc('vexa_comprobar_licencia', {
    p_serial: info.serial,
    p_clave_hash: await hashClaveLicencia(clave),
    p_dispositivo_id: dispositivo.id,
    p_dispositivo_secreto: dispositivo.secreto,
  });
}

export async function liberarMiLicenciaEnServidor(
  clave: string,
  info: LicenciaInfo
): Promise<RespuestaLicenciaServidor> {
  const dispositivo = identidadDispositivo();
  return rpc('vexa_liberar_mi_licencia', {
    p_serial: info.serial,
    p_clave_hash: await hashClaveLicencia(clave),
    p_dispositivo_id: dispositivo.id,
    p_dispositivo_secreto: dispositivo.secreto,
  });
}

export function esActivacionValida(estado: EstadoLicenciaServidor): boolean {
  return (
    estado === 'activada' ||
    estado === 'ya_activada_este_dispositivo' ||
    estado === 'activa_este_dispositivo'
  );
}

/** ¿Sigue dentro de la gracia offline desde la última verificación buena? */
export function dentroDeGracia(
  verificadaEn: string | null | undefined,
  ahoraMs = Date.now()
): boolean {
  if (!verificadaEn) return false;
  const t = Date.parse(verificadaEn);
  if (!Number.isFinite(t)) return false;
  const limite = DIAS_GRACIA_SIN_CONEXION * 24 * 60 * 60 * 1000;
  return ahoraMs - t <= limite && t - ahoraMs <= 24 * 60 * 60 * 1000;
}

export function tocaComprobar(
  verificadaEn: string | null | undefined,
  ahoraMs = Date.now()
): boolean {
  if (!verificadaEn) return true;
  const t = Date.parse(verificadaEn);
  if (!Number.isFinite(t)) return true;
  return ahoraMs - t >= HORAS_ENTRE_COMPROBACIONES * 60 * 60 * 1000;
}

export function mensajeEstadoLicencia(r: RespuestaLicenciaServidor): string {
  if (r.mensaje) return r.mensaje;
  switch (r.estado) {
    case 'activada':
    case 'ya_activada_este_dispositivo':
    case 'activa_este_dispositivo':
      return 'VEXA Pro está activado en este dispositivo.';
    case 'ocupada':
      return 'Esta clave ya está activada en otro dispositivo. Cada clave sirve para un solo móvil. Si cambiaste de móvil, pide que te la liberen.';
    case 'liberada':
      return 'Esta clave fue liberada de este dispositivo. Puedes activarla aquí de nuevo si es tu móvil.';
    case 'revocada':
      return 'Esta clave fue revocada y ya no activa VEXA Pro.';
    case 'no_registrada':
      return 'Esta clave todavía no está registrada en el servidor. Pide a quien te la entregó que la registre y vuelve a intentarlo.';
    case 'clave_no_valida':
      return 'Esa clave no es válida. Comprueba que la has pegado entera.';
    case 'demasiados_intentos':
      return 'Hubo demasiados intentos seguidos. Espera unos minutos y vuelve a intentarlo.';
    case 'sin_configurar':
      return 'La activación en servidor todavía no está configurada en esta versión de VEXA.';
    default:
      return 'No se pudo comprobar la clave en el servidor. Revisa internet y vuelve a intentarlo.';
  }
}

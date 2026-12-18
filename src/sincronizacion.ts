// Sincronización en la nube de VEXA con Supabase (plan gratuito),
// usando solo su API REST (sin dependencias nuevas).
//
// Cómo se activa (lo hace Alvaro una sola vez):
// 1. Crear cuenta gratuita en supabase.com y un proyecto nuevo.
// 2. En el editor SQL del proyecto, ejecutar supabase/schema.sql de este repo.
// 3. En VEXA > Ajustes > Sincronización, pegar la URL del proyecto y la
//    clave pública "anon" (Project Settings > API). Esas claves se guardan
//    solo en el dispositivo; nunca se piden por chat.
// 4. Crear la cuenta de VEXA con correo y contraseña desde la propia app.
//
// La copia completa (datos + documentos en base64) se guarda como una fila
// por usuario en la tabla vexa_copias, protegida por RLS: cada usuario solo
// puede leer y escribir su propia fila. Sin configurar, VEXA sigue
// funcionando en local y sin conexión, como hasta ahora.
import { CopiaCompleta } from './copia';

export interface ConfigSync {
  url: string;
  anonKey: string;
  email: string;
  accessToken: string;
  refreshToken: string;
  userId: string;
  automatica: boolean;
  ultimaSync: string | null;
}

const CLAVE = 'vexa-sync-config';

export function cargarConfigSync(): ConfigSync | null {
  try {
    const raw = localStorage.getItem(CLAVE);
    return raw ? (JSON.parse(raw) as ConfigSync) : null;
  } catch {
    return null;
  }
}

export function guardarConfigSync(cfg: ConfigSync | null) {
  try {
    if (cfg) localStorage.setItem(CLAVE, JSON.stringify(cfg));
    else localStorage.removeItem(CLAVE);
  } catch {
    /* sin almacenamiento */
  }
}

const base = (cfg: Pick<ConfigSync, 'url'>) => cfg.url.replace(/\/+$/, '');

async function peticion(
  cfg: Pick<ConfigSync, 'url' | 'anonKey'>,
  ruta: string,
  init: RequestInit & { token?: string } = {}
): Promise<any> {
  const res = await fetch(`${base(cfg)}${ruta}`, {
    ...init,
    headers: {
      apikey: cfg.anonKey,
      'Content-Type': 'application/json',
      ...(init.token ? { Authorization: `Bearer ${init.token}` } : {}),
      ...(init.headers || {}),
    },
  });
  const texto = await res.text();
  let cuerpo: any = null;
  try {
    cuerpo = texto ? JSON.parse(texto) : null;
  } catch {
    cuerpo = texto;
  }
  if (!res.ok) {
    const msg =
      cuerpo?.msg || cuerpo?.message || cuerpo?.error_description || `Error ${res.status}`;
    throw new Error(msg);
  }
  return cuerpo;
}

function sesionDesdeRespuesta(
  url: string,
  anonKey: string,
  email: string,
  r: any,
  automatica = true
): ConfigSync {
  if (!r?.access_token || !r?.user?.id) {
    throw new Error(
      'Cuenta creada, pero falta confirmar el correo. Revisa tu bandeja de entrada y luego inicia sesión.'
    );
  }
  return {
    url,
    anonKey,
    email,
    accessToken: r.access_token,
    refreshToken: r.refresh_token || '',
    userId: r.user.id,
    automatica,
    ultimaSync: null,
  };
}

export async function crearCuentaSync(
  url: string,
  anonKey: string,
  email: string,
  password: string
): Promise<ConfigSync> {
  const cfg = { url, anonKey };
  const r = await peticion(cfg, '/auth/v1/signup', {
    method: 'POST',
    body: JSON.stringify({ email, password }),
  });
  const sesion = sesionDesdeRespuesta(url, anonKey, email, r);
  guardarConfigSync(sesion);
  return sesion;
}

export async function iniciarSesionSync(
  url: string,
  anonKey: string,
  email: string,
  password: string
): Promise<ConfigSync> {
  const cfg = { url, anonKey };
  const r = await peticion(cfg, '/auth/v1/token?grant_type=password', {
    method: 'POST',
    body: JSON.stringify({ email, password }),
  });
  const sesion = sesionDesdeRespuesta(url, anonKey, email, r);
  guardarConfigSync(sesion);
  return sesion;
}

async function refrescarSiHaceFalta(cfg: ConfigSync): Promise<ConfigSync> {
  // Prueba ligera: si el token caducó, Supabase devuelve 401 y refrescamos.
  try {
    await peticion(cfg, '/auth/v1/user', { token: cfg.accessToken });
    return cfg;
  } catch {
    if (!cfg.refreshToken) throw new Error('Sesión caducada. Vuelve a iniciar sesión.');
    const r = await peticion(cfg, '/auth/v1/token?grant_type=refresh_token', {
      method: 'POST',
      body: JSON.stringify({ refresh_token: cfg.refreshToken }),
    });
    const nueva: ConfigSync = {
      ...cfg,
      accessToken: r.access_token,
      refreshToken: r.refresh_token || cfg.refreshToken,
    };
    guardarConfigSync(nueva);
    return nueva;
  }
}

export async function subirCopiaSync(cfgIn: ConfigSync, copia: CopiaCompleta): Promise<ConfigSync> {
  const cfg = await refrescarSiHaceFalta(cfgIn);
  await peticion(cfg, '/rest/v1/vexa_copias', {
    method: 'POST',
    token: cfg.accessToken,
    headers: { Prefer: 'resolution=merge-duplicates' },
    body: JSON.stringify({
      user_id: cfg.userId,
      copia,
      actualizado_en: new Date().toISOString(),
    }),
  });
  const nueva = { ...cfg, ultimaSync: new Date().toISOString() };
  guardarConfigSync(nueva);
  return nueva;
}

export async function bajarCopiaSync(
  cfgIn: ConfigSync
): Promise<{ cfg: ConfigSync; copia: CopiaCompleta | null; actualizadoEn: string | null }> {
  const cfg = await refrescarSiHaceFalta(cfgIn);
  const filas = await peticion(
    cfg,
    `/rest/v1/vexa_copias?user_id=eq.${cfg.userId}&select=copia,actualizado_en`,
    { token: cfg.accessToken }
  );
  if (!Array.isArray(filas) || filas.length === 0) {
    return { cfg, copia: null, actualizadoEn: null };
  }
  const nueva = { ...cfg, ultimaSync: new Date().toISOString() };
  guardarConfigSync(nueva);
  return { cfg: nueva, copia: filas[0].copia as CopiaCompleta, actualizadoEn: filas[0].actualizado_en };
}

export function cerrarSesionSync() {
  guardarConfigSync(null);
}

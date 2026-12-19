// Copia de seguridad completa de VEXA en un solo archivo JSON:
// registros, fichas, vehículos, categorías y TODOS los documentos
// adjuntos (fotos/PDF de IndexedDB, en base64). Sin servidor:
// el archivo se descarga y se puede restaurar en cualquier dispositivo.
import { listarTodosLosDocs, restaurarTodosLosDocs, DocGuardado } from './archivos';
import { FichaSalud, Registro, SalarioPersona, VehiculoPerfil } from './store';

export interface DatosVexa {
  registros: Registro[];
  escaneos: number;
  categoriasExtra: string[];
  personas: string[];
  fichasSalud: Record<string, FichaSalud>;
  vehiculos: string[];
  vehiculosPerfiles: Record<string, VehiculoPerfil>;
  // Opcional: las copias antiguas no lo traen.
  salarios?: Record<string, SalarioPersona>;
}

export interface CopiaCompleta {
  app: 'Vexa';
  tipo: 'copia-completa';
  version: 2;
  exportadoEn: string;
  datos: DatosVexa;
  documentos: {
    ruta: string;
    nombre: string;
    tipo: string;
    createdAt: number;
    datosBase64: string;
  }[];
}

const CLAVE_ULTIMA_COPIA = 'vexa-ultima-copia';

export function ultimaCopia(): string | null {
  try {
    return localStorage.getItem(CLAVE_ULTIMA_COPIA);
  } catch {
    return null;
  }
}

function marcarCopiaHecha() {
  try {
    localStorage.setItem(CLAVE_ULTIMA_COPIA, new Date().toISOString());
  } catch {
    /* sin almacenamiento */
  }
}

async function blobABase64(blob: Blob): Promise<string> {
  const buf = new Uint8Array(await blob.arrayBuffer());
  let bin = '';
  const TROZO = 0x8000;
  for (let i = 0; i < buf.length; i += TROZO) {
    bin += String.fromCharCode(...buf.subarray(i, i + TROZO));
  }
  return btoa(bin);
}

function base64ABlob(b64: string, tipo: string): Blob {
  const bin = atob(b64);
  const buf = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) buf[i] = bin.charCodeAt(i);
  return new Blob([buf], { type: tipo });
}

export async function crearCopiaCompleta(datos: DatosVexa): Promise<CopiaCompleta> {
  const docs = await listarTodosLosDocs().catch(() => [] as DocGuardado[]);
  const documentos = [];
  for (const d of docs) {
    documentos.push({
      ruta: d.ruta,
      nombre: d.nombre,
      tipo: d.tipo,
      createdAt: d.createdAt || Date.now(),
      datosBase64: await blobABase64(d.blob),
    });
  }
  return {
    app: 'Vexa',
    tipo: 'copia-completa',
    version: 2,
    exportadoEn: new Date().toISOString(),
    datos,
    documentos,
  };
}

export async function descargarCopiaCompleta(datos: DatosVexa): Promise<{ documentos: number }> {
  const copia = await crearCopiaCompleta(datos);
  const blob = new Blob([JSON.stringify(copia)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `vexa-copia-completa-${new Date().toISOString().slice(0, 10)}.json`;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 4000);
  marcarCopiaHecha();
  return { documentos: copia.documentos.length };
}

// Acepta la copia completa (v2) y también la exportación antigua sin
// documentos, para no dejar tiradas las copias ya descargadas.
export function leerCopia(texto: string): CopiaCompleta {
  const raw = JSON.parse(texto);
  if (!raw || raw.app !== 'Vexa') {
    throw new Error('Este archivo no es una copia de VEXA.');
  }
  if (raw.tipo === 'copia-completa' && raw.datos && Array.isArray(raw.datos.registros)) {
    return raw as CopiaCompleta;
  }
  if (Array.isArray(raw.registros)) {
    return {
      app: 'Vexa',
      tipo: 'copia-completa',
      version: 2,
      exportadoEn: raw.exportadoEn || new Date().toISOString(),
      datos: {
        registros: raw.registros,
        escaneos: raw.escaneos || 0,
        categoriasExtra: raw.categoriasExtra || [],
        personas: raw.personas || [],
        fichasSalud: raw.fichasSalud || {},
        vehiculos: raw.vehiculos || [],
        vehiculosPerfiles: raw.vehiculosPerfiles || {},
        salarios: raw.salarios || {},
      },
      documentos: [],
    };
  }
  throw new Error('La copia está dañada o incompleta.');
}

// Restaura documentos en IndexedDB y devuelve los datos para el estado.
// OJO: reemplaza los documentos locales actuales.
export async function aplicarCopia(copia: CopiaCompleta): Promise<DatosVexa> {
  const docs: DocGuardado[] = copia.documentos.map((d) => ({
    ruta: d.ruta,
    nombre: d.nombre,
    tipo: d.tipo,
    createdAt: d.createdAt,
    blob: base64ABlob(d.datosBase64, d.tipo),
  }));
  await restaurarTodosLosDocs(docs);
  marcarCopiaHecha();
  return copia.datos;
}

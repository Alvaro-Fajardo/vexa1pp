import { DocMeta, iso } from './store';

const DB_NAME = 'vexa-docs-db';
const DB_VERSION = 1;
const STORE_NAME = 'files';

interface StoredFile {
  ruta: string;
  nombre: string;
  tipo: string;
  blob: Blob;
  createdAt: number;
}

function abrirDb(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    if (!('indexedDB' in window)) {
      reject(new Error('IndexedDB no disponible'));
      return;
    }
    const req = indexedDB.open(DB_NAME, DB_VERSION);
    req.onupgradeneeded = () => {
      const db = req.result;
      if (!db.objectStoreNames.contains(STORE_NAME)) {
        db.createObjectStore(STORE_NAME, { keyPath: 'ruta' });
      }
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}

// Reduce las fotos para que ocupen menos espacio y se lean mejor en OCR.
export function reducirImagen(file: Blob, max = 2000): Promise<Blob> {
  return new Promise((resolve) => {
    const url = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      const k = Math.min(1, max / Math.max(img.width, img.height));
      const c = document.createElement('canvas');
      c.width = Math.max(1, Math.round(img.width * k));
      c.height = Math.max(1, Math.round(img.height * k));
      const ctx = c.getContext('2d');
      if (ctx) {
        ctx.drawImage(img, 0, 0, c.width, c.height);
      }
      c.toBlob(
        (b) => {
          URL.revokeObjectURL(url);
          resolve(b || file);
        },
        'image/jpeg',
        0.85
      );
    };
    img.onerror = () => {
      URL.revokeObjectURL(url);
      resolve(file);
    };
    img.src = url;
  });
}

// ---- Documentos guardados localmente en IndexedDB ----
export async function guardarDoc({
  id,
  nombre,
  tipo,
  blob,
}: {
  id: string;
  nombre: string;
  tipo: string;
  blob: Blob;
}): Promise<DocMeta> {
  const ext = tipo === 'application/pdf' ? 'pdf' : 'jpg';
  const ruta = `vexa/${id}.${ext}`;
  const db = await abrirDb();
  await new Promise<void>((resolve, reject) => {
    const tx = db.transaction(STORE_NAME, 'readwrite');
    const store = tx.objectStore(STORE_NAME);
    const item: StoredFile = {
      ruta,
      nombre,
      tipo,
      blob,
      createdAt: Date.now(),
    };
    store.put(item);
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error);
  });
  return { id, nombre, tipo, ruta };
}

export async function leerDocBlob(d: DocMeta): Promise<Blob> {
  const db = await abrirDb();
  const record = await new Promise<StoredFile | undefined>((resolve, reject) => {
    const tx = db.transaction(STORE_NAME, 'readonly');
    const req = tx.objectStore(STORE_NAME).get(d.ruta);
    req.onsuccess = () => resolve(req.result as StoredFile | undefined);
    req.onerror = () => reject(req.error);
  });
  if (!record || !record.blob) {
    throw new Error('Documento no encontrado');
  }
  return record.blob;
}

export async function urlDoc(d: DocMeta): Promise<string> {
  const blob = await leerDocBlob(d);
  return URL.createObjectURL(blob);
}

export async function borrarDoc(d: DocMeta): Promise<void> {
  try {
    const db = await abrirDb();
    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, 'readwrite');
      tx.objectStore(STORE_NAME).delete(d.ruta);
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error);
    });
  } catch {
    /* ya no existe */
  }
}

export async function borrarTodosLosDocs(): Promise<void> {
  try {
    const db = await abrirDb();
    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, 'readwrite');
      tx.objectStore(STORE_NAME).clear();
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error);
    });
  } catch {
    /* ignorar */
  }
}

// ---- Copia de seguridad: enumerar y restaurar todos los documentos ----
export interface DocGuardado {
  ruta: string;
  nombre: string;
  tipo: string;
  blob: Blob;
  createdAt: number;
}

export async function listarTodosLosDocs(): Promise<DocGuardado[]> {
  const db = await abrirDb();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE_NAME, 'readonly');
    const req = tx.objectStore(STORE_NAME).getAll();
    req.onsuccess = () => resolve((req.result || []) as DocGuardado[]);
    req.onerror = () => reject(req.error);
  });
}

// Reemplaza TODOS los documentos locales por los de la copia restaurada.
export async function restaurarTodosLosDocs(docs: DocGuardado[]): Promise<void> {
  const db = await abrirDb();
  await new Promise<void>((resolve, reject) => {
    const tx = db.transaction(STORE_NAME, 'readwrite');
    const store = tx.objectStore(STORE_NAME);
    store.clear();
    docs.forEach((d) => store.put(d));
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error);
  });
}

export async function descargarDoc(d: DocMeta): Promise<void> {
  const blob = await leerDocBlob(d);
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = d.nombre;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 4000);
}

export async function compartirDoc(d: DocMeta): Promise<boolean> {
  if (typeof navigator === 'undefined' || !navigator.share) return false;
  const blob = await leerDocBlob(d);
  const file = new File([blob], d.nombre, { type: d.tipo });
  if (navigator.canShare && !navigator.canShare({ files: [file] })) {
    return false;
  }
  await navigator.share({
    title: d.nombre,
    files: [file],
  });
  return true;
}

// ---- Lectura automática de facturas (OCR en el propio navegador/móvil) ----
export async function leerTextoFactura(
  blob: Blob,
  alProgreso?: (pct: number) => void
): Promise<string> {
  const { createWorker } = await import('tesseract.js');
  const worker = await createWorker('spa', 1, {
    logger: (m) => {
      if (m.status === 'recognizing text' && alProgreso) {
        alProgreso(Math.round(m.progress * 100));
      }
    },
  });
  try {
    const { data } = await worker.recognize(blob);
    return data.text || '';
  } finally {
    await worker.terminate();
  }
}

const NUM = /(\d{1,3}(?:[.\s]\d{3})*[,.]\d{2}|\d+[,.]\d{2})/g;
const aNumero = (s: string) => {
  const t = s.replace(/\s/g, '');
  const m = t.match(/[,.](\d{2})$/);
  if (!m) return NaN;
  return parseFloat(t.slice(0, t.length - 3).replace(/[.,]/g, '') + '.' + m[1]);
};

const PISTAS: [RegExp, string][] = [
  [/luz|electric|endesa|iberdrola|naturgy/i, 'Hogar'],
  [/agua|gas\b|basura/i, 'Hogar'],
  [/seguro|póliza|poliza/i, 'Seguros'],
  [/taller|itv|neumátic|neumatic|gasolin|aceite|filtro|frenos|bater[ií]a|correa|buj[ií]a|chapa|pintura|revisi[oó]n/i, 'Vehículos'],
  [/colegio|escuela|matr[ií]cula/i, 'Colegio'],
  [/veterinari|mascota/i, 'Mascotas'],
  [/gimnasio|club|cine|teatro/i, 'Ocio'],
];

export interface DatosExtraidos {
  importe: number | null;
  fecha: string | null;
  concepto: string;
  categoria: string | null;
  taller: string;
  km: number | null;
}

// Busca importe, fecha, concepto, categoría, taller y kilómetros en el texto leído.
export function extraerDatos(texto: string): DatosExtraidos {
  const lineas = texto
    .split('\n')
    .map((l) => l.trim())
    .filter(Boolean);

  let importe: number | null = null;
  for (const l of lineas) {
    if (/total|a pagar|importe/i.test(l)) {
      const m = l.match(NUM);
      if (m) {
        const v = aNumero(m[m.length - 1]);
        if (!Number.isNaN(v)) importe = v;
      }
    }
  }
  if (importe === null) {
    const vs = (texto.match(NUM) || []).map(aNumero).filter((v) => !Number.isNaN(v));
    if (vs.length) importe = Math.max(...vs);
  }

  const aFecha = (m: RegExpMatchArray) => {
    const d = +m[1];
    const mo = +m[2];
    let y = +m[3];
    if (y < 100) y += 2000;
    return mo >= 1 && mo <= 12 && d >= 1 && d <= 31 && y >= 2000 && y <= 2100
      ? iso(y, mo, d)
      : null;
  };
  const FECHA = /\b(\d{1,2})[/\-.](\d{1,2})[/\-.](\d{2,4})\b/g;
  let fecha: string | null = null;
  const lineaVenc = lineas.find((l) => /vencim/i.test(l));
  if (lineaVenc) {
    const m = [...lineaVenc.matchAll(FECHA)][0];
    if (m) fecha = aFecha(m);
  }
  if (!fecha) {
    for (const m of texto.matchAll(FECHA)) {
      fecha = aFecha(m);
      if (fecha) break;
    }
  }

  const titulo = lineas.find((l) => (l.match(/[A-Za-zÁÉÍÓÚáéíóúÑñ]/g) || []).length >= 4);
  const concepto = titulo ? titulo.slice(0, 40) : '';
  const pista = PISTAS.find(([re]) => re.test(texto));

  const lineaTaller = lineas.find((l) =>
    /taller|autos|motor|mec[aá]nic|neum[aá]tic|itv|norauto|midas|feu\s*vert|carglass|concesionario/i.test(l)
  );
  const taller = (lineaTaller || '').slice(0, 40);

  let km: number | null = null;
  const kmMatch = texto.match(/\b(\d{1,3}(?:[.\s]\d{3})|\d{4,6})\s*(?:km|kms|kil[oó]metros)\b/i);
  if (kmMatch) {
    const parsedKm = parseInt(kmMatch[1].replace(/[.\s]/g, ''), 10);
    if (!Number.isNaN(parsedKm) && parsedKm > 0) km = parsedKm;
  }

  return { importe, fecha, concepto, categoria: pista ? pista[1] : null, taller, km };
}

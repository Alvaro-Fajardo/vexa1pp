export interface DocMeta {
  id: string;
  nombre: string;
  tipo: string;
  ruta: string;
}

export interface Registro {
  id: string;
  concepto: string;
  categoria: string;
  miembro: string;
  fecha: string;
  fechaFin?: string | null;
  dias?: string[] | null;
  importe: number;
  pagado: boolean;
  esCita: boolean;
  hora: string | null;
  nota: string | null;
  vehiculo?: string | null;
  docs?: DocMeta[];
}

export const MESES = [
  'Enero',
  'Febrero',
  'Marzo',
  'Abril',
  'Mayo',
  'Junio',
  'Julio',
  'Agosto',
  'Septiembre',
  'Octubre',
  'Noviembre',
  'Diciembre',
];

export const DIAS_PRUEBA = 15;
const MS_DIA = 24 * 60 * 60 * 1000;

export function estadoPrueba(inicioMs: number, ahoraMs = Date.now()) {
  const transcurridoMs = Math.max(0, ahoraMs - inicioMs);
  const diasTranscurridos = Math.floor(transcurridoMs / MS_DIA);
  const diasRestantes = Math.max(0, DIAS_PRUEBA - diasTranscurridos);
  const expirada = transcurridoMs >= DIAS_PRUEBA * MS_DIA;
  return { diasTranscurridos, diasRestantes, expirada };
}

export const CATS_GASTO = ['Vehículos', 'Hogar', 'Seguros', 'Ocio', 'Salud', 'Colegio', 'Mascotas'];
export const CATS_CITA = ['Salud', 'Colegio', 'Mascotas', 'Trámites'];
export const CATS_BASE = ['Vehículos', 'Hogar', 'Seguros', 'Ocio', 'Salud', 'Colegio', 'Mascotas', 'Trámites'];
export const MIEMBROS = ['Toda la familia', 'Yo', 'Mascota'];
export const REPETICIONES = ['No se repite', 'Mensual', 'Anual'];

// ---- Fechas (texto AAAA-MM-DD, sin problemas de zona horaria) ----
const pad = (n: number) => String(n).padStart(2, '0');
export const iso = (y: number, m: number, d: number) => `${y}-${pad(m)}-${pad(d)}`;
export const parse = (s: string) => {
  const [y, m, d] = s.split('-').map(Number);
  return { y, m, d };
};

export const hoy = () => {
  const n = new Date();
  return iso(n.getFullYear(), n.getMonth() + 1, n.getDate());
};

export const fechaTxt = (s: string) => {
  const { y, m, d } = parse(s);
  return `${pad(d)}/${pad(m)}/${y}`;
};

export const sumarMeses = (s: string, n: number) => {
  const { y, m, d } = parse(s);
  const t = y * 12 + (m - 1) + n;
  const ny = Math.floor(t / 12);
  const nm = (t % 12) + 1;
  const ultimo = new Date(ny, nm, 0).getDate();
  return iso(ny, nm, Math.min(d, ultimo));
};

// ---- Importes ----
export const eur = (v: number) => `${Math.round(v).toString().replace(/\B(?=(\d{3})+(?!\d))/g, '.')} €`;

// Las citas NUNCA suman en los totales económicos.
export const suma = (lista: Registro[]) =>
  lista.filter((r) => !r.esCita).reduce((s, r) => s + Number(r.importe), 0);

export const nuevoId = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 8);

// ---- Almacenamiento local PWA (compatible con claves previas de CapacitorStorage) ----
const STORAGE_PREFIX = 'CapacitorStorage.';

export async function cargar<T>(clave: string, porDefecto: T): Promise<T> {
  try {
    const raw =
      localStorage.getItem(STORAGE_PREFIX + clave) ??
      localStorage.getItem(clave);
    return raw ? (JSON.parse(raw) as T) : porDefecto;
  } catch {
    return porDefecto;
  }
}

export async function guardar<T>(clave: string, valor: T): Promise<void> {
  try {
    localStorage.setItem(STORAGE_PREFIX + clave, JSON.stringify(valor));
  } catch (e) {
    console.error('No se pudo guardar', e);
  }
}

// ---- Datos de ejemplo (solo la primera vez que se abre la app) ----
const g = (
  id: string,
  concepto: string,
  categoria: string,
  fecha: string,
  importe: number,
  pagado: boolean,
  miembro = 'Toda la familia'
): Registro => ({
  id,
  concepto,
  categoria,
  miembro,
  fecha,
  importe,
  pagado,
  esCita: false,
  hora: null,
  nota: null,
});

const c = (
  id: string,
  concepto: string,
  categoria: string,
  fecha: string,
  hora: string,
  miembro: string,
  nota: string | null = null
): Registro => ({
  id,
  concepto,
  categoria,
  miembro,
  fecha,
  importe: 0,
  pagado: false,
  esCita: true,
  hora,
  nota,
});

export const EJEMPLOS: Registro[] = [
  g('e1', 'Cuota del gimnasio', 'Ocio', '2026-11-01', 39, true, 'Yo'),
  g('e2', 'Consulta médica', 'Salud', '2026-11-05', 40, true, 'Toda la familia'),
  g('e3', 'Veterinario', 'Mascotas', '2026-11-09', 55, true, 'Mascota'),
  g('e4', 'Revisión de la moto', 'Vehículos', '2026-11-12', 85, true),
  g('e5', 'Factura de la luz', 'Hogar', '2026-11-18', 62, true),
  g('e6', 'ITV · Coche familiar', 'Vehículos', '2026-11-28', 45, false),
  c('e7', 'Vacuna de la mascota', 'Mascotas', '2026-11-30', '11:00', 'Mascota', 'Clínica veterinaria'),
  g('e8', 'Cuota del gimnasio', 'Ocio', '2026-12-01', 39, false, 'Yo'),
  c('e9', 'Cita con el médico', 'Salud', '2026-12-03', '10:30', 'Toda la familia', 'Centro de salud'),
  c('e10', 'Reunión del colegio', 'Colegio', '2026-12-10', '17:00', 'Toda la familia'),
  g('e11', 'Seguro del hogar', 'Seguros', '2026-12-15', 312, false),
  g('e12', 'Seguro del coche', 'Seguros', '2026-12-20', 280, false),
];

export const rangoTxt = (r: Registro) => {
  if (r.dias && r.dias.length > 1) {
    return `${fechaTxt(r.dias[0])} – ${fechaTxt(r.dias[r.dias.length - 1])} (${r.dias.length} días)`;
  }
  return r.fechaFin ? `${fechaTxt(r.fecha)} – ${fechaTxt(r.fechaFin)}` : fechaTxt(r.fecha);
};

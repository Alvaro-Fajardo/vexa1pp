export interface DocMeta {
  id: string;
  nombre: string;
  tipo: string;
  ruta: string;
}

export type TipoMiembro = 'persona' | 'mascota';

export interface FichaSalud {
  nombreId: string;
  tipo: TipoMiembro;
  nombreCompleto?: string;
  dni?: string;
  nhc?: string;
  grupoSanguineo?: string;
  direccion?: string;
  telefono?: string;
  telefonoEmergencia?: string;
  microchip?: string;
  afecciones?: string;
  alergias?: string;
  medicacion?: string;
  docs?: DocMeta[];
}

export type TipoEventoSalud =
  | 'Vacuna'
  | 'Desparasitación'
  | 'Revisión médica'
  | 'Analítica'
  | 'Toma de medicación';

export const TIPOS_EVENTO_SALUD: TipoEventoSalud[] = [
  'Vacuna',
  'Desparasitación',
  'Revisión médica',
  'Analítica',
  'Toma de medicación',
];

export const GRUPOS_SANGUINEOS = ['', 'O+', 'O-', 'A+', 'A-', 'B+', 'B-', 'AB+', 'AB-'];

export type TipoCombustible = 'Gasolina' | 'Diésel' | 'Híbrido' | 'Eléctrico';

export const TIPOS_COMBUSTIBLE: TipoCombustible[] = [
  'Gasolina',
  'Diésel',
  'Híbrido',
  'Eléctrico',
];

export interface VehiculoPerfil {
  nombre: string;
  matricula?: string;
  combustible?: TipoCombustible;
  kilometraje?: number;
}

// ---- Salario mensual por persona ----
export interface GastoFijo {
  id: string;
  concepto: string;
  importe: number;
  recibo?: DocMeta;
  creadoEn?: string; // fecha ISO en que se apuntó, para ordenar el registro
}

export interface CuotaCompra {
  id: string;
  concepto: string;
  importeCuota: number;
  cuotasQuedan: number;
  cuotasTotales?: number;
  recibo?: DocMeta;
  creadoEn?: string;
}

export interface Reserva {
  id: string;
  concepto: string;
  importeMensual: number;
  objetivo?: number;
  creadoEn?: string;
}

// Gasto suelto del día a día (una Coca-Cola, un helado…): no es fijo ni cuota.
export interface GastoSuelto {
  id: string;
  concepto: string;
  importe: number;
  fecha: string; // AAAA-MM-DD
  creadoEn?: string;
}

// Salario extra mensual (segundo, tercer… salario de la persona/familia).
export interface SalarioExtra {
  id: string;
  concepto: string; // nombre libre: «Salario de Adriana», «Pensión», «Segundo trabajo»…
  importe: number; // € al mes
  creadoEn?: string;
}

export type ModoSalario = 'salario' | 'autonomo';
export type TipoIngreso = 'evento' | 'venta' | 'factura';

// Ingreso previsto de un autónomo/negocio: un evento, una venta o una factura.
export interface IngresoPrevisto {
  id: string;
  nombre: string; // nombre del evento o de la factura
  tipo: TipoIngreso;
  fecha: string; // AAAA-MM-DD, la fecha que elija la persona
  importePrevisto: number;
  importeReal?: number; // opcional: lo que se ganó de verdad (0 = aún sin apuntar)
  gastosAsociados: number; // gastos de ese evento/venta/factura
  creadoEn?: string;
}

// Ingreso apuntado con el formulario de Ingresos: venta, salario, otra cosa
// o un tipo creado por la persona usuaria con su propio nombre.
export interface IngresoDetalle {
  id: string;
  tipo: string; // 'venta' | 'salario' | 'otro' | nombre propio
  concepto: string; // qué se vendió, de qué es el ingreso…
  persona?: string; // de quién es (salario) o quién lo recibe
  contraparte?: string; // comprador en una venta, origen en otro ingreso
  importe: number; // precio de venta, neto del salario o importe del ingreso
  bruto?: number; // solo salario
  neto?: number; // solo salario
  descuentos?: number; // solo salario
  fecha: string; // AAAA-MM-DD
  lugar?: string; // dónde se vendió / dónde fue
  nota?: string;
  creadoEn?: string;
}

export interface SalarioPersona {
  persona: string;
  salario: number;
  gastosFijos: GastoFijo[];
  cuotas: CuotaCompra[];
  reservas: Reserva[];
  modo?: ModoSalario; // opcional: copias antiguas = 'salario'
  ingresos?: IngresoPrevisto[]; // solo modo autónomo
  gastosSueltos?: GastoSuelto[]; // opcional: copias antiguas sin gastos sueltos
  salariosExtra?: SalarioExtra[]; // opcional: copias antiguas solo con salario principal
  ingresosDetalle?: IngresoDetalle[]; // ventas, salarios apuntados y otros ingresos
  tiposIngresoPropios?: string[]; // formularios de ingreso creados por la persona usuaria
}

export function salarioVacio(persona: string): SalarioPersona {
  return { persona, salario: 0, gastosFijos: [], cuotas: [], reservas: [], modo: 'salario', ingresos: [], gastosSueltos: [], salariosExtra: [], ingresosDetalle: [], tiposIngresoPropios: [] };
}

// Estimación del autónomo/negocio: ingresos previstos por mes y del año,
// menos gastos asociados y menos gastos fijos/cuotas/reservas de cada mes.
export function resumenAutonomo(s: SalarioPersona, anio = new Date().getFullYear()) {
  const base = resumenSalario(s);
  const ingresos = (s.ingresos || []).filter((i) => (i.fecha || '').startsWith(`${anio}-`));
  const previstos = ingresos.reduce((t, i) => t + (Number(i.importePrevisto) || 0), 0);
  const reales = ingresos.reduce((t, i) => t + (Number(i.importeReal) || 0), 0);
  const gastosAsociados = ingresos.reduce((t, i) => t + (Number(i.gastosAsociados) || 0), 0);
  const sueltos = s.gastosSueltos || [];
  const sueltosMes = (m: number) =>
    sueltos
      .filter((g) => (g.fecha || '').startsWith(`${anio}-${String(m + 1).padStart(2, '0')}`))
      .reduce((t, g) => t + (Number(g.importe) || 0), 0);
  const sueltosAnio = sueltos
    .filter((g) => (g.fecha || '').startsWith(`${anio}-`))
    .reduce((t, g) => t + (Number(g.importe) || 0), 0);
  const descuentosBaseMes = base.totalDescuentos - base.gastosSueltos;
  const porMes = Array.from({ length: 12 }, (_, m) => {
    const delMes = ingresos.filter((i) => Number((i.fecha || '').slice(5, 7)) === m + 1);
    const previsto = delMes.reduce((t, i) => t + (Number(i.importePrevisto) || 0), 0);
    const real = delMes.reduce((t, i) => t + (Number(i.importeReal) || 0), 0);
    const gastos = delMes.reduce((t, i) => t + (Number(i.gastosAsociados) || 0), 0);
    return {
      mes: m,
      previsto,
      real,
      gastosAsociados: gastos,
      descuentos: descuentosBaseMes + sueltosMes(m),
      gastosSueltos: sueltosMes(m),
      total: previsto - gastos - descuentosBaseMes - sueltosMes(m),
      cuantos: delMes.length,
    };
  });
  return {
    anio,
    previstos,
    reales,
    gastosAsociados,
    descuentosMes: base.totalDescuentos,
    gastosSueltosAnio: sueltosAnio,
    descuentosAnio: descuentosBaseMes * 12 + sueltosAnio,
    estimacionAnio: previstos - gastosAsociados - descuentosBaseMes * 12 - sueltosAnio,
    porMes,
  };
}

export function resumenSalario(s: SalarioPersona) {
  const gastosFijos = s.gastosFijos.reduce((t, g) => t + (Number(g.importe) || 0), 0);
  const cuotas = s.cuotas.reduce(
    (t, c) => t + (c.cuotasQuedan > 0 ? Number(c.importeCuota) || 0 : 0),
    0
  );
  const reservas = s.reservas.reduce((t, r) => t + (Number(r.importeMensual) || 0), 0);
  // Solo los gastos sueltos de este mes restan en el pronóstico del mes.
  const mesActual = hoy().slice(0, 7);
  const gastosSueltos = (s.gastosSueltos || [])
    .filter((g) => (g.fecha || '').startsWith(mesActual))
    .reduce((t, g) => t + (Number(g.importe) || 0), 0);
  const salarioPrincipal = Number(s.salario) || 0;
  const salariosExtra = (s.salariosExtra || []).reduce((t, x) => t + (Number(x.importe) || 0), 0);
  const salario = salarioPrincipal + salariosExtra; // total de ingresos por salarios
  const otrosIngresos = (s.ingresosDetalle || [])
    .filter((i) => i.tipo !== 'salario' && (i.fecha || '').startsWith(mesActual))
    .reduce((t, i) => t + (Number(i.importe) || 0), 0);
  return {
    salario,
    otrosIngresos,
    salarioPrincipal,
    salariosExtra,
    gastosFijos,
    cuotas,
    reservas,
    gastosSueltos,
    totalDescuentos: gastosFijos + cuotas + reservas + gastosSueltos,
    resto: salario + otrosIngresos - gastosFijos - cuotas - reservas - gastosSueltos,
  };
}

export const INTERVENCIONES_TALLER = [
  'Cambio de aceite',
  'Filtro de aceite',
  'Filtro de aire',
  'Filtro de gasolina / combustible',
  'Filtro de habitáculo / polen',
  'Neumáticos (cambio, equilibrado o rotación)',
  'Correa de distribución / accesorios',
  'Frenos (pastillas y/o discos)',
  'Batería',
  'Chapa y pintura',
  'Bujías / Calentadores',
  'Líquidos (frenos, refrigerante, limpiaparabrisas)',
  'Revisión general / Pre-ITV',
  'ITV',
  'Seguro del vehículo',
  'Otra avería o reparación',
] as const;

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
  kmIntervencion?: number | null;
  tipoIntervencion?: string | null;
  taller?: string | null;
  proximaFecha?: string | null;
  proximosKm?: number | null;
  tipoSalud?: TipoEventoSalud | null;
  observacionesSalud?: string | null;
  pendienteManual?: boolean;
  tipoGasto?: TipoGasto | null; // fijo u ocasional (registros antiguos: sin marcar)
  frecuencia?: FrecuenciaGastoFijo | null; // solo gasto fijo
  docs?: DocMeta[];
}

export function esRegistroCompletado(r: Registro, hoyIso = hoy()): boolean {
  if (!r.esCita) return Boolean(r.pagado);
  if (r.pagado) return true;
  if (r.pendienteManual) return false;
  return (r.fechaFin || r.fecha) < hoyIso;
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

function inicioDiaLocal(ms: number): number {
  const d = new Date(ms);
  return new Date(d.getFullYear(), d.getMonth(), d.getDate()).getTime();
}

export function estadoPrueba(inicioMs: number, ahoraMs = Date.now()) {
  const inicioDia = inicioDiaLocal(inicioMs);
  const hoyDia = inicioDiaLocal(ahoraMs);
  const diasTranscurridos = Math.max(0, Math.round((hoyDia - inicioDia) / MS_DIA));
  const diasRestantes = Math.max(0, DIAS_PRUEBA - diasTranscurridos);
  const expirada = diasTranscurridos >= DIAS_PRUEBA;
  return { diasTranscurridos, diasRestantes, expirada };
}

export const CATS_GASTO = ['Vehículos', 'Hogar', 'Seguros', 'Ocio', 'Salud', 'Colegio', 'Mascotas'];
export const CATS_CITA = ['Salud', 'Vehículos', 'Colegio', 'Mascotas', 'Trámites'];
export const CATS_BASE = ['Vehículos', 'Hogar', 'Seguros', 'Ocio', 'Salud', 'Colegio', 'Mascotas', 'Trámites'];
// La persona usuaria no es «Yo»: al empezar se le pregunta su nombre y ese
// nombre entra en la lista de personas (miembrosExtra, el primero).
export const MIEMBROS = ['Toda la familia', 'Mascota'];
export const REPETICIONES = ['No se repite', 'Mensual', 'Anual'];
export type TipoGasto = 'fijo' | 'ocasional';
export const FRECUENCIAS_GASTO_FIJO = ['Semanal', 'Mensual', 'Trimestral', 'Semestral', 'Anual'] as const;
export type FrecuenciaGastoFijo = (typeof FRECUENCIAS_GASTO_FIJO)[number];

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

export const sumarDias = (s: string, n: number) => {
  const { y, m, d } = parse(s);
  const t = new Date(y, m - 1, d + n);
  return iso(t.getFullYear(), t.getMonth() + 1, t.getDate());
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

// Importe con céntimos, para salario, gastos fijos, cuotas y reservas.
export const eur2 = (v: number) =>
  `${(Number(v) || 0).toLocaleString('es-ES', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })} €`;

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

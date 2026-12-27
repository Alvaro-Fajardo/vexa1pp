import { useEffect, useRef, useState, type CSSProperties } from 'react';
import { borrarDoc, guardarDoc, reducirImagen, urlDoc } from '../archivos';
import { Campo } from '../components';
import {
  CuotaCompra,
  DocMeta,
  GastoFijo,
  GastoSuelto,
  IngresoDetalle,
  Reserva,
  SalarioExtra,
  SalarioPersona,
  TipoIngreso,
  eur2,
  hoy,
  nuevoId,
  resumenAutonomo,
  resumenSalario,
  salarioVacio,
} from '../store';

function parseNum(texto: string): number {
  const n = Number(texto.replace(/\./g, '').replace(',', '.'));
  return Number.isFinite(n) && n > 0 ? n : 0;
}

// Campo de importe: acepta coma decimal y no pelea con lo que se escribe.
function ImporteInput({
  valor,
  onChange,
  etiqueta,
}: {
  valor: number;
  onChange: (v: number) => void;
  etiqueta: string;
}) {
  const [texto, setTexto] = useState(valor ? String(valor).replace('.', ',') : '');
  return (
    <input
      type="text"
      inputMode="decimal"
      aria-label={etiqueta}
      placeholder="0,00 €"
      value={texto}
      onChange={(e) => {
        setTexto(e.target.value);
        onChange(parseNum(e.target.value));
      }}
      onBlur={() => setTexto(valor ? String(valor).replace('.', ',') : '')}
    />
  );
}

function EnteroInput({
  valor,
  onChange,
  etiqueta,
}: {
  valor: number;
  onChange: (v: number) => void;
  etiqueta: string;
}) {
  const [texto, setTexto] = useState(valor ? String(valor) : '');
  return (
    <input
      type="text"
      inputMode="numeric"
      aria-label={etiqueta}
      placeholder="0"
      value={texto}
      onChange={(e) => {
        const limpio = e.target.value.replace(/[^0-9]/g, '');
        setTexto(limpio);
        onChange(limpio ? Number(limpio) : 0);
      }}
      onBlur={() => setTexto(valor ? String(valor) : '')}
    />
  );
}

// Foto del recibo asociada a un gasto fijo o a una cuota (luz, agua, compra…).
function FotoRecibo({
  recibo,
  concepto,
  onCambiar,
}: {
  recibo?: DocMeta;
  concepto: string;
  onCambiar: (r: DocMeta | undefined) => void;
}) {
  const camaraRef = useRef<HTMLInputElement>(null);
  const galeriaRef = useRef<HTMLInputElement>(null);
  const [url, setUrl] = useState('');
  const [ampliada, setAmpliada] = useState(false);
  const [ocupado, setOcupado] = useState(false);

  useEffect(() => {
    let viva = true;
    let creada = '';
    if (recibo) {
      urlDoc(recibo)
        .then((u) => {
          creada = u;
          if (viva) setUrl(u);
        })
        .catch(() => viva && setUrl(''));
    } else {
      setUrl('');
    }
    return () => {
      viva = false;
      if (creada) URL.revokeObjectURL(creada);
    };
  }, [recibo]);

  const elegir = async (file: File | undefined) => {
    if (!file) return;
    setOcupado(true);
    try {
      const blob = file.type.startsWith('image/') ? await reducirImagen(file) : file;
      const meta = await guardarDoc({
        id: nuevoId(),
        nombre: `Recibo ${concepto || 'gasto'}.jpg`,
        tipo: blob.type || 'image/jpeg',
        blob,
      });
      if (recibo) await borrarDoc(recibo);
      onCambiar(meta);
    } finally {
      setOcupado(false);
    }
  };

  const quitar = async () => {
    if (recibo) await borrarDoc(recibo);
    onCambiar(undefined);
  };

  return (
    <div style={{ margin: '10px 0' }}>
      <input
        ref={camaraRef}
        type="file"
        accept="image/*"
        capture="environment"
        aria-label="Hacer foto del recibo con la cámara"
        style={{ display: 'none' }}
        onChange={(e) => {
          void elegir(e.target.files?.[0]);
          e.target.value = '';
        }}
      />
      <input
        ref={galeriaRef}
        type="file"
        accept="image/*"
        aria-label="Elegir foto del recibo de la galería"
        style={{ display: 'none' }}
        onChange={(e) => {
          void elegir(e.target.files?.[0]);
          e.target.value = '';
        }}
      />
      {recibo && url ? (
        <>
          <button
            type="button"
            onClick={() => setAmpliada(true)}
            aria-label="Ver la foto del recibo en grande"
            style={{ display: 'block', width: '100%', padding: 0, border: 0, background: 'none' }}
          >
            <img
              src={url}
              alt={`Recibo de ${concepto || 'este gasto'}`}
              style={{ width: '100%', maxHeight: 220, objectFit: 'cover', borderRadius: 12 }}
            />
          </button>
          <p className="pequeno gris" style={{ margin: '4px 0' }}>
            Toca la foto para verla en grande.
          </p>
        </>
      ) : null}
      <p className="pequeno" style={{ margin: '4px 0' }}>
        <b>{recibo ? 'Cambiar la foto del recibo:' : 'Foto del recibo:'}</b>
      </p>
      <button
        type="button"
        className="btn sec"
        disabled={ocupado}
        onClick={() => camaraRef.current?.click()}
      >
        {ocupado ? '⏳ Guardando foto…' : '📷 Hacer foto'}
      </button>
      <button
        type="button"
        className="btn sec"
        disabled={ocupado}
        onClick={() => galeriaRef.current?.click()}
      >
        🖼️ Elegir de la galería
      </button>
      {recibo ? (
        <button type="button" className="btn rojo" onClick={() => void quitar()}>
          🗑️ Quitar foto del recibo
        </button>
      ) : null}
      {ampliada && url ? (
        <div
          role="dialog"
          aria-label="Foto del recibo ampliada"
          onClick={() => setAmpliada(false)}
          style={{
            position: 'fixed',
            inset: 0,
            background: 'rgba(0,0,0,0.92)',
            zIndex: 50,
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            padding: 16,
          }}
        >
          <img
            src={url}
            alt={`Recibo de ${concepto || 'este gasto'}`}
            style={{ maxWidth: '100%', maxHeight: '82vh', objectFit: 'contain' }}
          />
          <button type="button" className="btn" style={{ marginTop: 14 }}>
            ✕ Cerrar
          </button>
        </div>
      ) : null}
    </div>
  );
}

const tarjeta: CSSProperties = {
  border: '1px solid var(--borde)',
  borderRadius: 12,
  padding: 14,
  marginBottom: 12,
};


// ---- Registro completo: listado de salario, gastos, cuotas, reservas y resto ----
type TipoRegistro = 'Salario' | 'Ingreso' | 'Gasto fijo' | 'Cuota' | 'Reserva' | 'Gasto suelto' | 'Resto' | 'Estimación año';
interface FilaRegistro {
  clave: string;
  persona: string;
  tipo: TipoRegistro;
  concepto: string;
  detalle: string;
  importe: number; // positivo suma (salario), negativo resta
  fecha?: string; // ISO, si se sabe cuándo se apuntó
}
const ORDEN_TIPO: Record<TipoRegistro, number> = {
  Salario: 0,
  Ingreso: 1,
  'Gasto fijo': 2,
  Cuota: 3,
  Reserva: 4,
  'Gasto suelto': 5,
  Resto: 6,
  'Estimación año': 7,
};
const NOMBRE_TIPO_INGRESO: Record<TipoIngreso, string> = {
  evento: 'Evento',
  venta: 'Venta',
  factura: 'Factura',
};
const ICONO_TIPO: Record<TipoRegistro, string> = {
  Salario: '💶',
  Ingreso: '🎪',
  'Gasto fijo': '🧾',
  Cuota: '🛒',
  Reserva: '🐷',
  'Gasto suelto': '🥤',
  Resto: '✅',
  'Estimación año': '📅',
};

function fechaBonita(iso?: string): string {
  if (!iso) return 'Sin fecha';
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return 'Sin fecha';
  return d.toLocaleDateString('es-ES', { day: 'numeric', month: 'short', year: 'numeric' });
}

function filasDePersona(datos: SalarioPersona): FilaRegistro[] {
  const filas: FilaRegistro[] = [
    {
      clave: `salario-${datos.persona}`,
      persona: datos.persona,
      tipo: 'Salario',
      concepto: `Salario de ${datos.persona}`,
      detalle: 'Lo que percibe al mes',
      importe: Number(datos.salario) || 0,
    },
  ];
  for (const x of datos.salariosExtra || []) {
    filas.push({
      clave: `salario-extra-${x.id}`,
      persona: datos.persona,
      tipo: 'Salario',
      concepto: x.concepto || 'Salario extra sin nombre',
      detalle: 'Salario extra de cada mes: suma en el total de ingresos',
      importe: Number(x.importe) || 0,
      fecha: x.creadoEn,
    });
  }
  for (const g of datos.gastosFijos) {
    filas.push({
      clave: `gasto-${g.id}`,
      persona: datos.persona,
      tipo: 'Gasto fijo',
      concepto: g.concepto || 'Gasto fijo sin nombre',
      detalle: g.recibo ? 'Con foto del recibo 📷' : 'Gasto de cada mes',
      importe: -(Number(g.importe) || 0),
      fecha: g.creadoEn,
    });
  }
  for (const c of datos.cuotas) {
    filas.push({
      clave: `cuota-${c.id}`,
      persona: datos.persona,
      tipo: 'Cuota',
      concepto: c.concepto || 'Compra a cuotas sin nombre',
      detalle:
        c.cuotasQuedan > 0
          ? `Quedan ${c.cuotasQuedan} cuota(s)${c.cuotasTotales ? ` de ${c.cuotasTotales}` : ''} · faltan ${eur2((Number(c.importeCuota) || 0) * c.cuotasQuedan)}${c.recibo ? ' · con recibo 📷' : ''}`
          : 'Sin cuotas pendientes, este mes no resta',
      importe: c.cuotasQuedan > 0 ? -(Number(c.importeCuota) || 0) : 0,
      fecha: c.creadoEn,
    });
  }
  for (const x of datos.reservas) {
    filas.push({
      clave: `reserva-${x.id}`,
      persona: datos.persona,
      tipo: 'Reserva',
      concepto: x.concepto || 'Reserva sin nombre',
      detalle: x.objetivo ? `Objetivo ${eur2(x.objetivo)}` : 'Apartado cada mes',
      importe: -(Number(x.importeMensual) || 0),
      fecha: x.creadoEn,
    });
  }
  const mesActual = hoy().slice(0, 7);
  for (const g of datos.gastosSueltos || []) {
    filas.push({
      clave: `suelto-${g.id}`,
      persona: datos.persona,
      tipo: 'Gasto suelto',
      concepto: g.concepto || 'Gasto suelto sin nombre',
      detalle: (g.fecha || '').startsWith(mesActual)
        ? 'Gasto suelto de este mes: resta en el pronóstico'
        : 'Gasto suelto de otro mes: no resta este mes',
      importe: -(Number(g.importe) || 0),
      fecha: g.fecha,
    });
  }
  for (const i of datos.ingresos || []) {
    filas.push({
      clave: `ingreso-${i.id}`,
      persona: datos.persona,
      tipo: 'Ingreso',
      concepto: i.nombre || `${NOMBRE_TIPO_INGRESO[i.tipo] || 'Ingreso'} sin nombre`,
      detalle: `${NOMBRE_TIPO_INGRESO[i.tipo] || 'Ingreso'} · previsto ${eur2(i.importePrevisto)}${i.importeReal ? ` · real ${eur2(i.importeReal)}` : ''} · gastos ${eur2(i.gastosAsociados || 0)}`,
      importe: (Number(i.importePrevisto) || 0) - (Number(i.gastosAsociados) || 0),
      fecha: i.fecha,
    });
  }
  for (const i of datos.ingresosDetalle || []) {
    filas.push({
      clave: `detalle-${i.id}`,
      persona: datos.persona,
      tipo: 'Ingreso',
      concepto: i.concepto,
      detalle: `${i.tipo === 'venta' ? 'Venta' : i.tipo === 'salario' ? 'Salario apuntado' : i.tipo === 'otro' ? 'Otra cosa' : i.tipo}${i.contraparte ? ` · ${i.contraparte}` : ''}${i.lugar ? ` · ${i.lugar}` : ''}${i.bruto ? ` · bruto ${eur2(i.bruto)}` : ''}${i.descuentos ? ` · descuentos ${eur2(i.descuentos)}` : ''}`,
      importe: Number(i.importe) || 0,
      fecha: i.fecha,
    });
  }
  const r = resumenSalario(datos);
  if (datos.modo === 'autonomo') {
    const a = resumenAutonomo(datos);
    filas.push({
      clave: `estimacion-${datos.persona}`,
      persona: datos.persona,
      tipo: 'Estimación año',
      concepto: `Estimación ${a.anio} de ${datos.persona}`,
      detalle: `Previstos ${eur2(a.previstos)} − gastos asociados ${eur2(a.gastosAsociados)} − gastos fijos/cuotas/reservas del año ${eur2(a.descuentosAnio)}`,
      importe: a.estimacionAnio,
    });
  }
  filas.push({
    clave: `resto-${datos.persona}`,
    persona: datos.persona,
    tipo: 'Resto',
    concepto: `Le queda para gastar a ${datos.persona}`,
    detalle: `Salarios ${eur2(r.salario)} − gastos ${eur2(r.gastosFijos)} − cuotas ${eur2(r.cuotas)} − reservas ${eur2(r.reservas)} − gastos sueltos del mes ${eur2(r.gastosSueltos)}`,
    importe: r.resto,
  });
  return filas;
}

function RegistroCompleto({
  personas,
  salarios,
  personaActual,
  onCerrar,
}: {
  personas: string[];
  salarios: Record<string, SalarioPersona>;
  personaActual: string;
  onCerrar: () => void;
}) {
  const [filtro, setFiltro] = useState(personaActual);
  const [orden, setOrden] = useState<'fecha' | 'tipo'>('tipo');
  const elegidas = filtro === 'Todas' ? personas : [filtro];
  const datos = elegidas.map((p) => salarios[p] || salarioVacio(p));
  const filas = datos.flatMap(filasDePersona);
  const ordenadas = [...filas].sort((a, b) => {
    if (orden === 'tipo') {
      return (
        ORDEN_TIPO[a.tipo] - ORDEN_TIPO[b.tipo] ||
        a.persona.localeCompare(b.persona) ||
        a.concepto.localeCompare(b.concepto)
      );
    }
    // Por fecha: primero lo más reciente; salario y resto (sin fecha) al principio y al final.
    const alFinal = (t: TipoRegistro) => t === 'Resto' || t === 'Estimación año';
    if (a.tipo === 'Salario' || alFinal(b.tipo)) return -1;
    if (b.tipo === 'Salario' || alFinal(a.tipo)) return 1;
    return (b.fecha || '').localeCompare(a.fecha || '') || a.concepto.localeCompare(b.concepto);
  });
  const totales = datos.reduce(
    (t, d) => {
      const r = resumenSalario(d);
      const a = resumenAutonomo(d);
      return {
        salario: t.salario + r.salario,
        gastosFijos: t.gastosFijos + r.gastosFijos,
        cuotas: t.cuotas + r.cuotas,
        reservas: t.reservas + r.reservas,
        gastosSueltos: t.gastosSueltos + r.gastosSueltos,
        resto: t.resto + r.resto,
        previstos: t.previstos + a.previstos,
        gastosAsociados: t.gastosAsociados + a.gastosAsociados,
        estimacionAnio: t.estimacionAnio + a.estimacionAnio,
        hayAutonomo: t.hayAutonomo || d.modo === 'autonomo',
      };
    },
    { salario: 0, gastosFijos: 0, cuotas: 0, reservas: 0, gastosSueltos: 0, resto: 0, previstos: 0, gastosAsociados: 0, estimacionAnio: 0, hayAutonomo: false }
  );
  const filaTotal = (texto: string, valor: number, resta = true) => (
    <div className="fila">
      <span>{texto}</span>
      <b>
        {resta && valor > 0 ? '− ' : ''}
        {eur2(valor)}
      </b>
    </div>
  );

  return (
    <div>
      <h1>📋 Registro completo</h1>
      <p className="gris" style={{ marginTop: 0 }}>
        Todos los registros: salario e ingresos, gastos fijos, cuotas, reservas, gastos sueltos y lo que queda.
      </p>
      <Campo label="Persona">
        <select value={filtro} onChange={(e) => setFiltro(e.target.value)}>
          <option value="Todas">Todas las personas</option>
          {personas.map((p) => (
            <option key={p} value={p}>
              {p}
            </option>
          ))}
        </select>
      </Campo>
      <p className="pequeno" style={{ margin: '4px 0' }}>
        <b>Ordenar el listado:</b>
      </p>
      <div style={{ display: 'flex', gap: 8 }}>
        <button
          type="button"
          className={orden === 'tipo' ? 'btn' : 'btn sec'}
          style={{ flex: 1 }}
          onClick={() => setOrden('tipo')}
        >
          Por tipo
        </button>
        <button
          type="button"
          className={orden === 'fecha' ? 'btn' : 'btn sec'}
          style={{ flex: 1 }}
          onClick={() => setOrden('fecha')}
        >
          Por fecha
        </button>
      </div>

      <h2>Totales{filtro === 'Todas' ? ' (todas las personas)' : ` de ${filtro}`}</h2>
      <div style={tarjeta}>
        {filaTotal('💶 Salario', totales.salario, false)}
        {totales.hayAutonomo ? filaTotal('🎪 Ingresos previstos del año', totales.previstos, false) : null}
        {totales.hayAutonomo ? filaTotal('🎪 Gastos asociados a ingresos', totales.gastosAsociados) : null}
        {totales.hayAutonomo ? filaTotal('📅 Estimación del año', totales.estimacionAnio, false) : null}
        {filaTotal('🧾 Gastos fijos', totales.gastosFijos)}
        {filaTotal('🛒 Cuotas de este mes', totales.cuotas)}
        {filaTotal('🐷 Reservas', totales.reservas)}
        {filaTotal('🥤 Gastos sueltos de este mes', totales.gastosSueltos)}
        <div className="fila" style={{ borderBottom: 0, fontSize: 18 }}>
          <span>
            <b>✅ Resto para gastar</b>
          </span>
          <b style={{ color: totales.resto < 0 ? 'var(--rojo)' : 'var(--azul-o)' }}>
            {eur2(totales.resto)}
          </b>
        </div>
      </div>

      <h2>Listado ({ordenadas.length} registros)</h2>
      {ordenadas.map((f) => (
        <div key={f.clave} style={{ ...tarjeta, padding: 12 }}>
          <div className="fila" style={{ borderBottom: 0, alignItems: 'flex-start' }}>
            <span>
              <b>
                {ICONO_TIPO[f.tipo]} {f.concepto}
              </b>
              <br />
              <span className="pequeno gris">
                {f.tipo} · {f.persona} · {fechaBonita(f.fecha)}
                <br />
                {f.detalle}
              </span>
            </span>
            <b
              style={{
                whiteSpace: 'nowrap',
                color:
                  f.tipo === 'Resto'
                    ? f.importe < 0
                      ? 'var(--rojo)'
                      : 'var(--azul-o)'
                    : undefined,
              }}
            >
              {f.importe > 0 && f.tipo !== 'Resto' ? '+ ' : f.importe < 0 ? '− ' : ''}
              {eur2(Math.abs(f.importe))}
            </b>
          </div>
        </div>
      ))}
      <button type="button" className="btn" onClick={onCerrar}>
        ‹ Volver a Ingresos
      </button>
    </div>
  );
}

export default function Salario({
  miembrosExtra,
  salarios,
  onCambiar,
  onNuevoMiembro,
}: {
  miembrosExtra: string[];
  salarios: Record<string, SalarioPersona>;
  onCambiar: (persona: string, datos: SalarioPersona) => void;
  onNuevoMiembro: (nombre: string) => void;
}) {
  const personas = miembrosExtra.length > 0 ? Array.from(new Set(miembrosExtra)) : ['Yo'];
  const [persona, setPersona] = useState(personas[0]);
  const [nuevaPersona, setNuevaPersona] = useState('');
  const [verRegistro, setVerRegistro] = useState(false);
  // Formulario de ingreso según el tipo elegido en el desplegable
  const [tipoIngresoSel, setTipoIngresoSel] = useState('');
  const [nombreTipoNuevo, setNombreTipoNuevo] = useState('');
  const [ingConcepto, setIngConcepto] = useState('');
  const [ingContraparte, setIngContraparte] = useState('');
  const [ingPersona, setIngPersona] = useState('');
  const [ingImporte, setIngImporte] = useState(0);
  const [ingBruto, setIngBruto] = useState(0);
  const [ingNeto, setIngNeto] = useState(0);
  const [ingDescuentos, setIngDescuentos] = useState(0);
  const [ingFecha, setIngFecha] = useState(hoy());
  const [ingLugar, setIngLugar] = useState('');
  const [ingNota, setIngNota] = useState('');
  const [ingError, setIngError] = useState('');
  const actual: SalarioPersona = salarios[persona] || salarioVacio(persona);
  const r = resumenSalario(actual);
  const sueltosMes = (actual.gastosSueltos || [])
    .filter((g) => (g.fecha || '').startsWith(hoy().slice(0, 7)))
    .sort((a, b) => (b.fecha || '').localeCompare(a.fecha || ''));

  const cambiar = (patch: Partial<SalarioPersona>) =>
    onCambiar(persona, { ...actual, ...patch, persona });

  const cambiarSalarioExtra = (id: string, patch: Partial<SalarioExtra>) =>
    cambiar({
      salariosExtra: (actual.salariosExtra || []).map((x) => (x.id === id ? { ...x, ...patch } : x)),
    });
  const cambiarGasto = (id: string, patch: Partial<GastoFijo>) =>
    cambiar({
      gastosFijos: actual.gastosFijos.map((g) => (g.id === id ? { ...g, ...patch } : g)),
    });
  const cambiarCuota = (id: string, patch: Partial<CuotaCompra>) =>
    cambiar({ cuotas: actual.cuotas.map((c) => (c.id === id ? { ...c, ...patch } : c)) });
  const cambiarReserva = (id: string, patch: Partial<Reserva>) =>
    cambiar({ reservas: actual.reservas.map((x) => (x.id === id ? { ...x, ...patch } : x)) });
  const cambiarSuelto = (id: string, patch: Partial<GastoSuelto>) =>
    cambiar({
      gastosSueltos: (actual.gastosSueltos || []).map((g) => (g.id === id ? { ...g, ...patch } : g)),
    });

  const crearTipoIngresoPropio = () => {
    const nombre = nombreTipoNuevo.trim();
    if (!nombre) {
      setIngError('Escribe el nombre del nuevo formulario de ingreso.');
      return;
    }
    const existentes = actual.tiposIngresoPropios || [];
    if (!existentes.some((t) => t.toLowerCase() === nombre.toLowerCase())) {
      cambiar({ tiposIngresoPropios: [...existentes, nombre] });
    }
    setTipoIngresoSel(`propio:${nombre}`);
    setNombreTipoNuevo('');
    setIngError('');
  };

  const guardarIngreso = () => {
    const esPropio = tipoIngresoSel.startsWith('propio:');
    const tipo = esPropio ? tipoIngresoSel.slice('propio:'.length) : tipoIngresoSel;
    if (!tipo) {
      setIngError('Elige primero el tipo de ingreso en el desplegable.');
      return;
    }
    let detalle: IngresoDetalle;
    let patch: Partial<SalarioPersona> = {};
    if (tipo === 'venta') {
      if (!ingConcepto.trim() || ingImporte <= 0) {
        setIngError('En una venta hace falta qué vendiste y el precio.');
        return;
      }
      detalle = {
        id: nuevoId(), tipo, concepto: ingConcepto.trim(), persona,
        contraparte: ingContraparte.trim() || undefined, importe: ingImporte,
        fecha: ingFecha || hoy(), lugar: ingLugar.trim() || undefined,
        nota: ingNota.trim() || undefined, creadoEn: new Date().toISOString(),
      };
    } else if (tipo === 'salario') {
      const nombre = ingPersona.trim() || persona;
      const neto = ingNeto > 0 ? ingNeto : Math.max(ingBruto - ingDescuentos, 0);
      if (neto <= 0) {
        setIngError('En un salario hace falta el importe neto (o el bruto y los descuentos).');
        return;
      }
      detalle = {
        id: nuevoId(), tipo, concepto: `Salario de ${nombre}`, persona: nombre,
        importe: neto, bruto: ingBruto || undefined, neto,
        descuentos: ingDescuentos || (ingBruto > neto ? ingBruto - neto : undefined),
        fecha: ingFecha || hoy(), nota: ingNota.trim() || undefined,
        creadoEn: new Date().toISOString(),
      };
      // El neto queda como salario del mes de esa persona para el pronóstico
      if (nombre === persona) {
        patch = { salario: neto };
      } else {
        const extras = actual.salariosExtra || [];
        const conceptoExtra = `Salario de ${nombre}`;
        patch = {
          salariosExtra: extras.some((x) => x.concepto === conceptoExtra)
            ? extras.map((x) => (x.concepto === conceptoExtra ? { ...x, importe: neto } : x))
            : [...extras, { id: nuevoId(), concepto: conceptoExtra, importe: neto, creadoEn: new Date().toISOString() }],
        };
      }
    } else {
      if (!ingConcepto.trim() || ingImporte <= 0) {
        setIngError('Hace falta el concepto y el importe del ingreso.');
        return;
      }
      detalle = {
        id: nuevoId(), tipo, concepto: ingConcepto.trim(), persona,
        contraparte: ingContraparte.trim() || undefined, importe: ingImporte,
        fecha: ingFecha || hoy(), lugar: ingLugar.trim() || undefined,
        nota: ingNota.trim() || undefined, creadoEn: new Date().toISOString(),
      };
    }
    cambiar({ ...patch, ingresosDetalle: [detalle, ...(actual.ingresosDetalle || [])] });
    setIngConcepto(''); setIngContraparte(''); setIngPersona('');
    setIngImporte(0); setIngBruto(0); setIngNeto(0); setIngDescuentos(0);
    setIngFecha(hoy()); setIngLugar(''); setIngNota(''); setIngError('');
  };

  const anadirPersona = () => {
    const n = nuevaPersona.trim();
    if (!n) return;
    onNuevoMiembro(n);
    setPersona(n);
    setNuevaPersona('');
  };

  const filaResumen = (texto: string, valor: number, resta = true) => (
    <div className="fila">
      <span>{texto}</span>
      <b>
        {resta && valor > 0 ? '− ' : ''}
        {eur2(valor)}
      </b>
    </div>
  );

  if (verRegistro) {
    return (
      <RegistroCompleto
        personas={personas}
        salarios={salarios}
        personaActual={persona}
        onCerrar={() => setVerRegistro(false)}
      />
    );
  }

  return (
    <div>
      <h1>💶 Ingresos</h1>
      <p className="gris" style={{ marginTop: 0 }}>
        Pon el salario de cada persona, sus gastos fijos, las cuotas de compras, lo que quiera
        reservar y sus gastos sueltos. VEXA resta todo y te dice cuánto queda para gastar en el mes.
      </p>

      <Campo label="Persona">
        <select value={persona} onChange={(e) => setPersona(e.target.value)}>
          {personas.map((p) => (
            <option key={p} value={p}>
              {p}
            </option>
          ))}
        </select>
      </Campo>

      <div style={{ display: 'flex', gap: 8, marginBottom: 18 }}>
        <input
          type="text"
          aria-label="Nombre de otra persona"
          placeholder="Otra persona (nombre)"
          value={nuevaPersona}
          onChange={(e) => setNuevaPersona(e.target.value)}
        />
        <button
          type="button"
          className="btn sec peq"
          style={{ height: 46 }}
          onClick={anadirPersona}
        >
          + Añadir
        </button>
      </div>

      <h2>Añadir un ingreso</h2>
      <Campo label="Tipo de ingreso">
        <select
          value={tipoIngresoSel}
          onChange={(e) => {
            setTipoIngresoSel(e.target.value);
            setIngError('');
          }}
          aria-label="Tipo de ingreso"
        >
          <option value="">Elige el tipo de ingreso…</option>
          <option value="venta">Venta</option>
          <option value="salario">Salario</option>
          <option value="otro">Otra cosa</option>
          {(actual.tiposIngresoPropios || []).map((t) => (
            <option key={t} value={`propio:${t}`}>
              {t}
            </option>
          ))}
        </select>
      </Campo>

      <div style={{ display: 'flex', gap: 8, marginBottom: 14 }}>
        <input
          type="text"
          aria-label="Nombre del nuevo formulario de ingreso"
          placeholder="Nombre de otro formulario (ej. Alquiler)"
          value={nombreTipoNuevo}
          onChange={(e) => setNombreTipoNuevo(e.target.value)}
        />
        <button
          type="button"
          className="btn sec peq"
          style={{ height: 46 }}
          onClick={crearTipoIngresoPropio}
        >
          + Crear otro formulario
        </button>
      </div>

      {tipoIngresoSel === 'venta' && (
        <div style={tarjeta}>
          <Campo label="¿Qué vendiste?">
            <input value={ingConcepto} onChange={(e) => setIngConcepto(e.target.value)} placeholder="Ej. Bicicleta, sofá, móvil…" />
          </Campo>
          <Campo label="¿A quién se lo vendiste?">
            <input value={ingContraparte} onChange={(e) => setIngContraparte(e.target.value)} placeholder="Nombre del comprador" />
          </Campo>
          <Campo label="Precio de venta (€)">
            <ImporteInput key={`venta-precio-${(actual.ingresosDetalle || []).length}`} etiqueta="Precio de venta en euros" valor={ingImporte} onChange={setIngImporte} />
          </Campo>
          <Campo label="Fecha de la venta">
            <input type="date" value={ingFecha} onChange={(e) => setIngFecha(e.target.value)} />
          </Campo>
          <Campo label="¿Dónde fue la venta?">
            <input value={ingLugar} onChange={(e) => setIngLugar(e.target.value)} placeholder="Ej. Wallapop, mercadillo, en casa…" />
          </Campo>
          <Campo label="Nota (opcional)">
            <input value={ingNota} onChange={(e) => setIngNota(e.target.value)} />
          </Campo>
        </div>
      )}

      {tipoIngresoSel === 'salario' && (
        <div style={tarjeta}>
          <Campo label="¿De quién es el salario? (nombre)">
            <input value={ingPersona} onChange={(e) => setIngPersona(e.target.value)} placeholder={persona} />
          </Campo>
          <Campo label="Salario bruto (€)">
            <ImporteInput key={`sal-bruto-${(actual.ingresosDetalle || []).length}`} etiqueta="Salario bruto en euros" valor={ingBruto} onChange={setIngBruto} />
          </Campo>
          <Campo label="Descuentos (€)">
            <ImporteInput key={`sal-desc-${(actual.ingresosDetalle || []).length}`} etiqueta="Descuentos del salario en euros" valor={ingDescuentos} onChange={setIngDescuentos} />
          </Campo>
          <Campo label="Salario neto (€)">
            <ImporteInput key={`sal-neto-${(actual.ingresosDetalle || []).length}`} etiqueta="Salario neto en euros" valor={ingNeto} onChange={setIngNeto} />
          </Campo>
          {ingBruto > 0 && (
            <p className="gris pequeno">
              Bruto {eur2(ingBruto)} − descuentos {eur2(ingDescuentos)} ={' '}
              <b>{eur2(Math.max(ingBruto - ingDescuentos, 0))}</b>
              {ingNeto > 0 && ingNeto !== Math.max(ingBruto - ingDescuentos, 0)
                ? ` · neto apuntado: ${eur2(ingNeto)}`
                : ''}
            </p>
          )}
          <Campo label="Fecha del salario">
            <input type="date" value={ingFecha} onChange={(e) => setIngFecha(e.target.value)} />
          </Campo>
          <Campo label="Nota (opcional)">
            <input value={ingNota} onChange={(e) => setIngNota(e.target.value)} placeholder="Ej. Empresa, paga extra…" />
          </Campo>
        </div>
      )}

      {tipoIngresoSel !== '' && tipoIngresoSel !== 'venta' && tipoIngresoSel !== 'salario' && (
        <div style={tarjeta}>
          <Campo label={tipoIngresoSel === 'otro' ? '¿De qué es el ingreso?' : `Concepto (${tipoIngresoSel.replace('propio:', '')})`}>
            <input value={ingConcepto} onChange={(e) => setIngConcepto(e.target.value)} placeholder="Ej. Devolución, regalo, alquiler cobrado…" />
          </Campo>
          <Campo label="Importe (€)">
            <ImporteInput key={`otro-importe-${(actual.ingresosDetalle || []).length}`} etiqueta="Importe del ingreso en euros" valor={ingImporte} onChange={setIngImporte} />
          </Campo>
          <Campo label="¿De quién viene? (opcional)">
            <input value={ingContraparte} onChange={(e) => setIngContraparte(e.target.value)} />
          </Campo>
          <Campo label="Fecha">
            <input type="date" value={ingFecha} onChange={(e) => setIngFecha(e.target.value)} />
          </Campo>
          <Campo label="¿Dónde? (opcional)">
            <input value={ingLugar} onChange={(e) => setIngLugar(e.target.value)} />
          </Campo>
          <Campo label="Nota (opcional)">
            <input value={ingNota} onChange={(e) => setIngNota(e.target.value)} />
          </Campo>
        </div>
      )}

      {ingError && <p className="aviso" role="alert">{ingError}</p>}
      {tipoIngresoSel !== '' && (
        <button type="button" className="btn" onClick={guardarIngreso}>
          Guardar ingreso
        </button>
      )}

      {(actual.ingresosDetalle || []).length > 0 && (
        <>
          <h2>Ingresos apuntados</h2>
          {[...(actual.ingresosDetalle || [])]
            .sort((a, b) => b.fecha.localeCompare(a.fecha))
            .map((i) => (
              <div key={i.id} style={{ ...tarjeta, padding: 12 }}>
                <div className="fila" style={{ borderBottom: 0, alignItems: 'flex-start' }}>
                  <span>
                    <b>{i.concepto}</b>
                    <br />
                    <span className="pequeno gris">
                      {i.tipo === 'venta' ? 'Venta' : i.tipo === 'salario' ? 'Salario' : i.tipo === 'otro' ? 'Otra cosa' : i.tipo}
                      {' · '}{i.fecha}
                      {i.contraparte ? ` · ${i.tipo === 'venta' ? 'Comprador' : 'De'}: ${i.contraparte}` : ''}
                      {i.lugar ? ` · ${i.lugar}` : ''}
                      {i.bruto ? ` · Bruto ${eur2(i.bruto)}` : ''}
                      {i.descuentos ? ` · Descuentos ${eur2(i.descuentos)}` : ''}
                      {i.nota ? ` · ${i.nota}` : ''}
                    </span>
                  </span>
                  <b style={{ whiteSpace: 'nowrap' }}>+ {eur2(i.importe)}</b>
                </div>
                <button
                  type="button"
                  className="btn rojo peq"
                  onClick={() => {
                    if (window.confirm(`¿Borrar el ingreso «${i.concepto}» de ${eur2(i.importe)}?`)) {
                      cambiar({ ingresosDetalle: (actual.ingresosDetalle || []).filter((x) => x.id !== i.id) });
                    }
                  }}
                >
                  🗑️ Borrar
                </button>
              </div>
            ))}
        </>
      )}

      <div
        className="resumen"
        style={r.resto < 0 ? { background: 'var(--rojo)' } : undefined}
        aria-live="polite"
      >
        <div className="pequeno">
          {r.resto < 0
            ? `⚠️ A ${persona} le falta dinero este mes`
            : `Te queda para gastar este mes (${persona})`}
        </div>
        <div className="v">{eur2(r.resto)}</div>
        <div className="x">
          Ingresos {eur2(r.salario + r.otrosIngresos)} − gastos fijos {eur2(r.gastosFijos)} − cuotas{' '}
          {eur2(r.cuotas)} − reservas {eur2(r.reservas)} − gastos sueltos {eur2(r.gastosSueltos)}
        </div>
      </div>

      <button type="button" className="btn" onClick={() => setVerRegistro(true)}>
        📋 Ver registro completo
      </button>

          <h2>Salario del mes</h2>
          <Campo label={`Salario que percibe ${persona} (€ al mes)`}>
            <ImporteInput
              key={`salario-${persona}`}
              etiqueta="Salario mensual en euros"
              valor={actual.salario}
              onChange={(v) => cambiar({ salario: v })}
            />
          </Campo>
          <p className="gris pequeno">
            ¿Entra otro salario en casa? Añade el segundo, el tercero y los que hagan falta:
            se suman al principal para llevar el cómputo familiar del mes.
          </p>
          {(actual.salariosExtra || []).map((x, idx) => (
            <div key={x.id} style={tarjeta}>
              <Campo label={`Salario extra ${idx + 2} (de quién o de qué es)`}>
                <input
                  type="text"
                  aria-label="Concepto del salario extra"
                  placeholder="Ej.: Salario de Adriana / Pensión / Segundo trabajo"
                  value={x.concepto}
                  onChange={(e) => cambiarSalarioExtra(x.id, { concepto: e.target.value })}
                />
              </Campo>
              <Campo label="Importe al mes (€)">
                <ImporteInput
                  etiqueta={`Importe de ${x.concepto || 'salario extra'}`}
                  valor={x.importe}
                  onChange={(v) => cambiarSalarioExtra(x.id, { importe: v })}
                />
              </Campo>
              <button
                type="button"
                className="btn rojo"
                onClick={() => {
                  if (window.confirm(`¿Borrar el salario «${x.concepto || 'sin nombre'}» de ${eur2(x.importe)} al mes?`)) {
                    cambiar({ salariosExtra: (actual.salariosExtra || []).filter((y) => y.id !== x.id) });
                  }
                }}
              >
                🗑️ Borrar este salario
              </button>
            </div>
          ))}
          <button
            type="button"
            className="btn"
            onClick={() =>
              cambiar({
                salariosExtra: [
                  ...(actual.salariosExtra || []),
                  { id: nuevoId(), concepto: '', importe: 0, creadoEn: new Date().toISOString() },
                ],
              })
            }
          >
            + Añadir salario
          </button>
          {filaResumen('Total ingresos (todos los salarios)', r.salario, false)}

      <h2>Gastos fijos del mes</h2>
      {actual.gastosFijos.length === 0 && (
        <p className="gris pequeno">
          Todavía no hay gastos fijos. Añade el alquiler, la luz, el teléfono…
        </p>
      )}
      {actual.gastosFijos.map((g) => (
        <div key={g.id} style={tarjeta}>
          <Campo label="Gasto fijo (qué es)">
            <input
              type="text"
              aria-label="Concepto del gasto fijo"
              placeholder="Ej.: Alquiler"
              value={g.concepto}
              onChange={(e) => cambiarGasto(g.id, { concepto: e.target.value })}
            />
          </Campo>
          <Campo label="Importe al mes (€)">
            <ImporteInput
              etiqueta={`Importe de ${g.concepto || 'gasto fijo'}`}
              valor={g.importe}
              onChange={(v) => cambiarGasto(g.id, { importe: v })}
            />
          </Campo>
          <FotoRecibo
            recibo={g.recibo}
            concepto={g.concepto}
            onCambiar={(recibo) => cambiarGasto(g.id, { recibo })}
          />
          <button
            type="button"
            className="btn rojo"
            onClick={() =>
              cambiar({ gastosFijos: actual.gastosFijos.filter((x) => x.id !== g.id) })
            }
          >
            🗑️ Quitar este gasto
          </button>
        </div>
      ))}
      <button
        type="button"
        className="btn"
        onClick={() =>
          cambiar({
            gastosFijos: [...actual.gastosFijos, { id: nuevoId(), concepto: '', importe: 0, creadoEn: new Date().toISOString() }],
          })
        }
      >
        + Nuevo gasto fijo
      </button>
      {filaResumen('Total gastos fijos', r.gastosFijos)}

      <h2>Cuotas de compras</h2>
      {actual.cuotas.length === 0 && (
        <p className="gris pequeno">
          Si compraste algo a cuotas, apúntalo aquí: cuánto pagas cada mes y cuántas cuotas te
          quedan.
        </p>
      )}
      {actual.cuotas.map((c) => (
        <div key={c.id} style={tarjeta}>
          <Campo label="Compra a cuotas (qué es)">
            <input
              type="text"
              aria-label="Concepto de la compra a cuotas"
              placeholder="Ej.: Televisor"
              value={c.concepto}
              onChange={(e) => cambiarCuota(c.id, { concepto: e.target.value })}
            />
          </Campo>
          <Campo label="Importe de cada cuota (€ al mes)">
            <ImporteInput
              etiqueta={`Cuota mensual de ${c.concepto || 'la compra'}`}
              valor={c.importeCuota}
              onChange={(v) => cambiarCuota(c.id, { importeCuota: v })}
            />
          </Campo>
          <div style={{ display: 'flex', gap: 10 }}>
            <div style={{ flex: 1 }}>
              <Campo label="Cuotas que quedan">
                <EnteroInput
                  etiqueta="Número de cuotas que quedan"
                  valor={c.cuotasQuedan}
                  onChange={(v) => cambiarCuota(c.id, { cuotasQuedan: v })}
                />
              </Campo>
            </div>
            <div style={{ flex: 1 }}>
              <Campo label="Cuotas en total">
                <EnteroInput
                  etiqueta="Número total de cuotas"
                  valor={c.cuotasTotales || 0}
                  onChange={(v) => cambiarCuota(c.id, { cuotasTotales: v })}
                />
              </Campo>
            </div>
          </div>
          <p className="pequeno" style={{ margin: '4px 0 0' }}>
            {c.cuotasQuedan > 0 ? (
              <>
                Este mes se restan <b>{eur2(c.importeCuota)}</b>. Te quedan{' '}
                <b>{c.cuotasQuedan} cuota(s)</b>
                {c.cuotasTotales ? ` de ${c.cuotasTotales}` : ''}: en total faltan por pagar{' '}
                <b>{eur2(c.importeCuota * c.cuotasQuedan)}</b>.
              </>
            ) : (
              <>✅ Sin cuotas pendientes: este mes no se resta nada por esta compra.</>
            )}
          </p>
          {c.cuotasQuedan > 0 && (
            <button
              type="button"
              className="btn sec"
              onClick={() => cambiarCuota(c.id, { cuotasQuedan: c.cuotasQuedan - 1 })}
            >
              ✅ Ya pagué una cuota (quedan {c.cuotasQuedan - 1})
            </button>
          )}
          <FotoRecibo
            recibo={c.recibo}
            concepto={c.concepto}
            onCambiar={(recibo) => cambiarCuota(c.id, { recibo })}
          />
          <button
            type="button"
            className="btn rojo"
            onClick={() => cambiar({ cuotas: actual.cuotas.filter((x) => x.id !== c.id) })}
          >
            🗑️ Quitar esta cuota
          </button>
        </div>
      ))}
      <button
        type="button"
        className="btn"
        onClick={() =>
          cambiar({
            cuotas: [
              ...actual.cuotas,
              { id: nuevoId(), concepto: '', importeCuota: 0, cuotasQuedan: 0, cuotasTotales: 0, creadoEn: new Date().toISOString() },
            ],
          })
        }
      >
        + Nueva cuota de compra
      </button>
      {filaResumen('Total cuotas de este mes', r.cuotas)}

      <h2>Reservas</h2>
      <p className="gris pequeno" style={{ marginTop: 0 }}>
        Dinero que apartas cada mes, por ejemplo para un pago a fin de año.
      </p>
      {actual.reservas.map((x) => (
        <div key={x.id} style={tarjeta}>
          <Campo label="Reserva (para qué es)">
            <input
              type="text"
              aria-label="Concepto de la reserva"
              placeholder="Ej.: Pago de fin de año"
              value={x.concepto}
              onChange={(e) => cambiarReserva(x.id, { concepto: e.target.value })}
            />
          </Campo>
          <Campo label="Importe a reservar cada mes (€)">
            <ImporteInput
              etiqueta={`Reserva mensual de ${x.concepto || 'la reserva'}`}
              valor={x.importeMensual}
              onChange={(v) => cambiarReserva(x.id, { importeMensual: v })}
            />
          </Campo>
          <Campo label="Objetivo total (€, si lo sabes)">
            <ImporteInput
              etiqueta="Objetivo total de la reserva"
              valor={x.objetivo || 0}
              onChange={(v) => cambiarReserva(x.id, { objetivo: v })}
            />
          </Campo>
          {x.objetivo && x.importeMensual > 0 ? (
            <p className="pequeno" style={{ margin: '4px 0 0' }}>
              Reservando {eur2(x.importeMensual)} al mes llegas a {eur2(x.objetivo)} en unos{' '}
              <b>{Math.ceil(x.objetivo / x.importeMensual)} mes(es)</b>.
            </p>
          ) : null}
          <button
            type="button"
            className="btn rojo"
            onClick={() => cambiar({ reservas: actual.reservas.filter((y) => y.id !== x.id) })}
          >
            🗑️ Quitar esta reserva
          </button>
        </div>
      ))}
      <button
        type="button"
        className="btn"
        onClick={() =>
          cambiar({
            reservas: [
              ...actual.reservas,
              { id: nuevoId(), concepto: '', importeMensual: 0, objetivo: 0, creadoEn: new Date().toISOString() },
            ],
          })
        }
      >
        + Nueva reserva
      </button>
      {filaResumen('Total reservas de este mes', r.reservas)}


      <h2>Gastos sueltos</h2>
      <p className="gris pequeno" style={{ marginTop: 0 }}>
        Gastos del día a día que no son fijos ni cuotas: una Coca-Cola, un helado… Apúntalos y
        se restan de lo que te queda este mes.
      </p>
      {sueltosMes.length === 0 && (
        <p className="gris pequeno">Todavía no hay gastos sueltos este mes.</p>
      )}
      {sueltosMes.map((g) => (
        <div key={g.id} style={tarjeta}>
          <Campo label="Gasto suelto (qué fue)">
            <input
              type="text"
              aria-label="Concepto del gasto suelto"
              placeholder="Ej.: Coca-Cola"
              value={g.concepto}
              onChange={(e) => cambiarSuelto(g.id, { concepto: e.target.value })}
            />
          </Campo>
          <Campo label="Importe (€)">
            <ImporteInput
              etiqueta={`Importe de ${g.concepto || 'gasto suelto'}`}
              valor={g.importe}
              onChange={(v) => cambiarSuelto(g.id, { importe: v })}
            />
          </Campo>
          <Campo label="Fecha">
            <input
              type="date"
              aria-label="Fecha del gasto suelto"
              value={g.fecha}
              onChange={(e) => cambiarSuelto(g.id, { fecha: e.target.value || hoy() })}
            />
          </Campo>
          <button
            type="button"
            className="btn rojo"
            onClick={() => {
              if (window.confirm(`¿Borrar el gasto «${g.concepto || 'sin nombre'}» de ${eur2(g.importe)}?`)) {
                cambiar({ gastosSueltos: (actual.gastosSueltos || []).filter((x) => x.id !== g.id) });
              }
            }}
          >
            🗑️ Borrar este gasto
          </button>
        </div>
      ))}
      <button
        type="button"
        className="btn"
        onClick={() =>
          cambiar({
            gastosSueltos: [
              { id: nuevoId(), concepto: '', importe: 0, fecha: hoy(), creadoEn: new Date().toISOString() },
              ...(actual.gastosSueltos || []),
            ],
          })
        }
      >
        + Nuevo gasto
      </button>
      {filaResumen('Total gastos sueltos de este mes', r.gastosSueltos)}

      <h2>Pronóstico del mes</h2>
      <div style={tarjeta}>
        {filaResumen('Salario principal', r.salarioPrincipal, false)}
        {r.salariosExtra > 0 ? filaResumen('Salarios extra', r.salariosExtra, false) : null}
        {r.otrosIngresos > 0 ? filaResumen('Ventas y otros ingresos de este mes', r.otrosIngresos, false) : null}
        {filaResumen('Total ingresos', r.salario + r.otrosIngresos, false)}
            {filaResumen('Gastos fijos', r.gastosFijos)}
            {filaResumen('Cuotas de compras', r.cuotas)}
            {filaResumen('Reservas', r.reservas)}
            {filaResumen('Gastos sueltos de este mes', r.gastosSueltos)}
            <div className="fila" style={{ borderBottom: 0, fontSize: 18 }}>
              <span>
                <b>Te queda para gastar</b>
              </span>
              <b style={{ color: r.resto < 0 ? 'var(--rojo)' : 'var(--azul-o)' }}>{eur2(r.resto)}</b>
            </div>
      </div>
      <p className="gris pequeno">
        Todo se guarda solo en este dispositivo y entra en la copia de seguridad y en la
        sincronización de Ajustes.
      </p>
    </div>
  );
}

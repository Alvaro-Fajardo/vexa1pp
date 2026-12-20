import { useState } from 'react';
import { Car, FileText, History, Paperclip, Printer, RotateCcw } from 'lucide-react';
import { Segmentado, Tile } from '../components';
import { DialogModal } from '../components/DialogModal';
import { DocViewerModal } from '../components/DocViewerModal';
import { InformeSaludModal } from '../components/InformeSaludModal';
import { LibroMantenimientoModal } from '../components/LibroMantenimientoModal';
import { RegistrosPdfModal } from '../components/RegistrosPdfModal';
import {
  CATS_BASE,
  DocMeta,
  FichaSalud,
  MESES,
  MIEMBROS,
  Registro,
  VehiculoPerfil,
  esRegistroCompletado,
  eur,
  fechaTxt,
  hoy,
  parse,
  rangoTxt,
  suma,
} from '../store';

type Agrupacion = 'categoria' | 'fecha' | 'miembro' | 'vehiculo';
type VistaHistorial = 'cronologico' | 'categoria';

function agruparRegistros(lista: Registro[], agrupar: Agrupacion): Map<string, Registro[]> {
  const grupos = new Map<string, Registro[]>();
  lista.forEach((r) => {
    const f = parse(r.fecha);
    const k =
      agrupar === 'categoria'
        ? r.categoria || 'Sin categoría'
        : agrupar === 'fecha'
        ? `${MESES[f.m - 1]} ${f.y}`
        : agrupar === 'miembro'
        ? r.miembro
        : r.vehiculo || 'Sin vehículo asignado';
    const arr = grupos.get(k);
    if (arr) arr.push(r);
    else grupos.set(k, [r]);
  });
  return grupos;
}

function TarjetaHistorial({
  r,
  onAbrir,
  onVerDoc,
  onReabrir,
  onBorrar,
}: {
  r: Registro;
  onAbrir: (id: string) => void;
  onVerDoc: (d: DocMeta) => void;
  onReabrir: (id: string) => void;
  onBorrar: (id: string) => void;
}) {
  const docs = r.docs || [];
  const [confirmBorrar, setConfirmBorrar] = useState(false);
  return (
    <div
      style={{
        background: '#ffffff',
        border: '1px solid var(--borde)',
        borderRadius: 12,
        padding: 14,
        marginBottom: 10,
      }}
    >
      <button
        type="button"
        onClick={() => onAbrir(r.id)}
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'flex-start',
          gap: 12,
          width: '100%',
          textAlign: 'left',
          background: 'none',
          border: 0,
          padding: 0,
        }}
      >
        <div style={{ minWidth: 0, flex: 1 }}>
          <div className="t1">{r.concepto}</div>
          <div className="t2" style={{ marginTop: 4 }}>
            {rangoTxt(r)}
            {r.miembro ? ` · ${r.miembro}` : ''}
            {r.vehiculo ? ` · ${r.vehiculo}` : ''}
            {r.kmIntervencion ? ` · ${r.kmIntervencion.toLocaleString('es-ES')} km` : ''}
          </div>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, marginTop: 8 }}>
            <span className="chip azulc" style={{ marginTop: 0 }}>
              {r.categoria}
            </span>
            {r.tipoSalud && (
              <span className="chip gris" style={{ marginTop: 0 }}>
                {r.tipoSalud}
              </span>
            )}
            {r.tipoIntervencion && (
              <span className="chip gris" style={{ marginTop: 0 }}>
                {r.tipoIntervencion}
              </span>
            )}
          </div>
        </div>

        <div className="der">
          <div className="t1">{r.esCita ? r.hora || '—' : eur(r.importe)}</div>
          <span className={'chip ' + (r.esCita ? 'gris' : 'pagado')}>
            {r.esCita ? 'Realizada' : 'Pagado'}
          </span>
        </div>
      </button>

      {docs.length > 0 && (
        <div
          style={{
            display: 'flex',
            flexWrap: 'wrap',
            gap: 6,
            marginTop: 10,
            paddingTop: 10,
            borderTop: '1px solid var(--borde)',
          }}
        >
          {docs.map((d) => (
            <button
              type="button"
              key={d.id}
              onClick={() => onVerDoc(d)}
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: 5,
                background: '#f5f8ff',
                border: '1px solid var(--borde)',
                borderRadius: 8,
                padding: '5px 10px',
                fontSize: 12,
                fontWeight: 600,
                color: 'var(--azul)',
              }}
            >
              <Paperclip size={13} />
              {d.tipo.startsWith('image/') ? '📷' : '📄'} {d.nombre}
            </button>
          ))}
        </div>
      )}

      <div
        style={{
          display: 'flex',
          justifyContent: 'flex-end',
          gap: 8,
          flexWrap: 'wrap',
          marginTop: 10,
          paddingTop: 10,
          borderTop: '1px solid var(--borde)',
        }}
      >
        <button
          type="button"
          className="btn sec peq"
          style={{ height: 'auto', minHeight: 44, fontSize: 14, padding: '8px 12px' }}
          onClick={() => onReabrir(r.id)}
        >
          <RotateCcw size={14} />
          Volver a pendiente
        </button>
        <button
          type="button"
          className="btn rojo peq"
          style={{ height: 'auto', minHeight: 44, fontSize: 14, padding: '8px 12px' }}
          aria-label={`Borrar este registro: ${r.concepto}`}
          onClick={() => setConfirmBorrar(true)}
        >
          🗑️ Borrar este registro
        </button>
      </div>
      <DialogModal
        open={confirmBorrar}
        title="¿Borrar este registro?"
        message={`Se borrará solo «${r.concepto}» (${rangoTxt(r)})${docs.length > 0 ? ` y sus ${docs.length} documento(s) adjuntos` : ''}. Los demás registros no se tocan. No se puede deshacer.`}
        confirmLabel="Sí, borrar este registro"
        cancelLabel="Cancelar, no borrar"
        danger
        onConfirm={() => {
          setConfirmBorrar(false);
          onBorrar(r.id);
        }}
        onCancel={() => setConfirmBorrar(false)}
      />
    </div>
  );
}

export default function Registros({
  registros,
  abrir,
  nuevo,
  onReabrir,
  onBorrarRegistro,
  extras,
  miembrosExtra,
  fichasSalud,
  vehiculosExtra,
  vehiculosPerfiles,
}: {
  registros: Registro[];
  abrir: (id: string) => void;
  nuevo: () => void;
  onReabrir: (id: string) => void;
  onBorrarRegistro: (id: string) => void;
  extras: string[];
  miembrosExtra: string[];
  fichasSalud: Record<string, FichaSalud>;
  vehiculosExtra: string[];
  vehiculosPerfiles: Record<string, VehiculoPerfil>;
}) {
  const [tipo, setTipo] = useState<'Todos' | 'Gastos' | 'Citas'>('Todos');
  const [cat, setCat] = useState('Todos');
  const [miembroFiltro, setMiembroFiltro] = useState('Todos');
  const [vehiculoFiltro, setVehiculoFiltro] = useState('Todos');
  const [agrupar, setAgrupar] = useState<Agrupacion>('categoria');
  const [q, setQ] = useState('');
  const [historialTipo, setHistorialTipo] = useState<'gastos' | 'citas' | null>(null);
  const [vistaHistorial, setVistaHistorial] = useState<VistaHistorial>('cronologico');
  const [docActivo, setDocActivo] = useState<DocMeta | null>(null);
  const [informeMiembro, setInformeMiembro] = useState<string | null>(null);
  const [libroVehiculo, setLibroVehiculo] = useState<string | null>(null);
  const [pdfExport, setPdfExport] = useState<{ titulo: string; lista: Registro[] } | null>(null);

  const hoyIso = hoy();

  const miembrosDisponibles = Array.from(
    new Set([
      ...MIEMBROS,
      ...miembrosExtra,
      ...Object.keys(fichasSalud),
      ...registros.map((r) => r.miembro),
    ])
  );

  const vehiculosDisponibles = Array.from(
    new Set([
      ...vehiculosExtra,
      ...Object.keys(vehiculosPerfiles),
      ...registros.map((r) => r.vehiculo).filter((v): v is string => Boolean(v)),
    ])
  );

  const qNorm = q.trim().toLowerCase();
  const coincideFiltros = (r: Registro) =>
    (cat === 'Todos' || r.categoria === cat) &&
    (miembroFiltro === 'Todos' || r.miembro === miembroFiltro) &&
    (vehiculoFiltro === 'Todos' || r.vehiculo === vehiculoFiltro) &&
    (!qNorm ||
      r.concepto.toLowerCase().includes(qNorm) ||
      r.categoria.toLowerCase().includes(qNorm) ||
      r.miembro.toLowerCase().includes(qNorm) ||
      (r.vehiculo || '').toLowerCase().includes(qNorm) ||
      (r.tipoIntervencion || '').toLowerCase().includes(qNorm) ||
      (r.taller || '').toLowerCase().includes(qNorm) ||
      (r.tipoSalud || '').toLowerCase().includes(qNorm));

  const gastosArchivadosTotal = registros
    .filter((r) => !r.esCita && esRegistroCompletado(r, hoyIso))
    .sort((a, b) => b.fecha.localeCompare(a.fecha));

  const citasArchivadasTotal = registros
    .filter((r) => r.esCita && esRegistroCompletado(r, hoyIso))
    .sort((a, b) => b.fecha.localeCompare(a.fecha));

  const gastosPendientesTotal = registros.filter(
    (r) => !r.esCita && !esRegistroCompletado(r, hoyIso)
  ).length;

  const citasPendientesTotal = registros.filter(
    (r) => r.esCita && !esRegistroCompletado(r, hoyIso)
  ).length;

  const gastosPendientes = registros
    .filter((r) => !r.esCita && !esRegistroCompletado(r, hoyIso) && coincideFiltros(r))
    .sort((a, b) => a.fecha.localeCompare(b.fecha));

  const citasPendientes = registros
    .filter((r) => r.esCita && !esRegistroCompletado(r, hoyIso) && coincideFiltros(r))
    .sort((a, b) => a.fecha.localeCompare(b.fecha));

  const perfilVehiculoSel =
    vehiculoFiltro !== 'Todos' ? vehiculosPerfiles[vehiculoFiltro] : undefined;
  const proximoVencVehiculo =
    vehiculoFiltro !== 'Todos'
      ? registros
          .filter((r) => r.vehiculo === vehiculoFiltro && !esRegistroCompletado(r, hoyIso))
          .sort((a, b) => a.fecha.localeCompare(b.fecha))[0]
      : undefined;

  const abrirHistorial = (cual: 'gastos' | 'citas') => {
    setVistaHistorial('cronologico');
    setHistorialTipo(cual);
  };

  const renderGrupos = (lista: Registro[], esGastoSection: boolean) => {
    const grupos = agruparRegistros(lista, agrupar);
    if (lista.length === 0) {
      return (
        <p className="gris" style={{ marginTop: 4 }}>
          {esGastoSection ? 'No hay gastos pendientes.' : 'No hay citas pendientes.'}
        </p>
      );
    }

    return [...grupos.entries()].map(([k, items]) => (
      <div key={k}>
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: 8,
            margin: '14px 0 8px',
          }}
        >
          <span
            style={{
              fontSize: 15,
              fontWeight: 700,
              color: 'var(--texto)',
            }}
          >
            {k}
          </span>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            {esGastoSection && (
              <span className="gris" style={{ fontSize: 13, fontWeight: 600 }}>
                {eur(suma(items))}
              </span>
            )}
            {agrupar === 'miembro' && k !== 'Toda la familia' && (
              <button
                type="button"
                className="btn sec peq"
                style={{ fontSize: 12, height: 30, padding: '0 10px' }}
                onClick={() => setInformeMiembro(k)}
              >
                <FileText size={13} />
                Informe
              </button>
            )}
            {agrupar === 'vehiculo' && k !== 'Sin vehículo asignado' && (
              <button
                type="button"
                className="btn sec peq"
                style={{ fontSize: 12, height: 30, padding: '0 10px' }}
                onClick={() => setLibroVehiculo(k)}
              >
                <FileText size={13} />
                Libro
              </button>
            )}
          </div>
        </div>
        {items.map((r) => (
          <Tile key={r.id} g={r} onClick={abrir} onBorrar={onBorrarRegistro} />
        ))}
      </div>
    ));
  };

  const resumenFiltros = [
    miembroFiltro !== 'Todos' ? `Persona: ${miembroFiltro}` : '',
    vehiculoFiltro !== 'Todos' ? `Vehículo: ${vehiculoFiltro}` : '',
    cat !== 'Todos' ? `Categoría: ${cat}` : '',
    qNorm ? `Búsqueda: "${q.trim()}"` : '',
  ]
    .filter(Boolean)
    .join(' · ');

  const modalAbierto = Boolean(informeMiembro || libroVehiculo || docActivo || pdfExport);

  if (historialTipo) {
    const baseHistorial =
      historialTipo === 'gastos' ? gastosArchivadosTotal : citasArchivadasTotal;
    const historialFiltrado = baseHistorial.filter(coincideFiltros);
    const historialPorCat = agruparRegistros(historialFiltrado, 'categoria');
    const hayFiltrosActivos =
      cat !== 'Todos' || miembroFiltro !== 'Todos' || vehiculoFiltro !== 'Todos' || qNorm !== '';

    return (
      <>
        <div className={modalAbierto ? 'no-print' : undefined}>
          <button
            type="button"
            className="volver"
            onClick={() => setHistorialTipo(null)}
          >
            ← Volver a Registros
          </button>

          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: 8,
              marginTop: 6,
            }}
          >
            <h1 style={{ margin: 0 }}>
              {historialTipo === 'gastos' ? 'Historial de Gastos' : 'Historial de Citas'}
            </h1>
            <button
              type="button"
              className="btn sec peq"
              style={{ height: 34, fontSize: 13, padding: '0 10px' }}
              onClick={() =>
                setPdfExport({
                  titulo:
                    historialTipo === 'gastos' ? 'Historial de Gastos' : 'Historial de Citas',
                  lista: historialFiltrado,
                })
              }
            >
              <Printer size={14} />
              Guardar PDF
            </button>
          </div>
          <p className="gris" style={{ margin: '4px 0 12px', fontSize: 14 }}>
            {historialTipo === 'gastos'
              ? `${baseHistorial.length} ${baseHistorial.length === 1 ? 'factura pagada' : 'facturas pagadas'}`
              : `${baseHistorial.length} ${baseHistorial.length === 1 ? 'cita realizada o pasada' : 'citas realizadas o pasadas'}`}
          </p>

          <div style={{ display: 'flex', gap: 8, marginBottom: 12 }}>
            <button
              type="button"
              className="btn-pendientes"
              onClick={() => setHistorialTipo(null)}
            >
              Pendientes (
              {historialTipo === 'gastos' ? gastosPendientesTotal : citasPendientesTotal})
            </button>
            <button type="button" className="btn-historial-activo">
              <History size={15} />
              Historial ({baseHistorial.length})
            </button>
          </div>

          <input
            placeholder="Buscar en el historial..."
            value={q}
            onChange={(e) => setQ(e.target.value)}
            aria-label="Buscar en historial"
          />
          <div style={{ height: 10 }} />
          <div style={{ display: 'flex', gap: 8 }}>
            <select
              aria-label="Filtrar por persona o mascota"
              value={miembroFiltro}
              onChange={(e) => setMiembroFiltro(e.target.value)}
              style={{ flex: 1 }}
            >
              <option value="Todos">Todas las personas</option>
              {miembrosDisponibles.map((m) => (
                <option key={m} value={m}>
                  {m}
                </option>
              ))}
            </select>

            <select
              aria-label="Filtrar por vehículo"
              value={vehiculoFiltro}
              onChange={(e) => setVehiculoFiltro(e.target.value)}
              style={{ flex: 1 }}
            >
              <option value="Todos">Todos los vehículos</option>
              {vehiculosDisponibles.map((v) => (
                <option key={v} value={v}>
                  {v}
                </option>
              ))}
            </select>
          </div>

          <div style={{ height: 10 }} />
          <div className="chips">
            {['Todos', ...CATS_BASE, ...extras].map((c) => (
              <button
                type="button"
                key={c}
                className={cat === c ? 'on' : ''}
                onClick={() => setCat(c)}
              >
                {c}
              </button>
            ))}
          </div>

          <Segmentado
            peq
            opciones={[
              { v: 'cronologico' as VistaHistorial, t: 'Cronológico (recientes)' },
              { v: 'categoria' as VistaHistorial, t: 'Por categoría' },
            ]}
            valor={vistaHistorial}
            onChange={setVistaHistorial}
          />

          {hayFiltrosActivos && (
            <button
              type="button"
              className="volver"
              style={{ paddingTop: 0, marginBottom: 6, fontSize: 13 }}
              onClick={() => {
                setCat('Todos');
                setMiembroFiltro('Todos');
                setVehiculoFiltro('Todos');
                setQ('');
              }}
            >
              Limpiar filtros
            </button>
          )}

          {historialFiltrado.length === 0 ? (
            <p className="gris">
              {baseHistorial.length === 0
                ? historialTipo === 'gastos'
                  ? 'Aún no hay facturas pagadas en el historial.'
                  : 'Aún no hay citas completadas o pasadas en el historial.'
                : 'No hay elementos en el historial con los filtros actuales.'}
            </p>
          ) : vistaHistorial === 'cronologico' ? (
            historialFiltrado.map((r) => (
              <TarjetaHistorial
                key={r.id}
                r={r}
                onAbrir={abrir}
                onVerDoc={setDocActivo}
                onReabrir={onReabrir}
                onBorrar={onBorrarRegistro}
              />
            ))
          ) : (
            [...historialPorCat.entries()].map(([categoria, items]) => (
              <div key={categoria}>
                <div
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    margin: '14px 0 8px',
                  }}
                >
                  <span style={{ fontSize: 15, fontWeight: 700, color: 'var(--texto)' }}>
                    {categoria}
                  </span>
                  {historialTipo === 'gastos' && (
                    <span className="gris" style={{ fontSize: 13, fontWeight: 600 }}>
                      {eur(suma(items))}
                    </span>
                  )}
                </div>
                {items.map((r) => (
                  <TarjetaHistorial
                    key={r.id}
                    r={r}
                    onAbrir={abrir}
                    onVerDoc={setDocActivo}
                    onReabrir={onReabrir}
                    onBorrar={onBorrarRegistro}
                  />
                ))}
              </div>
            ))
          )}
        </div>

        <DocViewerModal doc={docActivo} onClose={() => setDocActivo(null)} />

        <RegistrosPdfModal
          open={!!pdfExport}
          titulo={pdfExport?.titulo || ''}
          subtitulo={resumenFiltros || undefined}
          registros={pdfExport?.lista || []}
          onClose={() => setPdfExport(null)}
        />
      </>
    );
  }

  return (
    <>
      <div className={modalAbierto ? 'no-print' : undefined}>
        <h1>Registros</h1>
        <Segmentado
          opciones={(['Todos', 'Gastos', 'Citas'] as const).map((t) => ({ v: t, t }))}
          valor={tipo}
          onChange={setTipo}
        />
        <input
          placeholder="Buscar por concepto, persona, vehículo, taller o salud"
          value={q}
          onChange={(e) => setQ(e.target.value)}
          aria-label="Buscar"
        />
        <div style={{ height: 10 }} />
        <div style={{ display: 'flex', gap: 8 }}>
          <select
            aria-label="Filtrar por persona o mascota"
            value={miembroFiltro}
            onChange={(e) => setMiembroFiltro(e.target.value)}
            style={{ flex: 1 }}
          >
            <option value="Todos">Todas las personas</option>
            {miembrosDisponibles.map((m) => (
              <option key={m} value={m}>
                {m}
              </option>
            ))}
          </select>

          <select
            aria-label="Filtrar por vehículo"
            value={vehiculoFiltro}
            onChange={(e) => setVehiculoFiltro(e.target.value)}
            style={{ flex: 1 }}
          >
            <option value="Todos">Todos los vehículos</option>
            {vehiculosDisponibles.map((v) => (
              <option key={v} value={v}>
                {v}
              </option>
            ))}
          </select>
        </div>

        {miembroFiltro !== 'Todos' && (
          <button
            type="button"
            className="btn sec"
            style={{ marginTop: 10, marginBottom: 4 }}
            onClick={() => setInformeMiembro(miembroFiltro)}
          >
            <FileText size={18} />
            Informe de salud (PDF / Imprimir)
          </button>
        )}

        {vehiculoFiltro !== 'Todos' && (
          <div
            style={{
              border: '1px solid var(--borde)',
              borderRadius: 12,
              padding: 12,
              marginTop: 10,
              marginBottom: 4,
              background: '#f8faff',
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginBottom: 6 }}>
              <Car size={16} color="var(--azul)" />
              <b style={{ color: 'var(--azul)', fontSize: 15 }}>{vehiculoFiltro}</b>
              {perfilVehiculoSel?.combustible && (
                <span className="chip azulc" style={{ marginTop: 0, marginLeft: 'auto' }}>
                  {perfilVehiculoSel.combustible}
                </span>
              )}
            </div>
            <div className="fila" style={{ padding: '6px 0', fontSize: 14 }}>
              <span className="gris">Matrícula</span>
              <b>{perfilVehiculoSel?.matricula || '—'}</b>
            </div>
            <div className="fila" style={{ padding: '6px 0', fontSize: 14 }}>
              <span className="gris">Kilómetros actuales</span>
              <b>
                {perfilVehiculoSel?.kilometraje !== undefined
                  ? `${perfilVehiculoSel.kilometraje.toLocaleString('es-ES')} km`
                  : '—'}
              </b>
            </div>
            <div className="fila" style={{ padding: '6px 0', fontSize: 14, borderBottom: 0 }}>
              <span className="gris">Próximo vencimiento</span>
              <b>
                {proximoVencVehiculo
                  ? `${proximoVencVehiculo.concepto} · ${fechaTxt(proximoVencVehiculo.fecha)}`
                  : 'Sin vencimientos'}
              </b>
            </div>
            <button
              type="button"
              className="btn sec"
              style={{ marginTop: 8 }}
              onClick={() => setLibroVehiculo(vehiculoFiltro)}
            >
              <FileText size={18} />
              Libro de mantenimiento (PDF / Imprimir)
            </button>
          </div>
        )}

        <div style={{ height: 12 }} />
        <div className="chips">
          {['Todos', ...CATS_BASE, ...extras].map((c) => (
            <button
              type="button"
              key={c}
              className={cat === c ? 'on' : ''}
              onClick={() => setCat(c)}
            >
              {c}
            </button>
          ))}
        </div>
        <Segmentado
          peq
          opciones={[
            { v: 'categoria' as Agrupacion, t: 'Categoría' },
            { v: 'fecha' as Agrupacion, t: 'Por mes' },
            { v: 'miembro' as Agrupacion, t: 'Persona' },
            { v: 'vehiculo' as Agrupacion, t: 'Vehículo' },
          ]}
          valor={agrupar}
          onChange={setAgrupar}
        />

        {(tipo === 'Todos' || tipo === 'Gastos') && (
          <section aria-label="Gastos pendientes">
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                gap: 8,
                margin: '14px 0 8px',
              }}
            >
              <h2 style={{ margin: 0 }}>Gastos</h2>
              <button
                type="button"
                className="btn sec peq"
                style={{ height: 32, fontSize: 12, padding: '0 10px' }}
                onClick={() =>
                  setPdfExport({ titulo: 'Gastos pendientes', lista: gastosPendientes })
                }
              >
                <Printer size={14} />
                Guardar PDF
              </button>
            </div>
            <div style={{ display: 'flex', gap: 8, marginBottom: 6 }}>
              <button
                type="button"
                className="btn-pendientes"
                onClick={() => setHistorialTipo(null)}
              >
                Pendientes ({gastosPendientes.length})
              </button>
              <button
                type="button"
                className="btn sec peq"
                style={{ flex: 1, height: 36, fontSize: 13, padding: '0 12px' }}
                onClick={() => abrirHistorial('gastos')}
              >
                <History size={15} />
                Historial ({gastosArchivadosTotal.length})
              </button>
            </div>
            {renderGrupos(gastosPendientes, true)}
          </section>
        )}

        {(tipo === 'Todos' || tipo === 'Citas') && (
          <section aria-label="Citas pendientes" style={{ marginTop: tipo === 'Todos' ? 20 : 0 }}>
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                gap: 8,
                margin: '14px 0 8px',
              }}
            >
              <h2 style={{ margin: 0 }}>Citas</h2>
              <button
                type="button"
                className="btn sec peq"
                style={{ height: 32, fontSize: 12, padding: '0 10px' }}
                onClick={() =>
                  setPdfExport({ titulo: 'Citas pendientes', lista: citasPendientes })
                }
              >
                <Printer size={14} />
                Guardar PDF
              </button>
            </div>
            <div style={{ display: 'flex', gap: 8, marginBottom: 6 }}>
              <button
                type="button"
                className="btn-pendientes"
                onClick={() => setHistorialTipo(null)}
              >
                Pendientes ({citasPendientes.length})
              </button>
              <button
                type="button"
                className="btn sec peq"
                style={{ flex: 1, height: 36, fontSize: 13, padding: '0 12px' }}
                onClick={() => abrirHistorial('citas')}
              >
                <History size={15} />
                Historial ({citasArchivadasTotal.length})
              </button>
            </div>
            {renderGrupos(citasPendientes, false)}
          </section>
        )}

        <button type="button" className="btn" style={{ marginTop: 18 }} onClick={nuevo}>
          + Nuevo registro
        </button>
      </div>

      <InformeSaludModal
        open={!!informeMiembro}
        miembro={informeMiembro || ''}
        ficha={informeMiembro ? fichasSalud[informeMiembro] : undefined}
        registros={registros}
        onClose={() => setInformeMiembro(null)}
      />

      <LibroMantenimientoModal
        open={!!libroVehiculo}
        vehiculo={libroVehiculo || ''}
        perfil={libroVehiculo ? vehiculosPerfiles[libroVehiculo] : undefined}
        registros={registros}
        onClose={() => setLibroVehiculo(null)}
      />

      <DocViewerModal doc={docActivo} onClose={() => setDocActivo(null)} />

      <RegistrosPdfModal
        open={!!pdfExport}
        titulo={pdfExport?.titulo || ''}
        subtitulo={resumenFiltros || undefined}
        registros={pdfExport?.lista || []}
        onClose={() => setPdfExport(null)}
      />
    </>
  );
}

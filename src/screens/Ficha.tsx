import React, { useEffect, useRef, useState } from 'react';
import { BellRing } from 'lucide-react';
import { borrarDoc, guardarDoc, reducirImagen, urlDoc } from '../archivos';
import { CameraModal } from '../components/CameraModal';
import ComprarVexaPro from '../components/ComprarVexaPro';
import { DialogModal } from '../components/DialogModal';
import { DocViewerModal } from '../components/DocViewerModal';
import { descargarAlarmaICS, etiquetaAlarmaMovil } from '../ics';
import { DocMeta, MIEMBROS, Registro, esRegistroCompletado, eur, nuevoId, rangoTxt } from '../store';

const OTRO_MIEMBRO = '➕ Escribir nombre…';
const SIN_VEHICULO = 'Sin vehículo específico';
const OTRO_VEHICULO = '➕ Añadir coche o moto…';

function Doc({
  d,
  onAbrir,
  onQuitar,
}: {
  d: DocMeta;
  onAbrir: (d: DocMeta) => void;
  onQuitar: () => void;
}) {
  const [url, setUrl] = useState<string | null>(null);
  const esImg = d.tipo.startsWith('image/');

  useEffect(() => {
    let vivo = true;
    let objUrl: string | null = null;
    if (esImg) {
      urlDoc(d)
        .then((u) => {
          if (!vivo) {
            URL.revokeObjectURL(u);
            return;
          }
          objUrl = u;
          setUrl(u);
        })
        .catch(() => {});
    }
    return () => {
      vivo = false;
      if (objUrl) URL.revokeObjectURL(objUrl);
    };
  }, [d, esImg]);

  return (
    <div className="doc" style={{ marginBottom: 12 }}>
      <div className="adj">
        <span>
          {esImg ? '📷' : '📄'} {d.nombre}
        </span>
        <span style={{ display: 'flex', gap: 14 }}>
          <button type="button" style={{ color: 'var(--azul)' }} onClick={() => onAbrir(d)}>
            Abrir
          </button>
          <button type="button" onClick={onQuitar}>
            Quitar
          </button>
        </span>
      </div>
      {esImg && url && (
        <button
          type="button"
          onClick={() => onAbrir(d)}
          style={{ width: '100%', background: 'none', border: 0, padding: 0 }}
          aria-label={`Ver ${d.nombre}`}
        >
          <img src={url} alt={d.nombre} />
        </button>
      )}
    </div>
  );
}

export default function Ficha({
  g,
  miembrosExtra,
  onNuevoMiembro,
  vehiculosExtra,
  onNuevoVehiculo,
  pruebaExpirada,
  onVolver,
  onPagar,
  onReabrir,
  onEliminar,
  onActualizar,
}: {
  g: Registro;
  miembrosExtra: string[];
  onNuevoMiembro: (n: string) => void;
  vehiculosExtra: string[];
  onNuevoVehiculo: (n: string) => void;
  pruebaExpirada: boolean;
  onVolver: () => void;
  onPagar: (id: string) => void;
  onReabrir: (id: string) => void;
  onEliminar: (id: string) => void;
  onActualizar: (id: string, patch: Partial<Registro>) => void;
}) {
  const archRef = useRef<HTMLInputElement | null>(null);
  const [camOpen, setCamOpen] = useState(false);
  const [docActivo, setDocActivo] = useState<DocMeta | null>(null);
  const [confirmEliminarReg, setConfirmEliminarReg] = useState(false);
  const [docAQuitar, setDocAQuitar] = useState<DocMeta | null>(null);
  const [avisoError, setAvisoError] = useState<string | null>(null);
  const [editandoMiembro, setEditandoMiembro] = useState(false);
  const [otroMiembro, setOtroMiembro] = useState(false);
  const [nuevoNombre, setNuevoNombre] = useState('');
  const [editandoVehiculo, setEditandoVehiculo] = useState(false);
  const [otroVehiculo, setOtroVehiculo] = useState(false);
  const [nuevoVehiculoNombre, setNuevoVehiculoNombre] = useState('');
  const [alarmaDescargada, setAlarmaDescargada] = useState(false);

  const completado = esRegistroCompletado(g);
  const docs = g.docs || [];
  const miembrosLista = Array.from(new Set([...MIEMBROS, ...miembrosExtra, g.miembro]));
  const vehiculosLista = Array.from(
    new Set([...vehiculosExtra, ...(g.vehiculo ? [g.vehiculo] : [])])
  );

  const fila = (a: string, b: string) => (
    <div className="fila">
      <span className="gris">{a}</span>
      <b>{b}</b>
    </div>
  );

  const subir = async (file: File | undefined) => {
    if (!file || pruebaExpirada) return;
    const esImg = file.type.startsWith('image/');
    try {
      const meta = await guardarDoc({
        id: nuevoId(),
        nombre: esImg
          ? (file.name || 'foto').replace(/\.\w+$/, '') + '.jpg'
          : file.name || 'documento.pdf',
        tipo: esImg ? 'image/jpeg' : file.type || 'application/pdf',
        blob: esImg ? await reducirImagen(file) : file,
      });
      onActualizar(g.id, { docs: [...docs, meta] });
    } catch {
      setAvisoError('No se pudo guardar el documento en el almacenamiento local.');
    }
  };

  const alElegir = (e: React.ChangeEvent<HTMLInputElement>) => {
    const f = e.target.files?.[0];
    e.target.value = '';
    void subir(f);
  };

  const guardarNombre = () => {
    const n = nuevoNombre.trim();
    if (!n) return;
    onNuevoMiembro(n);
    onActualizar(g.id, { miembro: n });
    setNuevoNombre('');
    setOtroMiembro(false);
    setEditandoMiembro(false);
  };

  const guardarVehiculo = () => {
    const n = nuevoVehiculoNombre.trim();
    if (!n) return;
    onNuevoVehiculo(n);
    onActualizar(g.id, { vehiculo: n });
    setNuevoVehiculoNombre('');
    setOtroVehiculo(false);
    setEditandoVehiculo(false);
  };

  return (
    <div className="app">
      <button type="button" className="volver" onClick={onVolver}>
        ← Volver
      </button>
      <h1 style={{ marginTop: 6 }}>{g.concepto}</h1>
      {g.esCita ? (
        <span className={'chip ' + (completado ? 'gris' : 'azulc')} style={{ marginTop: 0 }}>
          {completado ? 'Realizada' : 'Cita'}
        </span>
      ) : (
        <span className={'chip ' + (completado ? 'pagado' : 'pendiente')} style={{ marginTop: 0 }}>
          {completado ? 'Pagado' : 'Pendiente'}
        </span>
      )}
      <div style={{ height: 14 }} />
      {fila('Categoría', g.categoria)}
      {!g.esCita && g.tipoGasto &&
        fila('Tipo de gasto', g.tipoGasto === 'fijo' ? `Fijo${g.frecuencia ? ` · ${g.frecuencia}` : ''}` : 'Ocasional')}
      {g.tipoSalud && fila('Tipo de salud', g.tipoSalud)}
      {g.tipoIntervencion && fila('Intervención', g.tipoIntervencion)}
      {g.kmIntervencion !== undefined &&
        g.kmIntervencion !== null &&
        fila('Kilómetros', `${g.kmIntervencion.toLocaleString('es-ES')} km`)}
      {g.taller && fila('Taller / Proveedor', g.taller)}
      {(g.proximaFecha || g.proximosKm) &&
        fila(
          'Próxima revisión',
          [
            g.proximaFecha ? rangoTxt({ ...g, fecha: g.proximaFecha, fechaFin: null, dias: null }) : '',
            g.proximosKm ? `${g.proximosKm.toLocaleString('es-ES')} km` : '',
          ]
            .filter(Boolean)
            .join(' · ')
        )}
      {fila(g.fechaFin ? 'Fechas' : g.esCita ? 'Fecha' : 'Fecha de vencimiento', rangoTxt(g))}
      {g.esCita ? fila('Hora', g.hora || '—') : fila('Importe', eur(g.importe))}
      {g.observacionesSalud && fila('Observaciones', g.observacionesSalud)}
      {g.esCita && g.nota && fila('Lugar o nota', g.nota)}

      <div className="fila">
        <span className="gris">Asignado a</span>
        <span style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <b>{g.miembro}</b>
          <button
            type="button"
            onClick={() => {
              setEditandoMiembro((v) => !v);
              setOtroMiembro(false);
            }}
            style={{
              background: 'none',
              border: 0,
              color: 'var(--azul)',
              fontSize: 13,
              fontWeight: 600,
              padding: 0,
            }}
          >
            {editandoMiembro ? 'Cerrar' : 'Cambiar'}
          </button>
        </span>
      </div>

      {editandoMiembro && (
        <div style={{ padding: '10px 0', borderBottom: '1px solid var(--borde)' }}>
          <select
            value={otroMiembro ? OTRO_MIEMBRO : g.miembro}
            onChange={(e) => {
              const v = e.target.value;
              if (v === OTRO_MIEMBRO) {
                setOtroMiembro(true);
              } else {
                setOtroMiembro(false);
                onActualizar(g.id, { miembro: v });
                setEditandoMiembro(false);
              }
            }}
          >
            {miembrosLista.map((m) => (
              <option key={m} value={m}>
                {m}
              </option>
            ))}
            <option value={OTRO_MIEMBRO}>{OTRO_MIEMBRO}</option>
          </select>
          {otroMiembro && (
            <div style={{ display: 'flex', gap: 8, marginTop: 8 }}>
              <input
                placeholder="Ej. Nieto Pascual, Abuelo Jorge, Amigo Fulano"
                value={nuevoNombre}
                onChange={(e) => setNuevoNombre(e.target.value)}
                aria-label="Nuevo nombre de persona"
              />
              <button type="button" className="btn sec peq" onClick={guardarNombre}>
                Guardar
              </button>
            </div>
          )}
        </div>
      )}

      <div className="fila">
        <span className="gris">Coche o moto</span>
        <span style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <b>{g.vehiculo || '—'}</b>
          <button
            type="button"
            onClick={() => {
              setEditandoVehiculo((v) => !v);
              setOtroVehiculo(false);
            }}
            style={{
              background: 'none',
              border: 0,
              color: 'var(--azul)',
              fontSize: 13,
              fontWeight: 600,
              padding: 0,
            }}
          >
            {editandoVehiculo ? 'Cerrar' : g.vehiculo ? 'Cambiar' : 'Añadir'}
          </button>
        </span>
      </div>

      {editandoVehiculo && (
        <div style={{ padding: '10px 0', borderBottom: '1px solid var(--borde)' }}>
          <select
            value={otroVehiculo ? OTRO_VEHICULO : g.vehiculo || SIN_VEHICULO}
            onChange={(e) => {
              const v = e.target.value;
              if (v === OTRO_VEHICULO) {
                setOtroVehiculo(true);
              } else {
                setOtroVehiculo(false);
                onActualizar(g.id, { vehiculo: v === SIN_VEHICULO ? null : v });
                setEditandoVehiculo(false);
              }
            }}
          >
            <option value={SIN_VEHICULO}>{SIN_VEHICULO}</option>
            {vehiculosLista.map((v) => (
              <option key={v} value={v}>
                {v}
              </option>
            ))}
            <option value={OTRO_VEHICULO}>{OTRO_VEHICULO}</option>
          </select>
          {otroVehiculo && (
            <div style={{ display: 'flex', gap: 8, marginTop: 8 }}>
              <input
                placeholder="Ej. Coche Seat Ibiza, Moto Vespa"
                value={nuevoVehiculoNombre}
                onChange={(e) => setNuevoVehiculoNombre(e.target.value)}
                aria-label="Nombre del coche o moto"
              />
              <button type="button" className="btn sec peq" onClick={guardarVehiculo}>
                Guardar
              </button>
            </div>
          )}
        </div>
      )}

      <h2>Documentos</h2>
      {docs.length === 0 && (
        <p className="gris" style={{ margin: '0 0 10px' }}>
          Aún no hay documentos adjuntos.
        </p>
      )}
      {docs.map((d) => (
        <Doc
          key={d.id}
          d={d}
          onAbrir={setDocActivo}
          onQuitar={() => setDocAQuitar(d)}
        />
      ))}

      {pruebaExpirada ? (
        <div className="aviso" style={{ marginTop: 8 }}>
          Tu prueba de 15 días ha finalizado. La cámara y la subida de nuevos documentos están
          cerradas. Puedes seguir consultando o descargando los que ya guardaste. Para seguir sin
          límite, activa tu clave en <b>Ajustes → 🔑 Activar VEXA Pro</b>.
          <ComprarVexaPro compacto />
        </div>
      ) : (
        <>
          <input
            ref={archRef}
            type="file"
            accept="image/*,application/pdf"
            hidden
            onChange={alElegir}
          />
          <div style={{ display: 'flex', gap: 8 }}>
            <button
              type="button"
              className="btn sec"
              style={{ marginTop: 0 }}
              onClick={() => setCamOpen(true)}
            >
              Hacer foto
            </button>
            <button
              type="button"
              className="btn sec"
              style={{ marginTop: 0 }}
              onClick={() => archRef.current?.click()}
            >
              Elegir archivo
            </button>
          </div>
        </>
      )}

      <button
        type="button"
        className="btn sec"
        style={{
          height: 'auto',
          minHeight: 48,
          padding: '10px 14px',
          lineHeight: 1.3,
          textAlign: 'center',
        }}
        onClick={() => {
          descargarAlarmaICS(g);
          setAlarmaDescargada(true);
        }}
      >
        <BellRing size={18} style={{ flexShrink: 0 }} />
        <span>{etiquetaAlarmaMovil(g)}</span>
      </button>

      {alarmaDescargada && (
        <div className="aviso" style={{ marginTop: 8, marginBottom: 0 }}>
          Archivo de calendario (.ics) descargado con avisos 1 día antes y 1 hora antes. Ábrelo
          para añadirlo al Calendario de tu móvil y que suene la alarma.
        </div>
      )}

      {!completado ? (
        <button type="button" className="btn" onClick={() => onPagar(g.id)}>
          {g.esCita ? 'Marcar como realizada' : 'Marcar como pagado'}
        </button>
      ) : (
        <button type="button" className="btn sec" onClick={() => onReabrir(g.id)}>
          Volver a marcar como pendiente
        </button>
      )}
      <button
        type="button"
        className="btn rojo"
        onClick={() => setConfirmEliminarReg(true)}
      >
        Eliminar registro
      </button>

      <CameraModal
        open={camOpen && !pruebaExpirada}
        title="Fotografiar documento"
        onCapture={(file) => {
          setCamOpen(false);
          void subir(file);
        }}
        onClose={() => setCamOpen(false)}
      />

      <DocViewerModal doc={docActivo} onClose={() => setDocActivo(null)} />

      <DialogModal
        open={confirmEliminarReg}
        title="Eliminar registro"
        message="¿Seguro que quieres eliminar este registro y sus documentos adjuntos?"
        confirmLabel="Eliminar"
        cancelLabel="Cancelar"
        danger
        onConfirm={() => {
          setConfirmEliminarReg(false);
          onEliminar(g.id);
        }}
        onCancel={() => setConfirmEliminarReg(false)}
      />

      <DialogModal
        open={!!docAQuitar}
        title="Quitar documento"
        message={`¿Quitar "${docAQuitar?.nombre || ''}" de este registro?`}
        confirmLabel="Quitar"
        cancelLabel="Cancelar"
        danger
        onConfirm={() => {
          if (docAQuitar) {
            void borrarDoc(docAQuitar);
            onActualizar(g.id, { docs: docs.filter((x) => x.id !== docAQuitar.id) });
          }
          setDocAQuitar(null);
        }}
        onCancel={() => setDocAQuitar(null)}
      />

      <DialogModal
        open={!!avisoError}
        title="Error"
        message={avisoError || ''}
        onConfirm={() => setAvisoError(null)}
      />
    </div>
  );
}

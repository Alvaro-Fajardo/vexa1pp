import React, { useRef, useState } from 'react';
import { Camera, FileUp, Lock, Wrench } from 'lucide-react';
import { Campo, Lista, Segmentado } from '../components';
import { CameraModal } from '../components/CameraModal';
import ComprarVexaPro from '../components/ComprarVexaPro';
import SelectorFechas from '../SelectorFechas';
import { extraerDatos, guardarDoc, leerTextoFactura, reducirImagen } from '../archivos';
import {
  CATS_BASE,
  CATS_CITA,
  CATS_GASTO,
  DocMeta,
  INTERVENCIONES_TALLER,
  MIEMBROS,
  FRECUENCIAS_GASTO_FIJO,
  FrecuenciaGastoFijo,
  REPETICIONES,
  TipoGasto,
  Registro,
  TIPOS_EVENTO_SALUD,
  TipoEventoSalud,
  VehiculoPerfil,
  hoy,
  nuevoId,
  sumarDias,
  sumarMeses,
} from '../store';

const NUEVA = '➕ Nueva categoría…';
const OTRO_MIEMBRO = '➕ Escribir nombre…';
const SIN_VEHICULO = 'Sin vehículo específico';
const OTRO_VEHICULO = '➕ Añadir coche o moto…';
const SIN_TIPO_SALUD = 'General / Sin etiqueta';
const SIN_INTERVENCION = 'Sin especificar';

interface PendienteDoc {
  id: string;
  nombre: string;
  tipo: string;
  blob: Blob;
}

export default function Nuevo({
  extras,
  onNuevaCategoria,
  miembrosExtra,
  onNuevoMiembro,
  vehiculosExtra,
  vehiculosPerfiles,
  onNuevoVehiculo,
  onActualizarVehiculoPerfil,
  usarEscaneo,
  pruebaExpirada,
  diasRestantes,
  onGuardar,
  onCancelar,
}: {
  extras: string[];
  onNuevaCategoria: (n: string) => void;
  miembrosExtra: string[];
  onNuevoMiembro: (n: string) => void;
  vehiculosExtra: string[];
  vehiculosPerfiles: Record<string, VehiculoPerfil>;
  onNuevoVehiculo: (n: string) => void;
  onActualizarVehiculoPerfil: (nombre: string, patch: Partial<VehiculoPerfil>) => void;
  usarEscaneo: () => void;
  pruebaExpirada: boolean;
  diasRestantes: number;
  onGuardar: (nuevos: Registro[]) => void;
  onCancelar: () => void;
}) {
  const [cita, setCita] = useState(false);
  const [concepto, setConcepto] = useState('');
  const [cat, setCat] = useState('Vehículos');
  const [creando, setCreando] = useState(false);
  const [nombreCat, setNombreCat] = useState('');
  const [importe, setImporte] = useState('');
  const [dias, setDias] = useState<string[]>([hoy()]);
  const [hora, setHora] = useState('10:00');
  const [nota, setNota] = useState('');
  const [tipoSalud, setTipoSalud] = useState<string>(SIN_TIPO_SALUD);
  const [observacionesSalud, setObservacionesSalud] = useState('');
  const [rep, setRep] = useState('No se repite');
  const [tipoGasto, setTipoGasto] = useState<TipoGasto>('ocasional');
  const [frecuencia, setFrecuencia] = useState<FrecuenciaGastoFijo>('Mensual');
  const [miembro, setMiembro] = useState('Toda la familia');
  const [creandoMiembro, setCreandoMiembro] = useState(false);
  const [nombreMiembro, setNombreMiembro] = useState('');
  const [vehiculo, setVehiculo] = useState(SIN_VEHICULO);
  const [creandoVehiculo, setCreandoVehiculo] = useState(false);
  const [nombreVehiculo, setNombreVehiculo] = useState('');

  // Campos de taller y mantenimiento
  const [kmIntervencion, setKmIntervencion] = useState('');
  const [tipoIntervencion, setTipoIntervencion] = useState<string>(SIN_INTERVENCION);
  const [taller, setTaller] = useState('');
  const [proximaFecha, setProximaFecha] = useState('');
  const [proximosKm, setProximosKm] = useState('');

  const [pend, setPend] = useState<PendienteDoc[]>([]);
  const [ocr, setOcr] = useState<{ pct: number } | null>(null);
  const [guardando, setGuardando] = useState(false);
  const [aviso, setAviso] = useState('');
  const [error, setError] = useState('');
  const [camOpen, setCamOpen] = useState(false);
  const archRef = useRef<HTMLInputElement | null>(null);

  const opcionesCat = [...(cita ? CATS_CITA : CATS_GASTO), ...extras, NUEVA];
  const catsValidas = [...CATS_BASE, ...extras];

  const miembrosBase = [...MIEMBROS, ...miembrosExtra.filter((x) => !MIEMBROS.includes(x))];
  const opcionesMiembro = [...miembrosBase, OTRO_MIEMBRO];

  const vehiculosBase = Array.from(
    new Set([...vehiculosExtra, ...Object.keys(vehiculosPerfiles)])
  );
  const opcionesVehiculo = [SIN_VEHICULO, ...vehiculosBase, OTRO_VEHICULO];

  const opcionesSalud = [SIN_TIPO_SALUD, ...TIPOS_EVENTO_SALUD];
  const opcionesIntervencion = [SIN_INTERVENCION, ...INTERVENCIONES_TALLER];

  const categoriaRequiereVehiculo = (nombreCategoria: string) =>
    /veh[ií]cul|coche|moto|taller|itv/i.test(nombreCategoria.trim());

  const requiereVehiculo = categoriaRequiereVehiculo(creando ? nombreCat : cat);
  const tieneVehiculo = requiereVehiculo && (vehiculo !== SIN_VEHICULO || creandoVehiculo);

  const cambiarTipo = (v: boolean) => {
    setCita(v);
    setCat(v ? 'Salud' : 'Vehículos');
    setCreando(false);
    setError('');
    setAviso('');
  };

  const elegirCat = (v: string) => {
    if (v === NUEVA) {
      setCreando(true);
      return;
    }
    setCreando(false);
    setCat(v);
  };

  const anadirCat = () => {
    const n = nombreCat.trim();
    if (!n) {
      setError('Escribe el nombre de la categoría.');
      return;
    }
    const existente = catsValidas.find((x) => x.toLowerCase() === n.toLowerCase());
    if (existente) setCat(existente);
    else {
      onNuevaCategoria(n);
      setCat(n);
    }
    setNombreCat('');
    setCreando(false);
    setError('');
  };

  const elegirMiembro = (v: string) => {
    if (v === OTRO_MIEMBRO) {
      setCreandoMiembro(true);
      return;
    }
    setCreandoMiembro(false);
    setMiembro(v);
  };

  const confirmarMiembro = (): string | null => {
    const n = nombreMiembro.trim();
    if (!n) return null;
    const existente = miembrosBase.find((x) => x.toLowerCase() === n.toLowerCase());
    const definitivo = existente || n;
    if (!existente) onNuevoMiembro(n);
    setMiembro(definitivo);
    setNombreMiembro('');
    setCreandoMiembro(false);
    setError('');
    return definitivo;
  };

  const elegirVehiculo = (v: string) => {
    if (v === OTRO_VEHICULO) {
      setCreandoVehiculo(true);
      return;
    }
    setCreandoVehiculo(false);
    setVehiculo(v);
  };

  const confirmarVehiculo = (): string | null => {
    const n = nombreVehiculo.trim();
    if (!n) return null;
    const existente = vehiculosBase.find((x) => x.toLowerCase() === n.toLowerCase());
    const definitivo = existente || n;
    if (!existente) onNuevoVehiculo(n);
    setVehiculo(definitivo);
    setNombreVehiculo('');
    setCreandoVehiculo(false);
    setError('');
    return definitivo;
  };

  // Procesa una foto o archivo: lo adjunta y, si es una foto de una factura, lee sus datos con OCR.
  const procesar = async (file: File | undefined, leer: boolean) => {
    if (!file || pruebaExpirada) return;
    setError('');
    setAviso('');
    const esImg = file.type.startsWith('image/');
    let blob: Blob = file;
    let nombre = file.name || 'documento';
    if (esImg) {
      blob = await reducirImagen(file);
      nombre = (file.name || 'foto').replace(/\.\w+$/, '') + '.jpg';
    }
    setPend((p) => [
      ...p,
      {
        id: nuevoId(),
        nombre,
        tipo: esImg ? 'image/jpeg' : file.type || 'application/pdf',
        blob,
      },
    ]);

    if (!leer) {
      setAviso('Documento adjuntado.');
      return;
    }
    if (!esImg) {
      setAviso(
        'PDF adjuntado. De momento solo se leen automáticamente las fotos: escribe los datos a mano.'
      );
      return;
    }

    setOcr({ pct: 0 });
    try {
      const texto = await leerTextoFactura(blob, (pct) => setOcr({ pct }));
      const d = extraerDatos(texto);
      if (d.concepto) setConcepto(d.concepto);
      if (d.importe !== null) setImporte(String(d.importe.toFixed(2)).replace('.', ','));
      if (d.fecha) setDias([d.fecha]);
      if (d.categoria && [...CATS_GASTO, ...extras].includes(d.categoria)) setCat(d.categoria);
      if (d.taller) setTaller(d.taller);
      if (d.km !== null) setKmIntervencion(String(d.km));
      usarEscaneo();
      setAviso('Factura escaneada. Revisa los datos antes de guardar.');
    } catch {
      setAviso(
        'No se pudo leer la factura (la primera vez hace falta conexión a internet para descargar el idioma OCR). El documento está adjuntado: rellena los datos a mano.'
      );
    } finally {
      setOcr(null);
    }
  };

  const guardar = async () => {
    if (pruebaExpirada && (!cita || pend.length > 0)) {
      setError(
        'Tu período de prueba de 15 días ha finalizado. No puedes añadir más facturas ni documentos. Activa tu clave en Ajustes → 🔑 Activar VEXA Pro.'
      );
      return;
    }
    if (!concepto.trim()) {
      setError('Escribe un concepto.');
      return;
    }
    if (creando) {
      setError('Termina de añadir la nueva categoría o elige otra.');
      return;
    }

    let miembroFinal = miembro;
    if (creandoMiembro) {
      const confirmado = confirmarMiembro();
      if (!confirmado) {
        setError('Escribe el nombre de la persona o elige una de la lista.');
        return;
      }
      miembroFinal = confirmado;
    }

    let vehiculoFinal: string | null =
      requiereVehiculo && vehiculo !== SIN_VEHICULO ? vehiculo : null;
    if (requiereVehiculo && creandoVehiculo) {
      const confirmado = confirmarVehiculo();
      if (!confirmado) {
        setError('Escribe el nombre del coche o moto, o elige "Sin vehículo específico".');
        return;
      }
      vehiculoFinal = confirmado;
    }

    let imp = 0;
    if (!cita) {
      imp = parseFloat(importe.replace(',', '.'));
      if (Number.isNaN(imp) || imp < 0) {
        setError('Escribe un importe válido.');
        return;
      }
    }
    if (dias.length === 0) {
      setError('Elige al menos una fecha en el calendario.');
      return;
    }

    const kmNumRaw = parseInt(kmIntervencion.replace(/[^\d]/g, ''), 10);
    const kmNum = !Number.isNaN(kmNumRaw) && kmNumRaw > 0 ? kmNumRaw : null;
    const proxKmRaw = parseInt(proximosKm.replace(/[^\d]/g, ''), 10);
    const proxKmNum = !Number.isNaN(proxKmRaw) && proxKmRaw > 0 ? proxKmRaw : null;
    const intervencionFinal =
      vehiculoFinal && tipoIntervencion !== SIN_INTERVENCION ? tipoIntervencion : null;
    const tallerFinal = vehiculoFinal && taller.trim() ? taller.trim() : null;
    const proxFechaFinal = vehiculoFinal && proximaFecha ? proximaFecha : null;

    setGuardando(true);
    let docs: DocMeta[] = [];
    try {
      docs = await Promise.all(pend.map(guardarDoc));
    } catch {
      setGuardando(false);
      setError('No se pudieron guardar los documentos. Inténtalo de nuevo.');
      return;
    }

    // Actualiza automáticamente el kilometraje del vehículo si el nuevo es mayor
    if (vehiculoFinal && kmNum !== null) {
      const actualKm = vehiculosPerfiles[vehiculoFinal]?.kilometraje ?? 0;
      if (kmNum > actualKm) {
        onActualizarVehiculoPerfil(vehiculoFinal, { kilometraje: kmNum });
      }
    }

    const tramos: string[][] = [dias];
    if (!cita && tipoGasto === 'fijo') {
      // Gasto fijo: se crean los vencimientos del próximo año según la frecuencia
      if (frecuencia === 'Semanal') {
        for (let i = 1; i <= 51; i++) tramos.push(dias.map((d) => sumarDias(d, 7 * i)));
      } else if (frecuencia === 'Mensual') {
        for (let i = 1; i <= 11; i++) tramos.push(dias.map((d) => sumarMeses(d, i)));
      } else if (frecuencia === 'Trimestral') {
        for (let i = 1; i <= 3; i++) tramos.push(dias.map((d) => sumarMeses(d, 3 * i)));
      } else if (frecuencia === 'Semestral') {
        tramos.push(dias.map((d) => sumarMeses(d, 6)));
      } else if (frecuencia === 'Anual') {
        tramos.push(dias.map((d) => sumarMeses(d, 12)));
      }
    } else if (rep === 'Mensual') {
      for (let i = 1; i <= 11; i++) tramos.push(dias.map((d) => sumarMeses(d, i)));
    } else if (rep === 'Anual') {
      tramos.push(dias.map((d) => sumarMeses(d, 12)));
    }

    const saludTag: TipoEventoSalud | null =
      cita && tipoSalud !== SIN_TIPO_SALUD ? (tipoSalud as TipoEventoSalud) : null;
    const obsSalud = cita && observacionesSalud.trim() ? observacionesSalud.trim() : null;

    const nuevosRegistros: Registro[] = tramos.map((t, i) => ({
      id: nuevoId(),
      concepto: concepto.trim(),
      categoria: cat,
      miembro: miembroFinal,
      vehiculo: vehiculoFinal,
      kmIntervencion: vehiculoFinal ? kmNum : null,
      tipoIntervencion: intervencionFinal,
      taller: tallerFinal,
      proximaFecha: proxFechaFinal,
      proximosKm: vehiculoFinal ? proxKmNum : null,
      fecha: t[0],
      fechaFin: t.length > 1 ? t[t.length - 1] : null,
      dias: t.length > 1 ? t : null,
      importe: imp,
      pagado: false,
      esCita: cita,
      hora: cita ? hora : null,
      nota: cita && nota.trim() ? nota.trim() : null,
      tipoSalud: saludTag,
      tipoGasto: cita ? null : tipoGasto,
      frecuencia: !cita && tipoGasto === 'fijo' ? frecuencia : null,
      observacionesSalud: obsSalud,
      docs: i === 0 ? docs : [],
    }));

    // Si se ha indicado una fecha límite para próxima revisión, crea recordatorio automático
    if (vehiculoFinal && proxFechaFinal) {
      const tituloProx = intervencionFinal
        ? `Próxima revisión: ${intervencionFinal}`
        : `Próxima revisión: ${concepto.trim()}`;
      nuevosRegistros.push({
        id: nuevoId(),
        concepto: tituloProx,
        categoria: intervencionFinal === 'Seguro del vehículo' ? 'Seguros' : 'Vehículos',
        miembro: miembroFinal,
        vehiculo: vehiculoFinal,
        tipoIntervencion: intervencionFinal,
        taller: tallerFinal,
        proximosKm: proxKmNum,
        fecha: proxFechaFinal,
        importe: 0,
        pagado: false,
        esCita: true,
        hora: '09:00',
        nota: proxKmNum
          ? `Objetivo: ${proxKmNum.toLocaleString('es-ES')} km`
          : 'Recordatorio automático de mantenimiento',
        docs: [],
      });
    }

    onGuardar(nuevosRegistros);
  };

  const alElegir = (e: React.ChangeEvent<HTMLInputElement>) => {
    const f = e.target.files?.[0];
    e.target.value = '';
    void procesar(f, !cita);
  };

  const bloqueadoFacturaODoc = pruebaExpirada;

  return (
    <div className="app">
      <button type="button" className="volver" onClick={onCancelar}>
        ← Cancelar
      </button>
      <h1 style={{ marginTop: 6 }}>Nuevo registro</h1>
      <Segmentado
        opciones={[
          { v: false, t: 'Gasto / Factura' },
          { v: true, t: 'Cita / Recordatorio' },
        ]}
        valor={cita}
        onChange={cambiarTipo}
      />

      {pruebaExpirada ? (
        <div className="aviso" style={{ background: '#fdecea', color: 'var(--rojo)' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, fontWeight: 600 }}>
            <Lock size={16} />
            Período de prueba de 15 días finalizado
          </div>
          <p style={{ margin: '6px 0 0', fontSize: 13 }}>
            La cámara, el escáner y la subida de nuevas facturas o documentos están cerrados.
            {!cita && ' Solo puedes crear recordatorios o citas sin documentos adjuntos.'} Para
            seguir sin límite, activa tu clave en <b>Ajustes → 🔑 Activar VEXA Pro</b>.
          </p>
          <ComprarVexaPro compacto />
        </div>
      ) : (
        <p className="gris pequeno" style={{ margin: '0 0 10px' }}>
          Uso gratuito ilimitado:{' '}
          {diasRestantes === 1
            ? 'te queda 1 día pendiente'
            : `te quedan ${diasRestantes} días pendientes`}
          .
        </p>
      )}

      <input
        ref={archRef}
        type="file"
        accept="image/*,application/pdf"
        hidden
        onChange={alElegir}
      />
      <button
        type="button"
        className={'btn' + (cita ? ' sec' : '')}
        style={{ marginTop: 0 }}
        disabled={!!ocr || bloqueadoFacturaODoc}
        onClick={() => setCamOpen(true)}
      >
        <Camera size={18} />
        {cita ? 'Adjuntar foto de informe o receta' : 'Escanear factura con cámara'}
      </button>
      <button
        type="button"
        className="btn sec"
        style={{ marginTop: 8, marginBottom: 16 }}
        disabled={!!ocr || bloqueadoFacturaODoc}
        onClick={() => archRef.current?.click()}
      >
        <FileUp size={18} />
        Elegir foto de galería o PDF
      </button>

      {ocr && <div className="aviso">Escaneando texto de la factura… {ocr.pct}%</div>}
      {aviso && <div className="aviso">{aviso}</div>}
      {pend.map((d) => (
        <div className="adj" key={d.id}>
          <span>
            {d.tipo === 'application/pdf' ? '📄' : '📷'} {d.nombre}
          </span>
          <button type="button" onClick={() => setPend((p) => p.filter((x) => x.id !== d.id))}>
            Quitar
          </button>
        </div>
      ))}

      <Campo label={cita ? 'Concepto' : 'Nombre del gasto'}>
        <input
          value={concepto}
          onChange={(e) => setConcepto(e.target.value)}
          placeholder={cita ? 'Ej. Vacuna gripe o cita ITV' : 'Ej. Cambio de aceite y filtros'}
          disabled={pruebaExpirada && !cita}
        />
      </Campo>
      <Campo label="Categoría">
        <Lista valor={creando ? NUEVA : cat} opciones={opcionesCat} onChange={elegirCat} />
      </Campo>
      {creando && (
        <div style={{ display: 'flex', gap: 8, marginBottom: 14 }}>
          <input
            placeholder="Nombre de la nueva categoría"
            value={nombreCat}
            onChange={(e) => setNombreCat(e.target.value)}
            aria-label="Nueva categoría"
          />
          <button type="button" className="btn sec peq" onClick={anadirCat}>
            Añadir
          </button>
        </div>
      )}
      {cita && (
        <>
          <Campo label="Etiqueta de salud (opcional)">
            <Lista valor={tipoSalud} opciones={opcionesSalud} onChange={setTipoSalud} />
          </Campo>
          <Campo label="Observaciones rápidas (peso, tensión, temperatura, síntomas)">
            <input
              value={observacionesSalud}
              onChange={(e) => setObservacionesSalud(e.target.value)}
              placeholder="Ej. Peso 68 kg, Tensión 12/8, Temp 36,6 ºC"
            />
          </Campo>
        </>
      )}
      {!cita && (
        <Campo label="Monto del gasto (€)">
          <input
            inputMode="decimal"
            placeholder="0,00"
            value={importe}
            onChange={(e) => setImporte(e.target.value)}
            disabled={pruebaExpirada}
          />
        </Campo>
      )}
      <div className="campo">
        <span>{cita ? 'Fecha(s)' : 'Fecha(s) de vencimiento'}</span>
        <SelectorFechas valor={dias} onChange={setDias} />
      </div>
      {cita && (
        <>
          <Campo label="Hora">
            <input type="time" value={hora} onChange={(e) => setHora(e.target.value)} />
          </Campo>
          <Campo label="Lugar o nota (opcional)">
            <input value={nota} onChange={(e) => setNota(e.target.value)} />
          </Campo>
        </>
      )}
      {cita ? (
        <Campo label="Repetición">
          <Lista valor={rep} opciones={REPETICIONES} onChange={setRep} />
        </Campo>
      ) : (
        <>
          <Campo label="Tipo de gasto">
            <select
              value={tipoGasto}
              onChange={(e) => setTipoGasto(e.target.value as TipoGasto)}
              aria-label="Tipo de gasto"
            >
              <option value="ocasional">Gasto ocasional</option>
              <option value="fijo">Gasto fijo</option>
            </select>
          </Campo>
          {tipoGasto === 'fijo' && (
            <Campo label="Frecuencia del gasto fijo">
              <Lista
                valor={frecuencia}
                opciones={[...FRECUENCIAS_GASTO_FIJO]}
                onChange={(v) => setFrecuencia(v as FrecuenciaGastoFijo)}
              />
            </Campo>
          )}
          <p className="gris pequeno" style={{ marginTop: 0 }}>
            {tipoGasto === 'fijo'
              ? `Se crearán los vencimientos ${frecuencia.toLowerCase()}es del próximo año desde la fecha de vencimiento elegida.`
              : 'Gasto de una sola vez, en la fecha de vencimiento elegida.'}
          </p>
        </>
      )}
      <Campo label="Asignar a persona">
        <Lista
          valor={creandoMiembro ? OTRO_MIEMBRO : miembro}
          opciones={opcionesMiembro}
          onChange={elegirMiembro}
        />
      </Campo>
      {creandoMiembro && (
        <div style={{ display: 'flex', gap: 8, marginBottom: 14 }}>
          <input
            placeholder="Ej. Nieto Pascual, Abuelo Jorge, Amigo Fulano"
            value={nombreMiembro}
            onChange={(e) => setNombreMiembro(e.target.value)}
            aria-label="Nombre de la persona"
          />
          <button
            type="button"
            className="btn sec peq"
            onClick={() => {
              if (!confirmarMiembro()) {
                setError('Escribe el nombre de la persona.');
              }
            }}
          >
            Añadir
          </button>
        </div>
      )}
      {requiereVehiculo && (
        <>
          <Campo label="Vehículo (coche o moto)">
            <Lista
              valor={creandoVehiculo ? OTRO_VEHICULO : vehiculo}
              opciones={opcionesVehiculo}
              onChange={elegirVehiculo}
            />
          </Campo>
          {creandoVehiculo && (
            <div style={{ display: 'flex', gap: 8, marginBottom: 14 }}>
              <input
                placeholder="Ej. Coche Seat Ibiza, Moto Vespa"
                value={nombreVehiculo}
                onChange={(e) => setNombreVehiculo(e.target.value)}
                aria-label="Nombre del coche o moto"
              />
              <button
                type="button"
                className="btn sec peq"
                onClick={() => {
                  if (!confirmarVehiculo()) {
                    setError('Escribe el nombre del coche o moto.');
                  }
                }}
              >
                Añadir
              </button>
            </div>
          )}
        </>
      )}

      {tieneVehiculo && (
        <div
          style={{
            border: '1px solid var(--borde)',
            borderRadius: 12,
            padding: 12,
            marginBottom: 14,
            background: '#f8faff',
          }}
        >
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: 6,
              color: 'var(--azul)',
              fontWeight: 700,
              fontSize: 15,
              marginBottom: 10,
            }}
          >
            <Wrench size={16} />
            Taller y mantenimiento
          </div>

          <Campo label="Kilómetros en la intervención">
            <input
              inputMode="numeric"
              placeholder={
                vehiculosPerfiles[vehiculo]?.kilometraje !== undefined
                  ? `Actual: ${vehiculosPerfiles[vehiculo].kilometraje} km`
                  : 'Ej. 92500'
              }
              value={kmIntervencion}
              onChange={(e) => setKmIntervencion(e.target.value)}
            />
          </Campo>

          <Campo label="Tipo de intervención">
            <Lista
              valor={tipoIntervencion}
              opciones={opcionesIntervencion}
              onChange={setTipoIntervencion}
            />
          </Campo>

          <Campo label="Taller / Proveedor (opcional)">
            <input
              value={taller}
              onChange={(e) => setTaller(e.target.value)}
              placeholder="Ej. Talleres López, ITV, Mapfre"
            />
          </Campo>

          <div style={{ fontSize: 13, fontWeight: 600, marginBottom: 6 }}>
            Próxima revisión recomendada (opcional)
          </div>
          <div style={{ display: 'flex', gap: 8 }}>
            <label className="campo" style={{ flex: 1, marginBottom: 0 }}>
              <span style={{ fontSize: 12 }}>Fecha límite</span>
              <input
                type="date"
                value={proximaFecha}
                onChange={(e) => setProximaFecha(e.target.value)}
              />
            </label>
            <label className="campo" style={{ flex: 1, marginBottom: 0 }}>
              <span style={{ fontSize: 12 }}>Kilómetros objetivo</span>
              <input
                inputMode="numeric"
                placeholder="Ej. 110000"
                value={proximosKm}
                onChange={(e) => setProximosKm(e.target.value)}
              />
            </label>
          </div>
          {proximaFecha && (
            <p className="gris pequeno" style={{ margin: '8px 0 0' }}>
              Se creará un recordatorio automático en Próximos vencimientos y en el Calendario.
            </p>
          )}
        </div>
      )}

      {error && <div className="error">{error}</div>}
      <button
        type="button"
        className="btn"
        disabled={guardando || !!ocr || (pruebaExpirada && !cita)}
        onClick={guardar}
      >
        {guardando ? 'Guardando…' : 'Guardar'}
      </button>

      <CameraModal
        open={camOpen && !pruebaExpirada}
        title={cita ? 'Fotografiar informe o receta' : 'Escanear factura'}
        onCapture={(file) => {
          setCamOpen(false);
          void procesar(file, !cita);
        }}
        onClose={() => setCamOpen(false)}
      />
    </div>
  );
}

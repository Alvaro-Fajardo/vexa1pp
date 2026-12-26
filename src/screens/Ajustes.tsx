import React, { useRef, useState } from 'react';
import {
  AlertTriangle,
  Camera,
  Car,
  ChevronDown,
  ChevronUp,
  FileUp,
  HeartPulse,
} from 'lucide-react';
import { borrarDoc, guardarDoc, reducirImagen } from '../archivos';
import {
  DatosVexa,
  aplicarCopia,
  crearCopiaCompleta,
  descargarCopiaCompleta,
  leerCopia,
  ultimaCopia,
} from '../copia';
import {
  ConfigSync,
  bajarCopiaSync,
  cargarConfigSync,
  cerrarSesionSync,
  crearCuentaSync,
  enviarRecuperacionClave,
  guardarConfigSync,
  iniciarSesionSync,
  subirCopiaSync,
} from '../sincronizacion';
import { CameraModal } from '../components/CameraModal';
import ComprarVexaPro from '../components/ComprarVexaPro';
import { DialogModal } from '../components/DialogModal';
import { DocViewerModal } from '../components/DocViewerModal';
import { PWAInstallButton } from '../pwa/PWAComponents';
import { LicenciaInfo } from '../licencia';
import {
  DIAS_PRUEBA,
  DocMeta,
  FichaSalud,
  GRUPOS_SANGUINEOS,
  MIEMBROS,
  Registro,
  SalarioPersona,
  TIPOS_COMBUSTIBLE,
  TipoCombustible,
  TipoMiembro,
  VehiculoPerfil,
  nuevoId,
} from '../store';

interface FilaOpts {
  onClick?: () => void;
  color?: string;
  colorDer?: string;
}

export default function Ajustes({
  escaneos,
  diasRestantes,
  pruebaExpirada,
  licencia,
  licenciaAviso,
  onActivarLicencia,
  onLiberarLicencia,
  registros,
  extras,
  miembrosExtra,
  onNuevoMiembro,
  onQuitarMiembro,
  fichasSalud,
  onActualizarFichaSalud,
  onAbrirSOS,
  vehiculosExtra,
  vehiculosPerfiles,
  onNuevoVehiculo,
  onQuitarVehiculo,
  onActualizarVehiculoPerfil,
  salarios,
  onRestaurarCopia,
  borrarTodo,
}: {
  escaneos: number;
  diasRestantes: number;
  pruebaExpirada: boolean;
  licencia: LicenciaInfo | null;
  licenciaAviso: string;
  onActivarLicencia: (clave: string) => Promise<LicenciaInfo | null>;
  onLiberarLicencia: () => Promise<void>;
  registros: Registro[];
  extras: string[];
  miembrosExtra: string[];
  onNuevoMiembro: (nombre: string) => void;
  onQuitarMiembro: (nombre: string) => void;
  fichasSalud: Record<string, FichaSalud>;
  onActualizarFichaSalud: (nombreId: string, patch: Partial<FichaSalud>) => void;
  onAbrirSOS: (miembro?: string) => void;
  vehiculosExtra: string[];
  vehiculosPerfiles: Record<string, VehiculoPerfil>;
  onNuevoVehiculo: (nombre: string) => void;
  onQuitarVehiculo: (nombre: string) => void;
  onActualizarVehiculoPerfil: (nombre: string, patch: Partial<VehiculoPerfil>) => void;
  salarios: Record<string, SalarioPersona>;
  onRestaurarCopia: (datos: DatosVexa) => void;
  borrarTodo: () => void;
}) {
  const [aviso, setAviso] = useState<{ title: string; message: string } | null>(null);
  const [confirmReset, setConfirmReset] = useState(false);
  const [claveLicencia, setClaveLicencia] = useState('');
  const [activando, setActivando] = useState(false);
  const [errorLicencia, setErrorLicencia] = useState('');
  const [confirmLiberar, setConfirmLiberar] = useState(false);
  const [nuevoNombre, setNuevoNombre] = useState('');
  const [nuevoTipo, setNuevoTipo] = useState<TipoMiembro>('persona');

  const [nuevoVehiculoNombre, setNuevoVehiculoNombre] = useState('');
  const [nuevaMatricula, setNuevaMatricula] = useState('');
  const [nuevoCombustible, setNuevoCombustible] = useState<TipoCombustible>('Gasolina');
  const [nuevoKm, setNuevoKm] = useState('');
  const [vehiculoAbierto, setVehiculoAbierto] = useState<string | null>(null);

  const [fichaAbierta, setFichaAbierta] = useState<string | null>(null);
  const [camMiembro, setCamMiembro] = useState<string | null>(null);
  const [docMiembroPendiente, setDocMiembroPendiente] = useState<string | null>(null);
  const [docActivo, setDocActivo] = useState<DocMeta | null>(null);
  const fileRef = useRef<HTMLInputElement | null>(null);

  const pronto = (t: string) => () =>
    setAviso({ title: t, message: `${t}: disponible próximamente.` });

  const fila = (t: string, der = '›', opts: FilaOpts = {}) => (
    <button
      type="button"
      className="fila"
      onClick={opts.onClick || pronto(t)}
      style={opts.color ? { color: opts.color } : undefined}
    >
      <span>{t}</span>
      <b style={{ fontSize: 14, color: opts.colorDer || 'var(--gris)' }}>{der}</b>
    </button>
  );

  const datosActuales = (): DatosVexa => ({
    registros,
    escaneos,
    categoriasExtra: extras,
    personas: miembrosExtra,
    fichasSalud,
    vehiculos: vehiculosExtra,
    vehiculosPerfiles,
    salarios,
  });

  const activarConClave = async () => {
    if (!claveLicencia.trim()) {
      setErrorLicencia('Pega primero tu clave de activación en el cuadro grande.');
      return;
    }
    setActivando(true);
    setErrorLicencia('');
    try {
      const info = await onActivarLicencia(claveLicencia);
      if (info) {
        setClaveLicencia('');
        setAviso({
          title: '✅ VEXA Pro activado',
          message: `Tu clave quedó activada en este dispositivo (nº de serie ${info.serial}). Cada clave sirve para un solo móvil. Guarda tu clave: si cambias de móvil, primero libera la clave aquí o pide que te la liberen.`,
        });
      } else {
        setErrorLicencia(
          'Esa clave no es válida. Comprueba que la has pegado entera, sin que falte ningún trozo, y vuelve a intentarlo.'
        );
      }
    } catch (e) {
      setErrorLicencia(e instanceof Error ? e.message : 'No se pudo comprobar la clave.');
    } finally {
      setActivando(false);
    }
  };

  const liberarClave = async () => {
    setActivando(true);
    try {
      await onLiberarLicencia();
      setAviso({
        title: 'Clave liberada',
        message:
          'Esta clave ya no está atada a este dispositivo. Ahora puedes activarla en tu móvil nuevo.',
      });
    } catch (e) {
      setAviso({
        title: 'No se pudo liberar',
        message: e instanceof Error ? e.message : 'No se pudo liberar la clave.',
      });
    } finally {
      setConfirmLiberar(false);
      setActivando(false);
    }
  };

  const [copiaOcupada, setCopiaOcupada] = useState(false);
  const [fechaUltimaCopia, setFechaUltimaCopia] = useState<string | null>(() => ultimaCopia());
  const copiaRef = useRef<HTMLInputElement | null>(null);
  const [copiaPendiente, setCopiaPendiente] = useState<{ texto: string; resumen: string } | null>(
    null
  );

  const exportarCopiaCompleta = async () => {
    setCopiaOcupada(true);
    try {
      const { documentos } = await descargarCopiaCompleta(datosActuales());
      setFechaUltimaCopia(ultimaCopia());
      setAviso({
        title: 'Copia completa descargada',
        message: `Un solo archivo con tus registros, fichas, vehículos y ${documentos} documento(s) adjuntos. Guárdalo fuera del móvil (correo, nube o ordenador): si pierdes el teléfono, con ese archivo recuperas todo.`,
      });
    } catch {
      setAviso({ title: 'Error', message: 'No se pudo crear la copia de seguridad.' });
    } finally {
      setCopiaOcupada(false);
    }
  };

  const elegirCopiaParaRestaurar = async (file: File | undefined) => {
    if (!file) return;
    try {
      const texto = await file.text();
      const copia = leerCopia(texto);
      const fecha = copia.exportadoEn
        ? new Date(copia.exportadoEn).toLocaleString('es-ES')
        : 'fecha desconocida';
      setCopiaPendiente({
        texto,
        resumen: `Copia del ${fecha}: ${copia.datos.registros.length} registro(s) y ${copia.documentos.length} documento(s). Al restaurar se reemplaza TODO lo que hay ahora en este dispositivo.`,
      });
    } catch (e) {
      setAviso({
        title: 'Copia no válida',
        message: e instanceof Error ? e.message : 'No se pudo leer el archivo.',
      });
    }
  };

  const confirmarRestaurar = async () => {
    if (!copiaPendiente) return;
    setCopiaOcupada(true);
    try {
      const datos = await aplicarCopia(leerCopia(copiaPendiente.texto));
      onRestaurarCopia(datos);
      setFechaUltimaCopia(ultimaCopia());
      setAviso({
        title: 'Copia restaurada',
        message: 'Tus registros y documentos vuelven a estar como en la copia.',
      });
    } catch {
      setAviso({ title: 'Error', message: 'No se pudo restaurar la copia.' });
    } finally {
      setCopiaPendiente(null);
      setCopiaOcupada(false);
    }
  };

  // ---- Sincronización en la nube (Supabase) ----
  const [syncCfg, setSyncCfg] = useState<ConfigSync | null>(() => cargarConfigSync());
  const [syncUrl, setSyncUrl] = useState(() => cargarConfigSync()?.url || '');
  const [syncKey, setSyncKey] = useState(() => cargarConfigSync()?.anonKey || '');
  const [syncEmail, setSyncEmail] = useState(() => cargarConfigSync()?.email || '');
  const [syncPass, setSyncPass] = useState('');
  const [verSyncPass, setVerSyncPass] = useState(false);
  const [syncOcupado, setSyncOcupado] = useState(false);
  const [bajarPendiente, setBajarPendiente] = useState(false);

  const errorSync = (e: unknown) =>
    setAviso({
      title: 'Sincronización',
      message: e instanceof Error ? e.message : 'No se pudo conectar. Revisa la conexión.',
    });

  const conectarSync = async (crear: boolean) => {
    if (!syncUrl.trim() || !syncKey.trim() || !syncEmail.trim() || !syncPass) {
      setAviso({
        title: 'Faltan datos',
        message: 'Pega la URL y la clave pública de tu proyecto Supabase, y tu correo y contraseña de VEXA.',
      });
      return;
    }
    setSyncOcupado(true);
    try {
      const cfg = crear
        ? await crearCuentaSync(syncUrl.trim(), syncKey.trim(), syncEmail.trim(), syncPass)
        : await iniciarSesionSync(syncUrl.trim(), syncKey.trim(), syncEmail.trim(), syncPass);
      setSyncCfg(cfg);
      setSyncPass('');
      setAviso({
        title: 'Sincronización conectada',
        message:
          'Ya puedes subir tu copia a la nube. En otro dispositivo, conecta la misma cuenta y baja la copia.',
      });
    } catch (e) {
      errorSync(e);
    } finally {
      setSyncOcupado(false);
    }
  };

  const recuperarClave = async () => {
    if (!syncEmail.trim()) {
      setAviso({
        title: 'Falta tu correo',
        message: 'Escribe primero el correo de tu cuenta VEXA y después toca «¿Olvidaste tu clave?».',
      });
      return;
    }
    setSyncOcupado(true);
    try {
      await enviarRecuperacionClave(syncEmail, syncUrl, syncKey);
      setAviso({
        title: 'Correo enviado',
        message:
          'Revisa tu correo y pulsa el enlace para crear una clave nueva. Usa el enlace del correo más reciente: los anteriores dejan de valer.',
      });
    } catch (e) {
      errorSync(e);
    } finally {
      setSyncOcupado(false);
    }
  };

  const subirSync = async () => {
    if (!syncCfg) return;
    setSyncOcupado(true);
    try {
      const copia = await crearCopiaCompleta(datosActuales());
      setSyncCfg(await subirCopiaSync(syncCfg, copia));
      setAviso({
        title: 'Copia subida',
        message: `Copia completa guardada en la nube (${copia.documentos.length} documento(s)).`,
      });
    } catch (e) {
      errorSync(e);
    } finally {
      setSyncOcupado(false);
    }
  };

  const bajarSync = async () => {
    if (!syncCfg) return;
    setSyncOcupado(true);
    try {
      const { cfg, copia } = await bajarCopiaSync(syncCfg);
      setSyncCfg(cfg);
      if (!copia) {
        setAviso({
          title: 'Sin copia en la nube',
          message: 'Todavía no hay ninguna copia subida con esta cuenta. Sube primero desde el dispositivo que tenga los datos.',
        });
        return;
      }
      const datos = await aplicarCopia(copia);
      onRestaurarCopia(datos);
      setFechaUltimaCopia(ultimaCopia());
      setAviso({
        title: 'Copia descargada',
        message: 'Este dispositivo ya tiene los datos de la nube.',
      });
    } catch (e) {
      errorSync(e);
    } finally {
      setBajarPendiente(false);
      setSyncOcupado(false);
    }
  };

  const anadirPersona = () => {
    const n = nuevoNombre.trim();
    if (!n) return;
    const existeEnBase = MIEMBROS.some((x) => x.toLowerCase() === n.toLowerCase());
    if (!existeEnBase) onNuevoMiembro(n);
    onActualizarFichaSalud(n, { tipo: nuevoTipo });
    setFichaAbierta(n);
    setNuevoNombre('');
  };

  const anadirVehiculo = () => {
    const n = nuevoVehiculoNombre.trim();
    if (!n) return;
    onNuevoVehiculo(n);
    const kmNum = parseInt(nuevoKm.replace(/[^\d]/g, ''), 10);
    onActualizarVehiculoPerfil(n, {
      matricula: nuevaMatricula.trim() || undefined,
      combustible: nuevoCombustible,
      kilometraje: !Number.isNaN(kmNum) && kmNum >= 0 ? kmNum : undefined,
    });
    setVehiculoAbierto(n);
    setNuevoVehiculoNombre('');
    setNuevaMatricula('');
    setNuevoKm('');
  };

  const adjuntarDocMedicacion = async (nombreId: string, file: File | undefined) => {
    if (!file) return;
    const esImg = file.type.startsWith('image/');
    try {
      const meta = await guardarDoc({
        id: nuevoId(),
        nombre: esImg
          ? (file.name || 'receta').replace(/\.\w+$/, '') + '.jpg'
          : file.name || 'receta.pdf',
        tipo: esImg ? 'image/jpeg' : file.type || 'application/pdf',
        blob: esImg ? await reducirImagen(file) : file,
      });
      const actualDocs = fichasSalud[nombreId]?.docs || [];
      onActualizarFichaSalud(nombreId, { docs: [...actualDocs, meta] });
    } catch {
      setAviso({
        title: 'Error',
        message: 'No se pudo guardar la foto de la receta o medicación.',
      });
    }
  };

  const quitarDocMedicacion = (nombreId: string, doc: DocMeta) => {
    void borrarDoc(doc);
    const actualDocs = fichasSalud[nombreId]?.docs || [];
    onActualizarFichaSalud(nombreId, {
      docs: actualDocs.filter((x) => x.id !== doc.id),
    });
  };

  const todosMiembros = Array.from(
    new Set([...MIEMBROS.filter((m) => m !== 'Toda la familia'), ...miembrosExtra])
  );

  const todosVehiculos = Array.from(
    new Set([...vehiculosExtra, ...Object.keys(vehiculosPerfiles)])
  );

  const diasUsados = DIAS_PRUEBA - diasRestantes;
  const pct = Math.min(100, Math.round((diasUsados / DIAS_PRUEBA) * 100));

  return (
    <>
      <h1 style={{ marginBottom: 0 }}>Ajustes</h1>
      {licencia ? (
        <div
          style={{
            border: '2px solid #1a7f37',
            background: '#e9f7ee',
            borderRadius: 14,
            padding: '14px 16px',
            margin: '12px 0',
          }}
        >
          <div style={{ fontSize: 19, fontWeight: 800, color: '#145c28' }}>
            ✅ VEXA Pro activado
          </div>
          <p style={{ margin: '6px 0 0', fontSize: 15, lineHeight: 1.45 }}>
            Sin límite de días en este dispositivo. Nº de serie de tu clave:{' '}
            <b>{licencia.serial}</b>. Cada clave sirve para un solo móvil. Si vas a cambiar
            de móvil, libera primero la clave con el botón de abajo.
          </p>
          <button
            type="button"
            className="btn sec"
            style={{ width: '100%', minHeight: 54, fontSize: 16, fontWeight: 700, marginTop: 12 }}
            disabled={activando}
            onClick={() => setConfirmLiberar(true)}
          >
            Liberar esta clave de este móvil
          </button>
        </div>
      ) : (
        <>
          <div className="susc">
            <div className="tx">
              {pruebaExpirada
                ? `Prueba gratuita de ${DIAS_PRUEBA} días finalizada (cámara y nuevas facturas cerradas)`
                : `Prueba gratuita: ${
                    diasRestantes === 1 ? 'te queda 1 día pendiente' : `te quedan ${diasRestantes} días pendientes`
                  } de ${DIAS_PRUEBA} de uso gratis (${escaneos} escaneos)`}
              <div className="prog">
                <i
                  style={{
                    width: `${pct}%`,
                    background: pruebaExpirada ? 'var(--rojo)' : 'var(--azul)',
                  }}
                />
              </div>
            </div>
          </div>

          <ComprarVexaPro />

          <div
            style={{
              border: '2px solid var(--azul)',
              background: '#f2f7ff',
              borderRadius: 14,
              padding: '14px 16px',
              margin: '12px 0',
            }}
          >
            <div style={{ fontSize: 19, fontWeight: 800 }}>🔑 Activar VEXA Pro</div>
            <p style={{ margin: '6px 0 10px', fontSize: 15, lineHeight: 1.45 }}>
              {pruebaExpirada
                ? 'Tu prueba de 15 días ha terminado. '
                : 'Puedes activarlo ahora o cuando termine tu prueba de 15 días. '}
              Pega aquí la clave que te entregaron al comprar y toca el botón grande.
              Necesitas internet para activarla. Cada clave sirve para un solo móvil.
            </p>
            {licenciaAviso && (
              <div
                role="alert"
                style={{
                  background: '#fff4e5',
                  color: '#7a4a00',
                  borderRadius: 10,
                  padding: '10px 12px',
                  fontSize: 15,
                  fontWeight: 600,
                  marginBottom: 10,
                }}
              >
                {licenciaAviso}
              </div>
            )}
            <label className="campo" style={{ marginBottom: 10 }}>
              <span style={{ fontSize: 15, fontWeight: 700 }}>Tu clave de activación</span>
              <textarea
                value={claveLicencia}
                onChange={(e) => setClaveLicencia(e.target.value)}
                placeholder="VEXA-XXXX-XXXX-XXXX-…"
                rows={3}
                autoCapitalize="characters"
                autoCorrect="off"
                spellCheck={false}
                aria-label="Tu clave de activación de VEXA Pro"
                style={{
                  width: '100%',
                  fontSize: 16,
                  fontFamily: 'ui-monospace, Menlo, Consolas, monospace',
                  padding: '12px',
                  borderRadius: 10,
                  border: '1px solid var(--borde)',
                  boxSizing: 'border-box',
                  wordBreak: 'break-all',
                }}
              />
            </label>
            {errorLicencia && (
              <div
                role="alert"
                style={{
                  background: '#fdecea',
                  color: 'var(--rojo)',
                  borderRadius: 10,
                  padding: '10px 12px',
                  fontSize: 15,
                  fontWeight: 600,
                  marginBottom: 10,
                }}
              >
                {errorLicencia}
              </div>
            )}
            <button
              type="button"
              className="btn"
              style={{ width: '100%', minHeight: 58, fontSize: 18, fontWeight: 800 }}
              disabled={activando}
              onClick={() => void activarConClave()}
            >
              {activando ? 'Comprobando tu clave…' : '🔑 Activar con mi clave'}
            </button>
          </div>
        </>
      )}

      <h2>Aplicación</h2>
      <div style={{ marginBottom: 8 }}>
        <PWAInstallButton />
      </div>

      <h2>Personas y mascotas</h2>
      <p className="gris pequeno" style={{ margin: '0 0 10px' }}>
        Añade los nombres que quieras (ej. Nieto Pascual, Abuelo Jorge, Perro Toby) y completa su
        ficha de salud y emergencia.
      </p>
      <div className="seg peq" style={{ marginBottom: 8 }}>
        <button
          type="button"
          className={nuevoTipo === 'persona' ? 'on' : ''}
          onClick={() => setNuevoTipo('persona')}
        >
          Persona
        </button>
        <button
          type="button"
          className={nuevoTipo === 'mascota' ? 'on' : ''}
          onClick={() => setNuevoTipo('mascota')}
        >
          Mascota
        </button>
      </div>
      <div style={{ display: 'flex', gap: 8, marginBottom: 12 }}>
        <input
          placeholder={
            nuevoTipo === 'mascota'
              ? 'Ej. Perro Toby, Gato Luna'
              : 'Ej. Nieto Pascual, Abuelo Jorge'
          }
          value={nuevoNombre}
          onChange={(e) => setNuevoNombre(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'Enter') anadirPersona();
          }}
          aria-label="Añadir persona o mascota"
        />
        <button type="button" className="btn sec peq" onClick={anadirPersona}>
          Añadir
        </button>
      </div>

      <input
        ref={fileRef}
        type="file"
        accept="image/*,application/pdf"
        hidden
        onChange={(e) => {
          const f = e.target.files?.[0];
          e.target.value = '';
          if (docMiembroPendiente) {
            void adjuntarDocMedicacion(docMiembroPendiente, f);
            setDocMiembroPendiente(null);
          }
        }}
      />

      {todosMiembros.map((m) => {
        const esBase = MIEMBROS.includes(m);
        const ficha: FichaSalud = fichasSalud[m] || {
          nombreId: m,
          tipo: m.toLowerCase() === 'mascota' ? 'mascota' : 'persona',
        };
        const abierto = fichaAbierta === m;
        const esMascota = ficha.tipo === 'mascota';

        return (
          <div
            key={m}
            style={{
              border: '1px solid var(--borde)',
              borderRadius: 12,
              padding: '10px 12px',
              marginBottom: 10,
            }}
          >
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                gap: 8,
              }}
            >
              <div>
                <b style={{ fontSize: 15 }}>{m}</b>
                <span className="gris pequeno" style={{ marginLeft: 8 }}>
                  ({esMascota ? 'Mascota' : 'Persona'})
                </span>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                <button
                  type="button"
                  onClick={() => onAbrirSOS(m)}
                  style={{
                    background: 'none',
                    border: 0,
                    color: 'var(--rojo)',
                    fontSize: 13,
                    fontWeight: 700,
                    display: 'flex',
                    alignItems: 'center',
                    gap: 4,
                    padding: 0,
                  }}
                >
                  <AlertTriangle size={14} />
                  SOS
                </button>
                {!esBase && (
                  <button
                    type="button"
                    onClick={() => onQuitarMiembro(m)}
                    style={{
                      background: 'none',
                      border: 0,
                      color: 'var(--rojo)',
                      fontSize: 13,
                      fontWeight: 600,
                      padding: 0,
                    }}
                  >
                    Quitar
                  </button>
                )}
              </div>
            </div>

            <button
              type="button"
              onClick={() => setFichaAbierta(abierto ? null : m)}
              style={{
                width: '100%',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                marginTop: 8,
                padding: '8px 10px',
                borderRadius: 8,
                border: '1px solid var(--borde)',
                background: '#f8faff',
                color: 'var(--azul)',
                fontWeight: 600,
                fontSize: 14,
              }}
            >
              <span style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                <HeartPulse size={16} />
                Ficha de salud y emergencia
              </span>
              {abierto ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
            </button>

            {abierto && (
              <div style={{ marginTop: 12 }}>
                <div className="seg peq" style={{ marginBottom: 12 }}>
                  <button
                    type="button"
                    className={!esMascota ? 'on' : ''}
                    onClick={() => onActualizarFichaSalud(m, { tipo: 'persona' })}
                  >
                    Persona
                  </button>
                  <button
                    type="button"
                    className={esMascota ? 'on' : ''}
                    onClick={() => onActualizarFichaSalud(m, { tipo: 'mascota' })}
                  >
                    Mascota
                  </button>
                </div>

                {esMascota ? (
                  <>
                    <label className="campo">
                      <span>Número de microchip</span>
                      <input
                        value={ficha.microchip || ''}
                        onChange={(e) =>
                          onActualizarFichaSalud(m, { microchip: e.target.value })
                        }
                        placeholder="Ej. 941000012345678"
                      />
                    </label>
                    <label className="campo">
                      <span>Teléfono / WhatsApp veterinario o contacto</span>
                      <input
                        type="tel"
                        value={ficha.telefonoEmergencia || ''}
                        onChange={(e) =>
                          onActualizarFichaSalud(m, { telefonoEmergencia: e.target.value })
                        }
                        placeholder="+34 600 000 000"
                      />
                    </label>
                    <label className="campo">
                      <span>Alergias</span>
                      <input
                        value={ficha.alergias || ''}
                        onChange={(e) =>
                          onActualizarFichaSalud(m, { alergias: e.target.value })
                        }
                        placeholder="Alimentos, medicamentos, picaduras…"
                      />
                    </label>
                    <label className="campo">
                      <span>Patologías</span>
                      <input
                        value={ficha.afecciones || ''}
                        onChange={(e) =>
                          onActualizarFichaSalud(m, { afecciones: e.target.value })
                        }
                        placeholder="Enfermedades crónicas o antecedentes"
                      />
                    </label>
                    <label className="campo">
                      <span>Medicación habitual</span>
                      <input
                        value={ficha.medicacion || ''}
                        onChange={(e) =>
                          onActualizarFichaSalud(m, { medicacion: e.target.value })
                        }
                        placeholder="Nombre, dosis y pauta"
                      />
                    </label>
                  </>
                ) : (
                  <>
                    <label className="campo">
                      <span>Nombre completo</span>
                      <input
                        value={ficha.nombreCompleto || ''}
                        onChange={(e) =>
                          onActualizarFichaSalud(m, { nombreCompleto: e.target.value })
                        }
                        placeholder="Nombre y apellidos"
                      />
                    </label>
                    <label className="campo">
                      <span>DNI / NIE</span>
                      <input
                        value={ficha.dni || ''}
                        onChange={(e) => onActualizarFichaSalud(m, { dni: e.target.value })}
                        placeholder="12345678A"
                      />
                    </label>
                    <label className="campo">
                      <span>Número de Historia Clínica (NHC / Tarjeta Sanitaria)</span>
                      <input
                        value={ficha.nhc || ''}
                        onChange={(e) => onActualizarFichaSalud(m, { nhc: e.target.value })}
                        placeholder="Número de tarjeta sanitaria"
                      />
                    </label>
                    <label className="campo">
                      <span>Grupo sanguíneo</span>
                      <select
                        value={ficha.grupoSanguineo || ''}
                        onChange={(e) =>
                          onActualizarFichaSalud(m, { grupoSanguineo: e.target.value })
                        }
                      >
                        <option value="">Sin especificar</option>
                        {GRUPOS_SANGUINEOS.filter(Boolean).map((gs) => (
                          <option key={gs} value={gs}>
                            {gs}
                          </option>
                        ))}
                      </select>
                    </label>
                    <label className="campo">
                      <span>Dirección completa del domicilio</span>
                      <input
                        value={ficha.direccion || ''}
                        onChange={(e) =>
                          onActualizarFichaSalud(m, { direccion: e.target.value })
                        }
                        placeholder="Calle, número, piso, ciudad"
                      />
                    </label>
                    <label className="campo">
                      <span>Teléfono propio</span>
                      <input
                        type="tel"
                        value={ficha.telefono || ''}
                        onChange={(e) =>
                          onActualizarFichaSalud(m, { telefono: e.target.value })
                        }
                        placeholder="+34 600 000 000"
                      />
                    </label>
                    <label className="campo">
                      <span>Teléfono / WhatsApp contacto de emergencia o médico</span>
                      <input
                        type="tel"
                        value={ficha.telefonoEmergencia || ''}
                        onChange={(e) =>
                          onActualizarFichaSalud(m, { telefonoEmergencia: e.target.value })
                        }
                        placeholder="+34 600 000 000"
                      />
                    </label>
                    <label className="campo">
                      <span>Afecciones / Enfermedades crónicas</span>
                      <input
                        value={ficha.afecciones || ''}
                        onChange={(e) =>
                          onActualizarFichaSalud(m, { afecciones: e.target.value })
                        }
                        placeholder="Hipertensión, diabetes, asma…"
                      />
                    </label>
                    <label className="campo">
                      <span>Alergias / Intolerancias</span>
                      <input
                        value={ficha.alergias || ''}
                        onChange={(e) =>
                          onActualizarFichaSalud(m, { alergias: e.target.value })
                        }
                        placeholder="Penicilina, lactosa, frutos secos…"
                      />
                    </label>
                    <label className="campo">
                      <span>Medicación habitual</span>
                      <input
                        value={ficha.medicacion || ''}
                        onChange={(e) =>
                          onActualizarFichaSalud(m, { medicacion: e.target.value })
                        }
                        placeholder="Nombre del fármaco, dosis y horario"
                      />
                    </label>
                  </>
                )}

                <div style={{ marginTop: 4 }}>
                  <div style={{ fontSize: 13, fontWeight: 600, marginBottom: 6 }}>
                    Foto de la caja o receta
                  </div>
                  {(ficha.docs || []).map((d) => (
                    <div className="adj" key={d.id}>
                      <span>
                        {d.tipo.startsWith('image/') ? '📷' : '📄'} {d.nombre}
                      </span>
                      <span style={{ display: 'flex', gap: 12 }}>
                        <button
                          type="button"
                          style={{ color: 'var(--azul)' }}
                          onClick={() => setDocActivo(d)}
                        >
                          Abrir
                        </button>
                        <button type="button" onClick={() => quitarDocMedicacion(m, d)}>
                          Quitar
                        </button>
                      </span>
                    </div>
                  ))}
                  <div style={{ display: 'flex', gap: 8 }}>
                    <button
                      type="button"
                      className="btn sec peq"
                      style={{ flex: 1 }}
                      onClick={() => setCamMiembro(m)}
                    >
                      <Camera size={15} />
                      Foto caja/receta
                    </button>
                    <button
                      type="button"
                      className="btn sec peq"
                      style={{ flex: 1 }}
                      onClick={() => {
                        setDocMiembroPendiente(m);
                        fileRef.current?.click();
                      }}
                    >
                      <FileUp size={15} />
                      Archivo / PDF
                    </button>
                  </div>
                </div>
              </div>
            )}
          </div>
        );
      })}

      <h2>Vehículos (coches y motos)</h2>
      <p className="gris pequeno" style={{ margin: '0 0 10px' }}>
        Da de alta cada vehículo con su matrícula, combustible y kilometraje actual.
      </p>
      <div
        style={{
          border: '1px solid var(--borde)',
          borderRadius: 12,
          padding: 12,
          marginBottom: 12,
          background: '#f8faff',
        }}
      >
        <label className="campo">
          <span>Nombre / Modelo del vehículo</span>
          <input
            placeholder="Ej. Coche Seat Ibiza, Moto Vespa"
            value={nuevoVehiculoNombre}
            onChange={(e) => setNuevoVehiculoNombre(e.target.value)}
          />
        </label>
        <div style={{ display: 'flex', gap: 8 }}>
          <label className="campo" style={{ flex: 1 }}>
            <span>Matrícula</span>
            <input
              placeholder="Ej. 1234 ABC"
              value={nuevaMatricula}
              onChange={(e) => setNuevaMatricula(e.target.value.toUpperCase())}
            />
          </label>
          <label className="campo" style={{ flex: 1 }}>
            <span>Combustible</span>
            <select
              value={nuevoCombustible}
              onChange={(e) => setNuevoCombustible(e.target.value as TipoCombustible)}
            >
              {TIPOS_COMBUSTIBLE.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </label>
        </div>
        <label className="campo" style={{ marginBottom: 10 }}>
          <span>Kilometraje actual</span>
          <input
            inputMode="numeric"
            placeholder="Ej. 85000"
            value={nuevoKm}
            onChange={(e) => setNuevoKm(e.target.value)}
          />
        </label>
        <button
          type="button"
          className="btn sec"
          style={{ marginTop: 0 }}
          onClick={anadirVehiculo}
        >
          Añadir vehículo
        </button>
      </div>

      {todosVehiculos.length === 0 ? (
        <p className="gris pequeno" style={{ margin: '0 0 12px' }}>
          Aún no has dado de alta ningún vehículo.
        </p>
      ) : (
        todosVehiculos.map((v) => {
          const perfil: VehiculoPerfil = vehiculosPerfiles[v] || { nombre: v };
          const abierto = vehiculoAbierto === v;
          return (
            <div
              key={v}
              style={{
                border: '1px solid var(--borde)',
                borderRadius: 12,
                padding: '10px 12px',
                marginBottom: 10,
              }}
            >
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  gap: 8,
                }}
              >
                <div>
                  <b style={{ fontSize: 15 }}>{v}</b>
                  <div className="gris pequeno">
                    {[
                      perfil.matricula,
                      perfil.combustible,
                      perfil.kilometraje !== undefined
                        ? `${perfil.kilometraje.toLocaleString('es-ES')} km`
                        : undefined,
                    ]
                      .filter(Boolean)
                      .join(' · ') || 'Sin matrícula ni km'}
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => onQuitarVehiculo(v)}
                  style={{
                    background: 'none',
                    border: 0,
                    color: 'var(--rojo)',
                    fontSize: 13,
                    fontWeight: 600,
                    padding: 0,
                  }}
                >
                  Quitar
                </button>
              </div>

              <button
                type="button"
                onClick={() => setVehiculoAbierto(abierto ? null : v)}
                style={{
                  width: '100%',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  marginTop: 8,
                  padding: '8px 10px',
                  borderRadius: 8,
                  border: '1px solid var(--borde)',
                  background: '#f8faff',
                  color: 'var(--azul)',
                  fontWeight: 600,
                  fontSize: 14,
                }}
              >
                <span style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                  <Car size={16} />
                  Ficha del vehículo
                </span>
                {abierto ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
              </button>

              {abierto && (
                <div style={{ marginTop: 12 }}>
                  <label className="campo">
                    <span>Matrícula</span>
                    <input
                      value={perfil.matricula || ''}
                      onChange={(e) =>
                        onActualizarVehiculoPerfil(v, {
                          matricula: e.target.value.toUpperCase(),
                        })
                      }
                      placeholder="1234 ABC"
                    />
                  </label>
                  <label className="campo">
                    <span>Tipo de combustible</span>
                    <select
                      value={perfil.combustible || 'Gasolina'}
                      onChange={(e) =>
                        onActualizarVehiculoPerfil(v, {
                          combustible: e.target.value as TipoCombustible,
                        })
                      }
                    >
                      {TIPOS_COMBUSTIBLE.map((c) => (
                        <option key={c} value={c}>
                          {c}
                        </option>
                      ))}
                    </select>
                  </label>
                  <label className="campo" style={{ marginBottom: 0 }}>
                    <span>Kilometraje actual</span>
                    <input
                      inputMode="numeric"
                      value={perfil.kilometraje !== undefined ? String(perfil.kilometraje) : ''}
                      onChange={(e) => {
                        const val = parseInt(e.target.value.replace(/[^\d]/g, ''), 10);
                        onActualizarVehiculoPerfil(v, {
                          kilometraje: !Number.isNaN(val) ? val : undefined,
                        });
                      }}
                      placeholder="85000"
                    />
                  </label>
                </div>
              )}
            </div>
          );
        })
      )}

      <h2>Seguridad</h2>
      {fila('Passkey', 'Activada', { colorDer: 'var(--azul-o)' })}
      {fila('Verificación en 2 pasos', 'Activada', { colorDer: 'var(--azul-o)' })}
      {fila('Bloqueo con huella', 'Activado', { colorDer: 'var(--azul-o)' })}
      {fila('Dispositivos y sesiones')}

      <h2>Copia de seguridad</h2>
      <p className="gris pequeno" style={{ margin: '0 0 10px' }}>
        {fechaUltimaCopia
          ? `Última copia: ${new Date(fechaUltimaCopia).toLocaleString('es-ES')}.`
          : 'Todavía no has hecho ninguna copia. Si pierdes el móvil, se pierde todo: haz una ahora y guárdala fuera del teléfono.'}
      </p>
      {fila('Descargar copia completa', copiaOcupada ? 'Creando…' : 'Descargar ›', {
        onClick: () => {
          if (!copiaOcupada) void exportarCopiaCompleta();
        },
      })}
      {fila('Restaurar copia completa', 'Elegir archivo ›', {
        onClick: () => copiaRef.current?.click(),
      })}
      <input
        ref={copiaRef}
        type="file"
        accept="application/json,.json"
        hidden
        onChange={(e) => {
          const f = e.target.files?.[0];
          e.target.value = '';
          void elegirCopiaParaRestaurar(f);
        }}
      />

      <h2>Sincronización en la nube</h2>
      {syncCfg ? (
        <>
          <p className="gris pequeno" style={{ margin: '0 0 10px' }}>
            Conectado como {syncCfg.email}.
            {syncCfg.ultimaSync
              ? ` Última sincronización: ${new Date(syncCfg.ultimaSync).toLocaleString('es-ES')}.`
              : ' Aún no se ha sincronizado.'}
          </p>
          {fila('Subir copia a la nube ahora', syncOcupado ? 'Subiendo…' : 'Subir ›', {
            onClick: () => {
              if (!syncOcupado) void subirSync();
            },
          })}
          {fila('Bajar copia de la nube', 'Bajar ›', {
            onClick: () => setBajarPendiente(true),
          })}
          {fila('Sincronización automática', syncCfg.automatica ? 'Activada' : 'Desactivada', {
            onClick: () => {
              const cfg = { ...syncCfg, automatica: !syncCfg.automatica };
              guardarConfigSync(cfg);
              setSyncCfg(cfg);
            },
          })}
          {fila('Desconectar sincronización', '›', {
            onClick: () => {
              cerrarSesionSync();
              setSyncCfg(null);
            },
          })}
        </>
      ) : (
        <>
          <p className="gris pequeno" style={{ margin: '0 0 10px' }}>
            Opcional: con una cuenta gratuita de Supabase, tu copia completa se guarda en la nube
            y aparece en tus otros dispositivos. Sin conectar, VEXA sigue funcionando en local y
            sin conexión.
          </p>
          <label className="campo">
            <span>URL del proyecto Supabase</span>
            <input
              value={syncUrl}
              onChange={(e) => setSyncUrl(e.target.value)}
              placeholder="https://xxxx.supabase.co"
              autoCapitalize="none"
            />
          </label>
          <label className="campo">
            <span>Clave pública (anon)</span>
            <input
              value={syncKey}
              onChange={(e) => setSyncKey(e.target.value)}
              placeholder="eyJ…"
              autoCapitalize="none"
            />
          </label>
          <label className="campo">
            <span>Correo de tu cuenta VEXA</span>
            <input
              type="email"
              value={syncEmail}
              onChange={(e) => setSyncEmail(e.target.value)}
              autoCapitalize="none"
            />
          </label>
          <label className="campo">
            <span>Contraseña</span>
            <div style={{ display: 'flex', gap: 8 }}>
              <input
                type={verSyncPass ? 'text' : 'password'}
                value={syncPass}
                onChange={(e) => setSyncPass(e.target.value)}
                autoComplete="current-password"
                autoCapitalize="none"
                style={{ height: 54, fontSize: 18, flex: '1 1 auto', width: 'auto', minWidth: 0 }}
              />
              <button
                type="button"
                className="btn sec"
                aria-label={verSyncPass ? 'Ocultar contraseña' : 'Ver contraseña'}
                aria-pressed={verSyncPass}
                style={{ height: 54, width: 90, flex: '0 0 90px', marginTop: 0, fontSize: 16, padding: '0 6px' }}
                onClick={() => setVerSyncPass((v) => !v)}
              >
                {verSyncPass ? '🙈 Ocultar' : '👁️ Ver'}
              </button>
            </div>
          </label>
          <div style={{ display: 'flex', gap: 8 }}>
            <button
              type="button"
              className="btn sec peq"
              style={{ flex: 1 }}
              disabled={syncOcupado}
              onClick={() => void conectarSync(false)}
            >
              Iniciar sesión
            </button>
            <button
              type="button"
              className="btn sec peq"
              style={{ flex: 1 }}
              disabled={syncOcupado}
              onClick={() => void conectarSync(true)}
            >
              Crear cuenta
            </button>
          </div>
          <button
            type="button"
            className="btn sec"
            style={{ height: 56, fontSize: 17 }}
            disabled={syncOcupado}
            onClick={() => void recuperarClave()}
          >
            🔑 ¿Olvidaste tu clave?
          </button>
          <p className="gris pequeno" style={{ margin: '6px 0 0' }}>
            Escribe tu correo arriba y toca este botón: te llegará un correo con un enlace para
            crear una clave nueva.
          </p>
        </>
      )}

      <h2>Mis datos</h2>
      {fila('Política de privacidad', '›', {
        onClick: () =>
          setAviso({
            title: 'Política de privacidad',
            message: syncCfg
              ? 'Tus datos se guardan en tu dispositivo y, porque activaste la sincronización, también en tu propio proyecto Supabase, protegidos por tu cuenta. Nadie más puede leer tu copia.'
              : 'Tus registros, fichas médicas, vehículos y documentos escaneados se guardan únicamente de forma local en tu dispositivo (localStorage e IndexedDB). No enviamos tus datos a servidores externos salvo que actives la sincronización.',
          }),
      })}
      {fila('Eliminar mi cuenta y mis datos', '›', {
        onClick: () => setConfirmReset(true),
        color: 'var(--rojo)',
        colorDer: 'var(--rojo)',
      })}

      <DialogModal
        open={!!copiaPendiente}
        title="Restaurar copia completa"
        message={copiaPendiente?.resumen || ''}
        confirmLabel="Restaurar y reemplazar"
        cancelLabel="Cancelar"
        danger
        onConfirm={() => void confirmarRestaurar()}
        onCancel={() => setCopiaPendiente(null)}
      />

      <DialogModal
        open={bajarPendiente}
        title="Bajar copia de la nube"
        message="Se reemplazarán los datos de este dispositivo por la copia guardada en la nube. ¿Continuar?"
        confirmLabel="Bajar y reemplazar"
        cancelLabel="Cancelar"
        danger
        onConfirm={() => void bajarSync()}
        onCancel={() => setBajarPendiente(false)}
      />

      <CameraModal
        open={!!camMiembro}
        title="Fotografiar caja o receta"
        onCapture={(file) => {
          const target = camMiembro;
          setCamMiembro(null);
          if (target) void adjuntarDocMedicacion(target, file);
        }}
        onClose={() => setCamMiembro(null)}
      />

      <DocViewerModal doc={docActivo} onClose={() => setDocActivo(null)} />

      <DialogModal
        open={!!aviso}
        title={aviso?.title || ''}
        message={aviso?.message || ''}
        onConfirm={() => setAviso(null)}
      />

      <DialogModal
        open={confirmLiberar}
        title="Liberar clave"
        message="La clave dejará de estar atada a este móvil y VEXA Pro se desactivará aquí. Podrás activarla en tu móvil nuevo. ¿Continuar?"
        confirmLabel="Sí, liberar clave"
        cancelLabel="Cancelar"
        danger
        onConfirm={() => void liberarClave()}
        onCancel={() => setConfirmLiberar(false)}
      />

      <DialogModal
        open={confirmReset}
        title="Eliminar datos"
        message="Se borrarán todos tus registros, fichas médicas, vehículos y documentos guardados en este dispositivo. ¿Continuar?"
        confirmLabel="Eliminar todo"
        cancelLabel="Cancelar"
        danger
        onConfirm={() => {
          setConfirmReset(false);
          borrarTodo();
        }}
        onCancel={() => setConfirmReset(false)}
      />
    </>
  );
}

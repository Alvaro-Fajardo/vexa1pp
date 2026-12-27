import { useEffect, useState } from 'react';
import { BellRing, CheckCircle2, X } from 'lucide-react';
import {
  EJEMPLOS,
  FichaSalud,
  Registro,
  SalarioPersona,
  VehiculoPerfil,
  cargar,
  estadoPrueba,
  eur,
  fechaTxt,
  guardar,
} from './store';
import { descargarAlarmaICS, etiquetaAlarmaMovil } from './ics';
import { borrarDoc, borrarTodosLosDocs } from './archivos';
import { DatosVexa, crearCopiaCompleta } from './copia';
import { cargarConfigSync, subirCopiaSync, tokenRecuperacionEnHash } from './sincronizacion';
import { OfflineIndicator } from './pwa/PWAComponents';
import { LicenciaGuardada, LicenciaInfo, validarClave } from './licencia';
import {
  activarLicenciaEnServidor,
  comprobarLicenciaEnServidor,
  dentroDeGracia,
  esActivacionValida,
  liberarMiLicenciaEnServidor,
  mensajeEstadoLicencia,
  tocaComprobar,
} from './licencia-servidor';
import { SOSModal } from './components/SOSModal';
import Login from './screens/Login';
import RecuperarClave from './screens/RecuperarClave';
import Home from './screens/Home';
import Calendario from './screens/Calendario';
import Registros from './screens/Registros';
import Salario from './screens/Salario';
import Ajustes from './screens/Ajustes';
import Manual from './screens/Manual';
import Ficha from './screens/Ficha';
import Nuevo from './screens/Nuevo';

type TabId = 'inicio' | 'calendario' | 'registros' | 'salario' | 'ajustes' | 'manual';
type PantallaState = { tipo: 'nuevo' } | { tipo: 'ficha'; id: string } | null;

const TABS: [TabId, string][] = [
  ['inicio', 'Inicio'],
  ['calendario', 'Calendario'],
  ['registros', 'Gastos'],
  ['salario', 'Ingresos'],
  ['ajustes', 'Ajustes'],
  ['manual', '📖 Manual'],
];

export default function App() {
  const [listo, setListo] = useState(false);
  const [registros, setRegistros] = useState<Registro[]>([]);
  const [escaneos, setEscaneos] = useState(0);
  const [inicioPrueba, setInicioPrueba] = useState<number>(() => Date.now());
  const [licencia, setLicencia] = useState<LicenciaInfo | null>(null);
  const [licenciaAviso, setLicenciaAviso] = useState('');
  const [extras, setExtras] = useState<string[]>([]);
  const [miembrosExtra, setMiembrosExtra] = useState<string[]>([]);
  const [vehiculosExtra, setVehiculosExtra] = useState<string[]>([]);
  const [vehiculosPerfiles, setVehiculosPerfiles] = useState<Record<string, VehiculoPerfil>>({});
  const [fichasSalud, setFichasSalud] = useState<Record<string, FichaSalud>>({});
  const [salarios, setSalarios] = useState<Record<string, SalarioPersona>>({});
  const [entrado, setEntrado] = useState(false);
  const [nombreUsuario, setNombreUsuario] = useState('');
  const [nombreInput, setNombreInput] = useState('');
  const [tab, setTab] = useState<TabId>('inicio');
  const [pantalla, setPantalla] = useState<PantallaState>(null);
  const [sosOpen, setSosOpen] = useState(false);
  const [sosMiembro, setSosMiembro] = useState<string | null>(null);
  const [ahoraMs, setAhoraMs] = useState<number>(() => Date.now());
  // Apertura desde el correo de recuperación de clave (hash type=recovery)
  const [recuperacion, setRecuperacion] = useState<string | 'caducado' | null>(() =>
    tokenRecuperacionEnHash()
  );
  const [recienGuardados, setRecienGuardados] = useState<Registro[] | null>(null);
  const [alarmaGuardadaIds, setAlarmaGuardadaIds] = useState<string[]>([]);

  // Carga inicial desde el almacenamiento local del dispositivo
  useEffect(() => {
    (async () => {
      setRegistros(await cargar<Registro[]>('registros', EJEMPLOS));
      setEscaneos(await cargar<number>('escaneos', 0));
      const inicioGuardado = await cargar<number | null>('inicioPrueba', null);
      setInicioPrueba(inicioGuardado ?? Date.now());
      setEntrado(await cargar<boolean>('entrado', false));
      setNombreUsuario(await cargar<string>('nombreUsuario', ''));
      setExtras(await cargar<string[]>('categorias', []));
      setMiembrosExtra(await cargar<string[]>('miembros', []));
      setVehiculosExtra(await cargar<string[]>('vehiculos', []));
      setVehiculosPerfiles(await cargar<Record<string, VehiculoPerfil>>('vehiculosPerfiles', {}));
      setFichasSalud(await cargar<Record<string, FichaSalud>>('fichasSalud', {}));
      setSalarios(await cargar<Record<string, SalarioPersona>>('salarios', {}));
      // Licencia Pro: firma local + reclamación en servidor para un solo
      // dispositivo. Sin conexión se respeta la gracia de 30 días desde la
      // última verificación buena. Las activaciones anteriores al servidor
      // intentan reclamar la clave al actualizar, con la misma gracia de
      // migración para no dejar fuera de golpe a quien ya pagó.
      const licGuardada = await cargar<LicenciaGuardada | null>('licenciaPro', null);
      if (licGuardada?.clave) {
        try {
          const info = await validarClave(licGuardada.clave);
          if (info) {
            const ahora = new Date().toISOString();
            const guardada: LicenciaGuardada = {
              ...licGuardada,
              serial: info.serial,
              migracionDesde: licGuardada.servidorVerificadoEn
                ? licGuardada.migracionDesde
                : licGuardada.migracionDesde || ahora,
            };
            const enGracia =
              dentroDeGracia(guardada.servidorVerificadoEn) ||
              (!guardada.servidorVerificadoEn && dentroDeGracia(guardada.migracionDesde));
            if (enGracia) setLicencia(info);
            else {
              setLicenciaAviso(
                'Conéctate a internet para comprobar tu clave de VEXA Pro en este dispositivo.'
              );
            }
            await guardar<LicenciaGuardada>('licenciaPro', guardada);

            if (!guardada.servidorVerificadoEn || tocaComprobar(guardada.servidorVerificadoEn)) {
              const respuesta = guardada.servidorVerificadoEn
                ? await comprobarLicenciaEnServidor(guardada.clave, info)
                : await activarLicenciaEnServidor(guardada.clave, info);
              if (esActivacionValida(respuesta.estado)) {
                await guardar<LicenciaGuardada>('licenciaPro', {
                  ...guardada,
                  servidorVerificadoEn: respuesta.verificada_en || ahora,
                  servidorEstado: respuesta.estado,
                });
                setLicencia(info);
                setLicenciaAviso('');
              } else if (
                respuesta.estado === 'ocupada' ||
                respuesta.estado === 'revocada' ||
                respuesta.estado === 'liberada' ||
                respuesta.estado === 'no_registrada' ||
                respuesta.estado === 'clave_no_valida'
              ) {
                await guardar<LicenciaGuardada>('licenciaPro', {
                  ...guardada,
                  servidorEstado: respuesta.estado,
                });
                setLicencia(null);
                setLicenciaAviso(mensajeEstadoLicencia(respuesta));
              } else if (!enGracia) {
                setLicenciaAviso(mensajeEstadoLicencia(respuesta));
              }
            }
          }
        } catch {
          setLicencia(null);
        }
      }
      setListo(true);
    })();
  }, []);

  // Guardado automático local
  useEffect(() => {
    if (listo) void guardar('registros', registros);
  }, [registros, listo]);
  useEffect(() => {
    if (listo) void guardar('escaneos', escaneos);
  }, [escaneos, listo]);
  useEffect(() => {
    if (listo) void guardar('inicioPrueba', inicioPrueba);
  }, [inicioPrueba, listo]);
  useEffect(() => {
    if (listo) void guardar('entrado', entrado);
  }, [entrado, listo]);
  useEffect(() => {
    if (listo) void guardar('nombreUsuario', nombreUsuario);
  }, [nombreUsuario, listo]);
  useEffect(() => {
    if (listo) void guardar('categorias', extras);
  }, [extras, listo]);
  useEffect(() => {
    if (listo) void guardar('miembros', miembrosExtra);
  }, [miembrosExtra, listo]);
  useEffect(() => {
    if (listo) void guardar('vehiculos', vehiculosExtra);
  }, [vehiculosExtra, listo]);
  useEffect(() => {
    if (listo) void guardar('vehiculosPerfiles', vehiculosPerfiles);
  }, [vehiculosPerfiles, listo]);
  useEffect(() => {
    if (listo) void guardar('fichasSalud', fichasSalud);
  }, [fichasSalud, listo]);
  useEffect(() => {
    if (listo) void guardar('salarios', salarios);
  }, [salarios, listo]);

  useEffect(() => {
    const actualizarHora = () => setAhoraMs(Date.now());
    const alCambiarVisibilidad = () => {
      if (document.visibilityState === 'visible') actualizarHora();
    };
    const timer = window.setInterval(actualizarHora, 60 * 1000);
    window.addEventListener('focus', actualizarHora);
    document.addEventListener('visibilitychange', alCambiarVisibilidad);
    return () => {
      window.clearInterval(timer);
      window.removeEventListener('focus', actualizarHora);
      document.removeEventListener('visibilitychange', alCambiarVisibilidad);
    };
  }, []);

  const { diasRestantes, expirada: pruebaTerminada } = estadoPrueba(inicioPrueba, ahoraMs);
  // Con la clave Pro activada no hay límite de días: nada queda cerrado.
  const pruebaExpirada = pruebaTerminada && !licencia;

  const activarLicencia = async (clave: string): Promise<LicenciaInfo | null> => {
    const info = await validarClave(clave);
    if (!info) return null;
    const respuesta = await activarLicenciaEnServidor(clave, info);
    if (!esActivacionValida(respuesta.estado)) {
      throw new Error(mensajeEstadoLicencia(respuesta));
    }
    const ahora = new Date().toISOString();
    await guardar<LicenciaGuardada>('licenciaPro', {
      clave: clave.trim(),
      activadaEn: respuesta.activada_en || ahora,
      serial: info.serial,
      servidorVerificadoEn: respuesta.verificada_en || ahora,
      servidorEstado: respuesta.estado,
    });
    setLicencia(info);
    setLicenciaAviso('');
    return info;
  };

  const liberarLicencia = async (): Promise<void> => {
    const guardada = await cargar<LicenciaGuardada | null>('licenciaPro', null);
    if (!guardada?.clave) throw new Error('No hay ninguna clave activada en este dispositivo.');
    const info = await validarClave(guardada.clave);
    if (!info) throw new Error('La clave guardada ya no es válida.');
    const respuesta = await liberarMiLicenciaEnServidor(guardada.clave, info);
    if (respuesta.estado !== 'liberada') {
      throw new Error(mensajeEstadoLicencia(respuesta));
    }
    await guardar<LicenciaGuardada | null>('licenciaPro', null);
    setLicencia(null);
    setLicenciaAviso('');
  };

  const abrir = (id: string) => setPantalla({ tipo: 'ficha', id });
  const nuevo = () => setPantalla({ tipo: 'nuevo' });
  const cerrar = () => setPantalla(null);
  const abrirSOS = (miembro?: string) => {
    setSosMiembro(miembro || null);
    setSosOpen(true);
  };

  const marcarPagado = (id: string) => {
    setRegistros((r) =>
      r.map((x) => (x.id === id ? { ...x, pagado: true, pendienteManual: false } : x))
    );
    cerrar();
  };

  const marcarPendiente = (id: string, cerrarDespues = false) => {
    setRegistros((r) =>
      r.map((x) =>
        x.id === id ? { ...x, pagado: false, pendienteManual: x.esCita ? true : false } : x
      )
    );
    if (cerrarDespues) cerrar();
  };

  const actualizar = (id: string, patch: Partial<Registro>) =>
    setRegistros((r) => r.map((x) => (x.id === id ? { ...x, ...patch } : x)));

  const eliminar = (id: string) => {
    const rr = registros.find((x) => x.id === id);
    if (rr?.docs) rr.docs.forEach((d) => void borrarDoc(d));
    setRegistros((r) => r.filter((x) => x.id !== id));
    cerrar();
  };

  const anadir = (nuevos: Registro[]) => {
    setRegistros((r) => [...r, ...nuevos]);
    cerrar();
    if (nuevos.length > 0) {
      const principales: Registro[] = [nuevos[0]];
      const ultimo = nuevos[nuevos.length - 1];
      if (ultimo && ultimo.id !== nuevos[0].id && ultimo.concepto !== nuevos[0].concepto) {
        principales.push(ultimo);
      }
      setAlarmaGuardadaIds([]);
      setRecienGuardados(principales);
    }
  };

  const nuevaCategoria = (n: string) =>
    setExtras((e) => (e.some((x) => x.toLowerCase() === n.toLowerCase()) ? e : [...e, n]));

  const nuevoMiembro = (n: string) =>
    setMiembrosExtra((m) => (m.some((x) => x.toLowerCase() === n.toLowerCase()) ? m : [...m, n]));

  const quitarMiembro = (n: string) => {
    setMiembrosExtra((m) => m.filter((x) => x !== n));
    const ficha = fichasSalud[n];
    if (ficha?.docs) ficha.docs.forEach((d) => void borrarDoc(d));
    setFichasSalud((prev) => {
      const next = { ...prev };
      delete next[n];
      return next;
    });
    setSalarios((prev) => {
      const next = { ...prev };
      delete next[n];
      return next;
    });
  };

  const actualizarSalario = (persona: string, datos: SalarioPersona) =>
    setSalarios((prev) => ({ ...prev, [persona]: datos }));

  const actualizarFichaSalud = (nombreId: string, patch: Partial<FichaSalud>) => {
    setFichasSalud((prev) => {
      const actual: FichaSalud = prev[nombreId] || {
        nombreId,
        tipo: nombreId.toLowerCase() === 'mascota' ? 'mascota' : 'persona',
      };
      return {
        ...prev,
        [nombreId]: { ...actual, ...patch, nombreId },
      };
    });
  };

  const nuevoVehiculo = (n: string) =>
    setVehiculosExtra((v) => (v.some((x) => x.toLowerCase() === n.toLowerCase()) ? v : [...v, n]));

  const quitarVehiculo = (n: string) => {
    setVehiculosExtra((v) => v.filter((x) => x !== n));
    setVehiculosPerfiles((prev) => {
      const next = { ...prev };
      delete next[n];
      return next;
    });
  };

  const actualizarVehiculoPerfil = (nombre: string, patch: Partial<VehiculoPerfil>) => {
    setVehiculosPerfiles((prev) => {
      const actual: VehiculoPerfil = prev[nombre] || { nombre };
      return {
        ...prev,
        [nombre]: { ...actual, ...patch, nombre },
      };
    });
  };


  // Al empezar se pregunta el nombre: sustituye a «Yo» en personas, registros,
  // salarios y fichas de salud que ya existieran con ese nombre genérico.
  const guardarNombreUsuario = () => {
    const nombre = nombreInput.trim();
    if (!nombre) return;
    setNombreUsuario(nombre);
    setMiembrosExtra((prev) => [nombre, ...prev.filter((m) => m !== nombre && m !== 'Yo')]);
    setRegistros((prev) => prev.map((r) => (r.miembro === 'Yo' ? { ...r, miembro: nombre } : r)));
    setSalarios((prev) => {
      if (!prev['Yo'] || prev[nombre]) return prev;
      const next = { ...prev, [nombre]: { ...prev['Yo'], persona: nombre } };
      delete next['Yo'];
      return next;
    });
    setFichasSalud((prev) => {
      if (!prev['Yo'] || prev[nombre]) return prev;
      const next = { ...prev, [nombre]: { ...prev['Yo'], nombreId: nombre } };
      delete next['Yo'];
      return next;
    });
  };

  // Restaurar una copia completa (archivo o nube): reemplaza el estado local.
  const restaurarCopia = (datos: DatosVexa) => {
    const renombrar = (n: string) => (n === 'Yo' && nombreUsuario ? nombreUsuario : n);
    setRegistros((datos.registros || []).map((r) => ({ ...r, miembro: renombrar(r.miembro) })));
    setEscaneos(datos.escaneos || 0);
    setExtras(datos.categoriasExtra || []);
    setMiembrosExtra(Array.from(new Set((datos.personas || []).map(renombrar))));
    setFichasSalud(
      Object.fromEntries(
        Object.entries(datos.fichasSalud || {}).map(([k, v]) => [
          renombrar(k),
          { ...v, nombreId: renombrar(v.nombreId || k) },
        ])
      )
    );
    setVehiculosExtra(datos.vehiculos || []);
    setVehiculosPerfiles(datos.vehiculosPerfiles || {});
    setSalarios(
      Object.fromEntries(
        Object.entries(datos.salarios || {}).map(([k, v]) => [
          renombrar(k),
          { ...v, persona: renombrar(v.persona || k) },
        ])
      )
    );
    setPantalla(null);
  };

  // Sincronización automática (si está activada y hay sesión): sube la copia
  // completa unos segundos después del último cambio. Sin conexión o sin
  // configurar, no hace nada y la app sigue en local.
  useEffect(() => {
    if (!listo || !entrado) return;
    const cfg = cargarConfigSync();
    if (!cfg || !cfg.automatica || !navigator.onLine) return;
    const t = window.setTimeout(() => {
      void (async () => {
        try {
          const copia = await crearCopiaCompleta({
            registros,
            escaneos,
            categoriasExtra: extras,
            personas: miembrosExtra,
            fichasSalud,
            vehiculos: vehiculosExtra,
            vehiculosPerfiles,
            salarios,
          });
          await subirCopiaSync(cfg, copia);
        } catch {
          /* se reintentará con el siguiente cambio o a mano en Ajustes */
        }
      })();
    }, 6000);
    return () => window.clearTimeout(t);
  }, [listo, entrado, registros, escaneos, extras, miembrosExtra, fichasSalud, vehiculosExtra, vehiculosPerfiles, salarios]);

  const borrarTodo = () => {
    registros.forEach((r) => (r.docs || []).forEach((d) => void borrarDoc(d)));
    Object.values(fichasSalud).forEach((f) => (f.docs || []).forEach((d) => void borrarDoc(d)));
    void borrarTodosLosDocs();
    setExtras([]);
    setMiembrosExtra([]);
    setVehiculosExtra([]);
    setVehiculosPerfiles({});
    setFichasSalud({});
    setSalarios({});
    setRegistros([]);
    setEscaneos(0);
    // Ni la prueba ni la licencia Pro se reinician al borrar los datos:
    // la prueba no vuelve a empezar y quien pagó no pierde su activación.
    setEntrado(false);
    setNombreUsuario('');
    setNombreInput('');
    setTab('inicio');
    setPantalla(null);
  };

  if (recuperacion) {
    return (
      <>
        <OfflineIndicator />
        <RecuperarClave token={recuperacion} onTerminar={() => setRecuperacion(null)} />
      </>
    );
  }

  if (!listo) return null;

  if (!entrado) {
    return (
      <>
        <OfflineIndicator />
        <Login
          onEntrar={() => {
            setEntrado(true);
          }}
        />
      </>
    );
  }


  if (!nombreUsuario) {
    return (
      <>
        <OfflineIndicator />
        <div className="app">
          <h1>👋 Hola, ¿cómo te llamas?</h1>
          <p className="gris">
            Dinos tu nombre y la app te llamará así en tus gastos, ingresos y fichas,
            en lugar de decir «Yo».
          </p>
          <label className="campo">
            <span>Tu nombre</span>
            <input
              type="text"
              autoFocus
              placeholder="Ej. Álvaro"
              value={nombreInput}
              onChange={(e) => setNombreInput(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') guardarNombreUsuario();
              }}
              aria-label="Tu nombre"
            />
          </label>
          <button
            type="button"
            className="btn"
            disabled={!nombreInput.trim()}
            onClick={guardarNombreUsuario}
          >
            Empezar
          </button>
        </div>
      </>
    );
  }

  if (pantalla && pantalla.tipo === 'nuevo') {
    return (
      <>
        <OfflineIndicator />
        <Nuevo
          extras={extras}
          onNuevaCategoria={nuevaCategoria}
          miembrosExtra={miembrosExtra}
          onNuevoMiembro={nuevoMiembro}
          vehiculosExtra={vehiculosExtra}
          vehiculosPerfiles={vehiculosPerfiles}
          onNuevoVehiculo={nuevoVehiculo}
          onActualizarVehiculoPerfil={actualizarVehiculoPerfil}
          usarEscaneo={() => setEscaneos((e) => e + 1)}
          pruebaExpirada={pruebaExpirada}
          diasRestantes={diasRestantes}
          onGuardar={anadir}
          onCancelar={cerrar}
        />
      </>
    );
  }

  if (pantalla && pantalla.tipo === 'ficha') {
    const g = registros.find((x) => x.id === pantalla.id);
    if (g) {
      return (
        <>
          <OfflineIndicator />
          <Ficha
            g={g}
            miembrosExtra={miembrosExtra}
            onNuevoMiembro={nuevoMiembro}
            vehiculosExtra={vehiculosExtra}
            onNuevoVehiculo={nuevoVehiculo}
            pruebaExpirada={pruebaExpirada}
            onVolver={cerrar}
            onPagar={marcarPagado}
            onReabrir={(id) => marcarPendiente(id, true)}
            onEliminar={eliminar}
            onActualizar={actualizar}
          />
        </>
      );
    }
  }

  return (
    <>
      <div className="no-print">
        <OfflineIndicator />
      </div>
      <div className="app">
        {tab === 'inicio' && (
          <Home
            registros={registros}
            abrir={abrir}
            nuevo={nuevo}
            diasRestantes={diasRestantes}
            pruebaExpirada={pruebaExpirada}
            licenciaActivada={!!licencia}
            irAjustes={() => setTab('ajustes')}
          />
        )}
        {tab === 'calendario' && <Calendario registros={registros} abrir={abrir} />}
        {tab === 'registros' && (
          <Registros
            registros={registros}
            abrir={abrir}
            nuevo={nuevo}
            onReabrir={(id) => marcarPendiente(id, false)}
            extras={extras}
            miembrosExtra={miembrosExtra}
            fichasSalud={fichasSalud}
            vehiculosExtra={vehiculosExtra}
            vehiculosPerfiles={vehiculosPerfiles}
          />
        )}
        {tab === 'salario' && (
          <Salario
            miembrosExtra={miembrosExtra}
            salarios={salarios}
            onCambiar={actualizarSalario}
            onNuevoMiembro={nuevoMiembro}
          />
        )}
        {tab === 'ajustes' && (
          <Ajustes
            escaneos={escaneos}
            diasRestantes={diasRestantes}
            pruebaExpirada={pruebaExpirada}
            licencia={licencia}
            licenciaAviso={licenciaAviso}
            onActivarLicencia={activarLicencia}
            onLiberarLicencia={liberarLicencia}
            registros={registros}
            extras={extras}
            miembrosExtra={miembrosExtra}
            onNuevoMiembro={nuevoMiembro}
            onQuitarMiembro={quitarMiembro}
            fichasSalud={fichasSalud}
            onActualizarFichaSalud={actualizarFichaSalud}
            onAbrirSOS={abrirSOS}
            vehiculosExtra={vehiculosExtra}
            vehiculosPerfiles={vehiculosPerfiles}
            onNuevoVehiculo={nuevoVehiculo}
            onQuitarVehiculo={quitarVehiculo}
            onActualizarVehiculoPerfil={actualizarVehiculoPerfil}
            salarios={salarios}
            onRestaurarCopia={restaurarCopia}
            borrarTodo={borrarTodo}
          />
        )}
        {tab === 'manual' && <Manual />}
      </div>
      <nav className="nav no-print">
        <div className="nav-in">
          {TABS.map(([id, t]) => (
            <button
              type="button"
              key={id}
              className={tab === id ? 'on' : ''}
              onClick={() => setTab(id)}
            >
              {t}
            </button>
          ))}
        </div>
      </nav>

      <SOSModal
        open={sosOpen}
        miembrosExtra={miembrosExtra}
        fichasSalud={fichasSalud}
        initialMiembro={sosMiembro}
        onClose={() => setSosOpen(false)}
      />

      {recienGuardados && recienGuardados.length > 0 && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 no-print"
          role="dialog"
          aria-modal="true"
          aria-label="Registro guardado"
        >
          <div className="w-full max-w-sm rounded-2xl bg-white p-5 shadow-xl">
            <div className="flex items-start justify-between gap-2">
              <div className="flex items-center gap-2 text-[#0066ff]">
                <CheckCircle2 size={22} />
                <h2 style={{ margin: 0, fontSize: 18 }}>Registro guardado</h2>
              </div>
              <button
                type="button"
                aria-label="Cerrar"
                onClick={() => setRecienGuardados(null)}
                className="flex h-8 w-8 items-center justify-center rounded-full bg-[#f1f2f5] text-[#333333]"
              >
                <X size={16} />
              </button>
            </div>

            <div className="mt-3 flex flex-col gap-3">
              {recienGuardados.map((reg) => {
                const yaDescargado = alarmaGuardadaIds.includes(reg.id);
                return (
                  <div
                    key={reg.id}
                    className="rounded-xl border border-[#e1e4ea] p-3"
                  >
                    <div className="font-semibold text-[#333333]">{reg.concepto}</div>
                    <div className="mt-0.5 text-xs text-[#666666]">
                      {fechaTxt(reg.fecha)}
                      {reg.hora ? ` · ${reg.hora}` : ''}
                      {!reg.esCita ? ` · ${eur(reg.importe)}` : ''}
                    </div>
                    <button
                      type="button"
                      className="btn"
                      style={{
                        marginTop: 10,
                        height: 'auto',
                        minHeight: 46,
                        padding: '10px 12px',
                        fontSize: 14,
                        lineHeight: 1.3,
                        textAlign: 'center',
                      }}
                      onClick={() => {
                        descargarAlarmaICS(reg);
                        setAlarmaGuardadaIds((prev) =>
                          prev.includes(reg.id) ? prev : [...prev, reg.id]
                        );
                      }}
                    >
                      <BellRing size={17} style={{ flexShrink: 0 }} />
                      <span>{etiquetaAlarmaMovil(reg)}</span>
                    </button>
                    {yaDescargado && (
                      <p className="mt-2 text-xs font-semibold text-[#0050cc]">
                        Archivo .ics descargado con avisos 1 día antes y 1 hora antes. Ábrelo para
                        guardarlo en el Calendario de tu móvil.
                      </p>
                    )}
                  </div>
                );
              })}
            </div>

            <button
              type="button"
              className="btn sec"
              style={{ marginTop: 12 }}
              onClick={() => setRecienGuardados(null)}
            >
              Continuar
            </button>
          </div>
        </div>
      )}
    </>
  );
}

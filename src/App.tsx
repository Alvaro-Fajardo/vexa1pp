import { useEffect, useState } from 'react';
import { EJEMPLOS, Registro, cargar, estadoPrueba, guardar } from './store';
import { borrarDoc, borrarTodosLosDocs } from './archivos';
import { OfflineIndicator } from './pwa/PWAComponents';
import Login from './screens/Login';
import Home from './screens/Home';
import Calendario from './screens/Calendario';
import Registros from './screens/Registros';
import Ajustes from './screens/Ajustes';
import Ficha from './screens/Ficha';
import Nuevo from './screens/Nuevo';

type TabId = 'inicio' | 'calendario' | 'registros' | 'ajustes';
type PantallaState = { tipo: 'nuevo' } | { tipo: 'ficha'; id: string } | null;

const TABS: [TabId, string][] = [
  ['inicio', 'Inicio'],
  ['calendario', 'Calendario'],
  ['registros', 'Registros'],
  ['ajustes', 'Ajustes'],
];

export default function App() {
  const [listo, setListo] = useState(false);
  const [registros, setRegistros] = useState<Registro[]>([]);
  const [escaneos, setEscaneos] = useState(0);
  const [inicioPrueba, setInicioPrueba] = useState<number>(() => Date.now());
  const [extras, setExtras] = useState<string[]>([]);
  const [miembrosExtra, setMiembrosExtra] = useState<string[]>([]);
  const [vehiculosExtra, setVehiculosExtra] = useState<string[]>([]);
  const [entrado, setEntrado] = useState(false);
  const [tab, setTab] = useState<TabId>('inicio');
  const [pantalla, setPantalla] = useState<PantallaState>(null);

  // Carga inicial desde el almacenamiento local del dispositivo
  useEffect(() => {
    (async () => {
      setRegistros(await cargar<Registro[]>('registros', EJEMPLOS));
      setEscaneos(await cargar<number>('escaneos', 0));
      const inicioGuardado = await cargar<number | null>('inicioPrueba', null);
      setInicioPrueba(inicioGuardado ?? Date.now());
      setEntrado(await cargar<boolean>('entrado', false));
      setExtras(await cargar<string[]>('categorias', []));
      setMiembrosExtra(await cargar<string[]>('miembros', []));
      setVehiculosExtra(await cargar<string[]>('vehiculos', []));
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
    if (listo) void guardar('categorias', extras);
  }, [extras, listo]);
  useEffect(() => {
    if (listo) void guardar('miembros', miembrosExtra);
  }, [miembrosExtra, listo]);
  useEffect(() => {
    if (listo) void guardar('vehiculos', vehiculosExtra);
  }, [vehiculosExtra, listo]);

  const { diasRestantes, expirada: pruebaExpirada } = estadoPrueba(inicioPrueba);

  const abrir = (id: string) => setPantalla({ tipo: 'ficha', id });
  const nuevo = () => setPantalla({ tipo: 'nuevo' });
  const cerrar = () => setPantalla(null);

  const marcarPagado = (id: string) => {
    setRegistros((r) => r.map((x) => (x.id === id ? { ...x, pagado: true } : x)));
    cerrar();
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
  };

  const nuevaCategoria = (n: string) =>
    setExtras((e) => (e.some((x) => x.toLowerCase() === n.toLowerCase()) ? e : [...e, n]));

  const nuevoMiembro = (n: string) =>
    setMiembrosExtra((m) => (m.some((x) => x.toLowerCase() === n.toLowerCase()) ? m : [...m, n]));

  const quitarMiembro = (n: string) =>
    setMiembrosExtra((m) => m.filter((x) => x !== n));

  const nuevoVehiculo = (n: string) =>
    setVehiculosExtra((v) => (v.some((x) => x.toLowerCase() === n.toLowerCase()) ? v : [...v, n]));

  const quitarVehiculo = (n: string) =>
    setVehiculosExtra((v) => v.filter((x) => x !== n));

  const borrarTodo = () => {
    registros.forEach((r) => (r.docs || []).forEach((d) => void borrarDoc(d)));
    void borrarTodosLosDocs();
    setExtras([]);
    setMiembrosExtra([]);
    setVehiculosExtra([]);
    setRegistros([]);
    setEscaneos(0);
    setInicioPrueba(Date.now());
    setEntrado(false);
    setTab('inicio');
    setPantalla(null);
  };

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
          onNuevoVehiculo={nuevoVehiculo}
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
            onEliminar={eliminar}
            onActualizar={actualizar}
          />
        </>
      );
    }
  }

  return (
    <>
      <OfflineIndicator />
      <div className="app">
        {tab === 'inicio' && (
          <Home
            registros={registros}
            abrir={abrir}
            diasRestantes={diasRestantes}
            pruebaExpirada={pruebaExpirada}
          />
        )}
        {tab === 'calendario' && <Calendario registros={registros} abrir={abrir} />}
        {tab === 'registros' && (
          <Registros registros={registros} abrir={abrir} nuevo={nuevo} extras={extras} />
        )}
        {tab === 'ajustes' && (
          <Ajustes
            escaneos={escaneos}
            diasRestantes={diasRestantes}
            pruebaExpirada={pruebaExpirada}
            registros={registros}
            extras={extras}
            miembrosExtra={miembrosExtra}
            onNuevoMiembro={nuevoMiembro}
            onQuitarMiembro={quitarMiembro}
            vehiculosExtra={vehiculosExtra}
            onNuevoVehiculo={nuevoVehiculo}
            onQuitarVehiculo={quitarVehiculo}
            borrarTodo={borrarTodo}
          />
        )}
      </div>
      {tab === 'inicio' && (
        <button type="button" className="fab" aria-label="Nuevo registro" onClick={nuevo}>
          +
        </button>
      )}
      <nav className="nav">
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
    </>
  );
}

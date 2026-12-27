import ComprarVexaPro from '../components/ComprarVexaPro';
import { Resumen, Tile } from '../components';
import { PWAInstallButton } from '../pwa/PWAComponents';
import { Registro, esRegistroCompletado, eur, hoy, suma } from '../store';

export default function Home({
  registros,
  abrir,
  nuevo,
  diasRestantes,
  pruebaExpirada,
  licenciaActivada,
  irAjustes,
}: {
  registros: Registro[];
  abrir: (id: string) => void;
  nuevo: () => void;
  diasRestantes: number;
  pruebaExpirada: boolean;
  licenciaActivada: boolean;
  irAjustes: () => void;
}) {
  const h = hoy();
  const pendientes = registros
    .filter((r) => !esRegistroCompletado(r, h))
    .sort((a, b) => a.fecha.localeCompare(b.fecha));
  const total = suma(pendientes);

  return (
    <>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 10 }}>
        <div>
          <h1 className="grande">Vexa</h1>
          <p className="gris" style={{ margin: '2px 0 18px', fontSize: 14 }}>
            {licenciaActivada
              ? '✅ VEXA Pro activado · Sin límite de días'
              : pruebaExpirada
                ? 'Prueba gratuita de 15 días finalizada · Cámara y nuevas facturas cerradas'
                : `Prueba gratuita: ${
                    diasRestantes === 1 ? 'te queda 1 día pendiente' : `te quedan ${diasRestantes} días pendientes`
                  } de uso gratis`}
          </p>
        </div>
        <div style={{ marginBottom: 14, flex: 'none' }}>
          <PWAInstallButton compact />
        </div>
      </div>
      {pruebaExpirada && !licenciaActivada && (
        <>
          <ComprarVexaPro compacto />
          <button
            type="button"
            className="btn sec"
            style={{ marginBottom: 12, minHeight: 56, fontSize: 17 }}
            onClick={irAjustes}
          >
            🔑 Ya tengo mi clave: activar VEXA Pro
          </button>
        </>
      )}
      <Resumen titulo="Pendiente hasta fin de año" valor={eur(total)} />
      <button
        type="button"
        className="btn"
        style={{ marginTop: 12, minHeight: 56, fontSize: 17 }}
        onClick={nuevo}
      >
        + Nuevo registro
      </button>
      <h2>Próximos vencimientos</h2>
      {pendientes.length === 0 && <p className="gris">No tienes nada pendiente.</p>}
      {pendientes.slice(0, 4).map((r) => (
        <Tile key={r.id} g={r} onClick={abrir} />
      ))}
    </>
  );
}

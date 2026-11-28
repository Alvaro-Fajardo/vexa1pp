import { Resumen, Tile } from '../components';
import { PWAInstallButton } from '../pwa/PWAComponents';
import { usePWAInstall } from '../pwa/usePWAInstall';
import { Registro, eur, hoy, suma } from '../store';

export default function Home({
  registros,
  abrir,
  diasRestantes,
  pruebaExpirada,
}: {
  registros: Registro[];
  abrir: (id: string) => void;
  diasRestantes: number;
  pruebaExpirada: boolean;
}) {
  const { isInstallable, isInstalled } = usePWAInstall();
  const h = hoy();
  const pendientes = registros
    .filter((r) => !r.pagado && (r.fechaFin || r.fecha) >= h)
    .sort((a, b) => a.fecha.localeCompare(b.fecha));
  const total = suma(pendientes);

  return (
    <>
      <h1 className="grande">Vexa</h1>
      <p className="gris" style={{ margin: '2px 0 18px', fontSize: 14 }}>
        {pruebaExpirada
          ? 'Prueba de 15 días finalizada · Cámara y nuevas facturas cerradas'
          : `Prueba gratuita: ${diasRestantes} ${diasRestantes === 1 ? 'día restante' : 'días restantes'} sin límite`}
      </p>
      <Resumen titulo="Pendiente hasta fin de año" valor={eur(total)} />
      {!isInstalled && isInstallable && (
        <div style={{ marginTop: 12 }}>
          <PWAInstallButton />
        </div>
      )}
      <h2>Próximos vencimientos</h2>
      {pendientes.length === 0 && <p className="gris">No tienes nada pendiente.</p>}
      {pendientes.slice(0, 4).map((r) => (
        <Tile key={r.id} g={r} onClick={abrir} />
      ))}
    </>
  );
}

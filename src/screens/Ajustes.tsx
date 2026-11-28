import { useState } from 'react';
import { DialogModal } from '../components/DialogModal';
import { PWAInstallButton } from '../pwa/PWAComponents';
import { DIAS_PRUEBA, MIEMBROS, Registro } from '../store';

interface FilaOpts {
  onClick?: () => void;
  color?: string;
  colorDer?: string;
}

export default function Ajustes({
  escaneos,
  diasRestantes,
  pruebaExpirada,
  registros,
  extras,
  miembrosExtra,
  onNuevoMiembro,
  onQuitarMiembro,
  vehiculosExtra,
  onNuevoVehiculo,
  onQuitarVehiculo,
  borrarTodo,
}: {
  escaneos: number;
  diasRestantes: number;
  pruebaExpirada: boolean;
  registros: Registro[];
  extras: string[];
  miembrosExtra: string[];
  onNuevoMiembro: (nombre: string) => void;
  onQuitarMiembro: (nombre: string) => void;
  vehiculosExtra: string[];
  onNuevoVehiculo: (nombre: string) => void;
  onQuitarVehiculo: (nombre: string) => void;
  borrarTodo: () => void;
}) {
  const [aviso, setAviso] = useState<{ title: string; message: string } | null>(null);
  const [confirmReset, setConfirmReset] = useState(false);
  const [nuevoNombre, setNuevoNombre] = useState('');
  const [nuevoVehiculoNombre, setNuevoVehiculoNombre] = useState('');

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

  const exportarDatos = () => {
    const payload = {
      app: 'Vexa',
      exportadoEn: new Date().toISOString(),
      escaneos,
      categoriasExtra: extras,
      personas: miembrosExtra,
      vehiculos: vehiculosExtra,
      registros,
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `vexa-copia-${new Date().toISOString().slice(0, 10)}.json`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 4000);
    setAviso({
      title: 'Datos exportados',
      message:
        'Se ha descargado un archivo JSON con tus registros, personas, vehículos y categorías.',
    });
  };

  const anadirPersona = () => {
    const n = nuevoNombre.trim();
    if (!n) return;
    const existeEnBase = MIEMBROS.some((x) => x.toLowerCase() === n.toLowerCase());
    if (!existeEnBase) onNuevoMiembro(n);
    setNuevoNombre('');
  };

  const anadirVehiculo = () => {
    const n = nuevoVehiculoNombre.trim();
    if (!n) return;
    onNuevoVehiculo(n);
    setNuevoVehiculoNombre('');
  };

  const diasUsados = DIAS_PRUEBA - diasRestantes;
  const pct = Math.min(100, Math.round((diasUsados / DIAS_PRUEBA) * 100));

  return (
    <>
      <h1 style={{ marginBottom: 0 }}>Ajustes</h1>
      <div className="susc">
        <div className="tx">
          {pruebaExpirada
            ? `Prueba de ${DIAS_PRUEBA} días finalizada (cámara y nuevas facturas cerradas)`
            : `Prueba gratuita: ${diasRestantes} ${diasRestantes === 1 ? 'día restante' : 'días restantes'} de ${DIAS_PRUEBA} (uso ilimitado · ${escaneos} escaneos)`}
          <div className="prog">
            <i
              style={{
                width: `${pct}%`,
                background: pruebaExpirada ? 'var(--rojo)' : 'var(--azul)',
              }}
            />
          </div>
        </div>
        <button type="button" className="btn sec peq" onClick={pronto('Vexa Pro')}>
          Mejorar a Vexa Pro
        </button>
      </div>

      <h2>Aplicación</h2>
      <div style={{ marginBottom: 8 }}>
        <PWAInstallButton />
      </div>

      <h2>Personas y familia</h2>
      <p className="gris pequeno" style={{ margin: '0 0 10px' }}>
        Añade los nombres que quieras (ej. Nieto Pascual, Abuelo Jorge, Amigo Fulano) para
        asignarles gastos o citas.
      </p>
      <div style={{ display: 'flex', gap: 8, marginBottom: 10 }}>
        <input
          placeholder="Ej. Nieto Pascual, Abuelo Jorge"
          value={nuevoNombre}
          onChange={(e) => setNuevoNombre(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'Enter') anadirPersona();
          }}
          aria-label="Añadir persona"
        />
        <button type="button" className="btn sec peq" onClick={anadirPersona}>
          Añadir
        </button>
      </div>
      {miembrosExtra.length === 0 ? (
        <p className="gris pequeno" style={{ margin: '0 0 12px' }}>
          Predeterminados: {MIEMBROS.join(', ')}.
        </p>
      ) : (
        miembrosExtra.map((m) => (
          <div className="adj" key={m}>
            <span>{m}</span>
            <button type="button" onClick={() => onQuitarMiembro(m)}>
              Quitar
            </button>
          </div>
        ))
      )}

      <h2>Coches y motos</h2>
      <p className="gris pequeno" style={{ margin: '0 0 10px' }}>
        Registra cada coche o moto que tengas (ej. Coche Seat Ibiza, Moto Vespa, Coche familiar).
      </p>
      <div style={{ display: 'flex', gap: 8, marginBottom: 10 }}>
        <input
          placeholder="Ej. Coche Seat Ibiza, Moto Vespa"
          value={nuevoVehiculoNombre}
          onChange={(e) => setNuevoVehiculoNombre(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'Enter') anadirVehiculo();
          }}
          aria-label="Añadir coche o moto"
        />
        <button type="button" className="btn sec peq" onClick={anadirVehiculo}>
          Añadir
        </button>
      </div>
      {vehiculosExtra.length === 0 ? (
        <p className="gris pequeno" style={{ margin: '0 0 12px' }}>
          Aún no has añadido coches ni motos propios.
        </p>
      ) : (
        vehiculosExtra.map((v) => (
          <div className="adj" key={v}>
            <span>{v}</span>
            <button type="button" onClick={() => onQuitarVehiculo(v)}>
              Quitar
            </button>
          </div>
        ))
      )}

      <h2>Seguridad</h2>
      {fila('Passkey', 'Activada', { colorDer: 'var(--azul-o)' })}
      {fila('Verificación en 2 pasos', 'Activada', { colorDer: 'var(--azul-o)' })}
      {fila('Bloqueo con huella', 'Activado', { colorDer: 'var(--azul-o)' })}
      {fila('Dispositivos y sesiones')}

      <h2>Mis datos</h2>
      {fila('Exportar mis datos', 'Descargar ›', { onClick: exportarDatos })}
      {fila('Política de privacidad', '›', {
        onClick: () =>
          setAviso({
            title: 'Política de privacidad',
            message:
              'Tus registros y documentos escaneados se guardan únicamente de forma local en tu dispositivo (localStorage e IndexedDB). No enviamos tus facturas ni tus datos personales a servidores externos.',
          }),
      })}
      {fila('Eliminar mi cuenta y mis datos', '›', {
        onClick: () => setConfirmReset(true),
        color: 'var(--rojo)',
        colorDer: 'var(--rojo)',
      })}

      <DialogModal
        open={!!aviso}
        title={aviso?.title || ''}
        message={aviso?.message || ''}
        onConfirm={() => setAviso(null)}
      />

      <DialogModal
        open={confirmReset}
        title="Eliminar datos"
        message="Se borrarán todos tus registros y documentos guardados en este dispositivo. ¿Continuar?"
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

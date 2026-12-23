import { useState } from 'react';
import { guardarClaveNueva, limpiarHashRecuperacion } from '../sincronizacion';

// Pantalla que se muestra al abrir VEXA desde el enlace del correo
// «crear clave nueva». Botones grandes y texto claro, como el resto.
export default function RecuperarClave({
  token,
  onTerminar,
}: {
  token: string | 'caducado';
  onTerminar: () => void;
}) {
  const [clave, setClave] = useState('');
  const [clave2, setClave2] = useState('');
  const [ocupado, setOcupado] = useState(false);
  const [error, setError] = useState('');
  const [hecho, setHecho] = useState(false);
  const [verClave, setVerClave] = useState(false);
  const [verClave2, setVerClave2] = useState(false);

  const terminar = () => {
    limpiarHashRecuperacion();
    onTerminar();
  };

  const guardar = async () => {
    setError('');
    if (clave.length < 6) {
      setError('La clave nueva debe tener al menos 6 caracteres.');
      return;
    }
    if (clave !== clave2) {
      setError('Las dos claves no coinciden. Escríbelas otra vez, iguales.');
      return;
    }
    setOcupado(true);
    try {
      await guardarClaveNueva(token as string, clave);
      setHecho(true);
    } catch (e) {
      setError(
        e instanceof Error
          ? `No se pudo guardar la clave: ${e.message}. Pide otro correo desde Ajustes → Sincronización → «¿Olvidaste tu clave?» y usa el enlace más nuevo.`
          : 'No se pudo guardar la clave. Revisa tu conexión e inténtalo otra vez.'
      );
    } finally {
      setOcupado(false);
    }
  };

  return (
    <div className="app" style={{ maxWidth: 480, margin: '0 auto', padding: '24px 16px' }}>
      <h1 style={{ fontSize: 26, margin: '12px 0' }}>🔑 Crear clave nueva</h1>

      {token === 'caducado' ? (
        <>
          <p style={{ fontSize: 17, lineHeight: 1.5 }}>
            ⚠️ Este enlace ya no vale: ha caducado o ya se usó.
          </p>
          <p style={{ fontSize: 17, lineHeight: 1.5 }}>
            Entra en VEXA, ve a <strong>Ajustes → Sincronización en la nube</strong> y toca el
            botón grande <strong>«¿Olvidaste tu clave?»</strong> para que te llegue un correo
            nuevo. Usa siempre el enlace del correo más reciente.
          </p>
          <button type="button" className="btn" style={{ height: 56, fontSize: 18 }} onClick={terminar}>
            Ir a VEXA
          </button>
        </>
      ) : hecho ? (
        <>
          <p style={{ fontSize: 18, lineHeight: 1.5 }}>
            ✅ <strong>Clave nueva guardada.</strong>
          </p>
          <p style={{ fontSize: 17, lineHeight: 1.5 }}>
            Ya puedes entrar con tu correo y esta clave en{' '}
            <strong>Ajustes → Sincronización en la nube → Iniciar sesión</strong>.
          </p>
          <button type="button" className="btn" style={{ height: 56, fontSize: 18 }} onClick={terminar}>
            Ir a VEXA
          </button>
        </>
      ) : (
        <>
          <p style={{ fontSize: 17, lineHeight: 1.5 }}>
            Escribe tu clave nueva dos veces. Toca «👁️ Ver» junto a cada casilla para comprobar lo que escribes, y luego el botón grande de abajo.
          </p>
          <label className="campo">
            <span style={{ fontSize: 16 }}>Clave nueva</span>
            <div style={{ display: 'flex', gap: 8 }}>
              <input
                type={verClave ? 'text' : 'password'}
                value={clave}
                onChange={(e) => setClave(e.target.value)}
                autoComplete="new-password"
                autoCapitalize="none"
                style={{ height: 54, fontSize: 18, flex: '1 1 auto', width: 'auto', minWidth: 0 }}
              />
              <button
                type="button"
                className="btn sec"
                aria-label={verClave ? 'Ocultar clave nueva' : 'Ver clave nueva'}
                aria-pressed={verClave}
                style={{ height: 54, width: 90, flex: '0 0 90px', marginTop: 0, fontSize: 16, padding: '0 6px' }}
                onClick={() => setVerClave((v) => !v)}
              >
                {verClave ? '🙈 Ocultar' : '👁️ Ver'}
              </button>
            </div>
          </label>
          <label className="campo">
            <span style={{ fontSize: 16 }}>Repite la clave nueva</span>
            <div style={{ display: 'flex', gap: 8 }}>
              <input
                type={verClave2 ? 'text' : 'password'}
                value={clave2}
                onChange={(e) => setClave2(e.target.value)}
                autoComplete="new-password"
                autoCapitalize="none"
                style={{ height: 54, fontSize: 18, flex: '1 1 auto', width: 'auto', minWidth: 0 }}
              />
              <button
                type="button"
                className="btn sec"
                aria-label={verClave2 ? 'Ocultar clave repetida' : 'Ver clave repetida'}
                aria-pressed={verClave2}
                style={{ height: 54, width: 90, flex: '0 0 90px', marginTop: 0, fontSize: 16, padding: '0 6px' }}
                onClick={() => setVerClave2((v) => !v)}
              >
                {verClave2 ? '🙈 Ocultar' : '👁️ Ver'}
              </button>
            </div>
          </label>
          {error && (
            <p
              role="alert"
              style={{
                fontSize: 16,
                lineHeight: 1.5,
                color: 'var(--rojo)',
                border: '2px solid var(--rojo)',
                borderRadius: 12,
                padding: '12px 14px',
              }}
            >
              {error}
            </p>
          )}
          <button
            type="button"
            className="btn"
            style={{ height: 60, fontSize: 19 }}
            disabled={ocupado}
            onClick={() => void guardar()}
          >
            {ocupado ? 'Guardando…' : '💾 Guardar clave nueva'}
          </button>
          <button
            type="button"
            className="btn sec"
            style={{ height: 54, fontSize: 17 }}
            disabled={ocupado}
            onClick={terminar}
          >
            Cancelar
          </button>
        </>
      )}
    </div>
  );
}

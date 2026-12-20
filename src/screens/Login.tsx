import { useState } from 'react';
import { Campo } from '../components';
import { PWAInstallButton } from '../pwa/PWAComponents';

// Pantalla de acceso (versión de demostración: aún sin autenticación real).
export default function Login({ onEntrar }: { onEntrar: () => void }) {
  const [adulto, setAdulto] = useState(false);
  const [aviso, setAviso] = useState('');

  const entrar = () => {
    if (!adulto) {
      setAviso('Confirma que eres mayor de 18 años para continuar.');
      return;
    }
    onEntrar();
  };

  return (
    <div className="app">
      <div style={{ height: 36 }} />
      <h1 className="grande" style={{ fontSize: 32 }}>
        VEXA Free
      </h1>
      <p style={{ fontSize: 20, fontWeight: 600, margin: '10px 0 24px' }}>
        Versión gratuita completa · Sin límite de días
      </p>
      <Campo label="Correo electrónico">
        <input type="email" autoComplete="email" />
      </Campo>
      <button type="button" className="btn" onClick={entrar}>
        Entrar con passkey
      </button>
      <div style={{ height: 16 }} />
      <Campo label="Código de verificación (2 pasos)">
        <input inputMode="numeric" maxLength={6} placeholder="000000" />
      </Campo>
      <label className="check">
        <input
          type="checkbox"
          checked={adulto}
          onChange={(e) => setAdulto(e.target.checked)}
        />
        <span>Confirmo que soy mayor de 18 años y acepto los términos de uso.</span>
      </label>
      {aviso && <div className="error">{aviso}</div>}
      <p className="gris pequeno centro">
        Tus datos se guardan solo en este dispositivo. Nunca guardamos números de tarjeta.
      </p>
      <p className="gris pequeno centro">
        Puedes instalarla en tu móvil y usarla sin conexión.
      </p>
      <div style={{ marginTop: 16 }}>
        <PWAInstallButton />
      </div>
    </div>
  );
}

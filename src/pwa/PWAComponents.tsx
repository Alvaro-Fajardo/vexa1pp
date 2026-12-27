import React, { useState } from 'react';
import { Download, Smartphone, WifiOff } from 'lucide-react';
import { usePWAInstall } from './usePWAInstall';
import { useOnlineStatus } from './useOnlineStatus';

export const PWAInstallButton: React.FC<{ compact?: boolean }> = ({ compact = false }) => {
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();
  const [showGuide, setShowGuide] = useState(false);

  if (isInstalled) {
    return null;
  }

  if (isInstallable) {
    return (
      <button
        type="button"
        onClick={install}
        className={compact ? 'btn sec peq' : 'btn'}
        style={compact ? undefined : { marginTop: 0 }}
      >
        <Download size={18} />
        {compact ? 'Instalar app' : 'Instalar Vexa en el móvil'}
      </button>
    );
  }

  if (isIOS) {
    return (
      <>
        <button
          type="button"
          onClick={() => setShowGuide(true)}
          className={compact ? 'btn sec peq' : 'btn sec'}
          style={compact ? undefined : { marginTop: 0 }}
        >
          <Smartphone size={18} />
          {compact ? 'Instalar app' : 'Instalar en iPhone / iPad'}
        </button>

        {showGuide && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
            <div className="w-full max-w-sm rounded-2xl bg-white p-6 shadow-xl">
              <h3 className="text-lg font-bold text-[#0066ff]">Instalar Vexa en iOS</h3>
              <p className="mt-2 text-sm text-[#333333] leading-relaxed">
                1. Pulsa el botón <strong>Compartir</strong> en la barra de Safari.
                <br />
                2. Desliza hacia abajo y toca <strong>Añadir a pantalla de inicio</strong>.
              </p>
              <button type="button" onClick={() => setShowGuide(false)} className="btn">
                Entendido
              </button>
            </div>
          </div>
        )}
      </>
    );
  }

  return (
    <>
      <button
        type="button"
        onClick={() => setShowGuide(true)}
        className={compact ? 'btn sec peq' : 'btn sec'}
        style={compact ? undefined : { marginTop: 0 }}
      >
        <Smartphone size={18} />
        {compact ? 'Instalar app' : 'Cómo instalar la app'}
      </button>

      {showGuide && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="w-full max-w-sm rounded-2xl bg-white p-6 shadow-xl">
            <h3 className="text-lg font-bold text-[#0066ff]">Instalar Vexa en el móvil</h3>
            <p className="mt-2 text-sm text-[#333333] leading-relaxed">
              En Chrome para Android, abre el menú <strong>⋮</strong> (arriba a la derecha) y pulsa{' '}
              <strong>Instalar aplicación</strong> o <strong>Añadir a pantalla de inicio</strong>.
            </p>
            <button type="button" onClick={() => setShowGuide(false)} className="btn">
              Cerrar
            </button>
          </div>
        </div>
      )}
    </>
  );
};

export const OfflineIndicator: React.FC = () => {
  const isOnline = useOnlineStatus();

  if (isOnline) return null;

  return (
    <div
      className="fixed top-3 left-1/2 -translate-x-1/2 z-50 flex items-center gap-2 rounded-full bg-amber-600 px-3.5 py-1.5 text-xs font-semibold text-white shadow-lg"
      role="status"
    >
      <WifiOff size={14} />
      <span>Sin conexión · Datos locales activos</span>
    </div>
  );
};

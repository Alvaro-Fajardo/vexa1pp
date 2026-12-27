import React, { useEffect, useState } from 'react';
import { AlertTriangle, Copy, MapPin, MessageCircle, Phone, X } from 'lucide-react';
import { urlDoc } from '../archivos';
import { DocMeta, FichaSalud, MIEMBROS } from '../store';
import { DocViewerModal } from './DocViewerModal';

function MedThumb({ doc, onOpen }: { doc: DocMeta; onOpen: (d: DocMeta) => void }) {
  const [url, setUrl] = useState<string | null>(null);
  const esImg = doc.tipo.startsWith('image/');

  useEffect(() => {
    let active = true;
    let objUrl: string | null = null;
    if (esImg) {
      urlDoc(doc)
        .then((u) => {
          if (!active) {
            URL.revokeObjectURL(u);
            return;
          }
          objUrl = u;
          setUrl(u);
        })
        .catch(() => {});
    }
    return () => {
      active = false;
      if (objUrl) URL.revokeObjectURL(objUrl);
    };
  }, [doc, esImg]);

  return (
    <button
      type="button"
      onClick={() => onOpen(doc)}
      className="flex flex-col items-start gap-1 rounded-lg border border-[#e1e4ea] bg-white p-2 text-left"
    >
      <span className="text-xs font-semibold text-[#0066ff]">
        {esImg ? '📷' : '📄'} {doc.nombre}
      </span>
      {esImg && url && (
        <img
          src={url}
          alt={doc.nombre}
          className="max-h-24 w-auto rounded border border-[#e1e4ea] object-cover"
        />
      )}
    </button>
  );
}

export const SOSModal: React.FC<{
  open: boolean;
  miembrosExtra: string[];
  fichasSalud: Record<string, FichaSalud>;
  initialMiembro?: string | null;
  onClose: () => void;
}> = ({ open, miembrosExtra, fichasSalud, initialMiembro, onClose }) => {
  const candidatos = Array.from(
    new Set([
      ...MIEMBROS.filter((m) => m !== 'Toda la familia'),
      ...miembrosExtra,
      ...Object.keys(fichasSalud),
    ])
  );

  const [seleccionado, setSeleccionado] = useState<string>(
    initialMiembro || candidatos[0] || miembrosExtra[0] || 'Persona'
  );
  const [coords, setCoords] = useState<{ lat: number; lng: number } | null>(null);
  const [locStatus, setLocStatus] = useState<string>('');
  const [copiado, setCopiado] = useState(false);
  const [docActivo, setDocActivo] = useState<DocMeta | null>(null);

  useEffect(() => {
    if (open) {
      setSeleccionado((prev) =>
        initialMiembro && candidatos.includes(initialMiembro)
          ? initialMiembro
          : candidatos.includes(prev)
          ? prev
          : candidatos[0] || miembrosExtra[0] || 'Persona'
      );
      setCopiado(false);
      setLocStatus('');
    }
  }, [open, initialMiembro]);

  if (!open) return null;

  const ficha: FichaSalud = fichasSalud[seleccionado] || {
    nombreId: seleccionado,
    tipo: seleccionado.toLowerCase() === 'mascota' ? 'mascota' : 'persona',
  };
  const esMascota = ficha.tipo === 'mascota';

  const pedirUbicacion = () => {
    if (!navigator.geolocation) {
      setLocStatus('Tu navegador no admite geolocalización.');
      return;
    }
    setLocStatus('Obteniendo ubicación…');
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setCoords({ lat: pos.coords.latitude, lng: pos.coords.longitude });
        setLocStatus('Ubicación incluida en el aviso.');
      },
      () => {
        setLocStatus('No se pudo obtener la ubicación (permiso denegado o sin señal).');
      },
      { enableHighAccuracy: true, timeout: 8000 }
    );
  };

  const construirTextoSOS = () => {
    const lineas = [`🚨 ALERTA SOS VEXA · ${seleccionado}`];
    if (esMascota) {
      if (ficha.microchip) lineas.push(`Microchip: ${ficha.microchip}`);
      if (ficha.alergias) lineas.push(`Alergias: ${ficha.alergias}`);
      if (ficha.afecciones) lineas.push(`Patologías: ${ficha.afecciones}`);
      if (ficha.medicacion) lineas.push(`Medicación: ${ficha.medicacion}`);
    } else {
      if (ficha.nombreCompleto) lineas.push(`Nombre: ${ficha.nombreCompleto}`);
      if (ficha.dni) lineas.push(`DNI/NIE: ${ficha.dni}`);
      if (ficha.nhc) lineas.push(`NHC / Tarjeta Sanitaria: ${ficha.nhc}`);
      if (ficha.grupoSanguineo) lineas.push(`Grupo sanguíneo: ${ficha.grupoSanguineo}`);
      if (ficha.alergias) lineas.push(`Alergias: ${ficha.alergias}`);
      if (ficha.afecciones) lineas.push(`Afecciones: ${ficha.afecciones}`);
      if (ficha.medicacion) lineas.push(`Medicación habitual: ${ficha.medicacion}`);
      if (ficha.direccion) lineas.push(`Domicilio: ${ficha.direccion}`);
      if (ficha.telefono) lineas.push(`Tel. propio: ${ficha.telefono}`);
    }
    if (ficha.telefonoEmergencia) {
      lineas.push(`Contacto emergencia: ${ficha.telefonoEmergencia}`);
    }
    if (coords) {
      lineas.push(`Ubicación actual: https://maps.google.com/?q=${coords.lat},${coords.lng}`);
    }
    return lineas.join('\n');
  };

  const telEmergenciaLimpio = (ficha.telefonoEmergencia || '').replace(/[^\d+]/g, '');
  const waNumber = telEmergenciaLimpio.replace(/^\+/, '');
  const waHref = waNumber
    ? `https://wa.me/${waNumber}?text=${encodeURIComponent(construirTextoSOS())}`
    : `https://wa.me/?text=${encodeURIComponent(construirTextoSOS())}`;

  const copiarFicha = async () => {
    try {
      await navigator.clipboard.writeText(construirTextoSOS());
      setCopiado(true);
      setTimeout(() => setCopiado(false), 2500);
    } catch {
      /* ignorar si clipboard no disponible */
    }
  };

  const dato = (label: string, val?: string) =>
    val ? (
      <div className="fila" style={{ padding: '8px 0' }}>
        <span className="gris">{label}</span>
        <b style={{ textAlign: 'right' }}>{val}</b>
      </div>
    ) : null;

  const tieneAlgunDato = Boolean(
    ficha.nombreCompleto ||
      ficha.dni ||
      ficha.nhc ||
      ficha.grupoSanguineo ||
      ficha.direccion ||
      ficha.telefono ||
      ficha.telefonoEmergencia ||
      ficha.microchip ||
      ficha.afecciones ||
      ficha.alergias ||
      ficha.medicacion ||
      (ficha.docs && ficha.docs.length > 0)
  );

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 p-3"
      role="dialog"
      aria-modal="true"
      aria-label="Alerta SOS y ficha de emergencia"
    >
      <div className="flex max-h-[92vh] w-full max-w-md flex-col overflow-hidden rounded-2xl bg-white shadow-2xl">
        <div className="flex items-center justify-between border-b border-[#e1e4ea] bg-[#fdecea] px-4 py-3">
          <div className="flex items-center gap-2 text-[#b00020]">
            <AlertTriangle size={20} />
            <strong className="text-base">Alerta SOS · Emergencia</strong>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Cerrar SOS"
            className="flex h-8 w-8 items-center justify-center rounded-full bg-white text-[#333333]"
          >
            <X size={18} />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-4">
          <label className="campo" style={{ marginBottom: 12 }}>
            <span>Persona o mascota</span>
            <select value={seleccionado} onChange={(e) => setSeleccionado(e.target.value)}>
              {candidatos.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </label>

          {!tieneAlgunDato ? (
            <div className="aviso" style={{ marginBottom: 12 }}>
              Aún no hay datos médicos guardados para <b>{seleccionado}</b>. Puedes rellenarlos en{' '}
              <b>Ajustes → Personas y familia → Ficha de salud y emergencia</b>.
            </div>
          ) : (
            <div className="mb-3 rounded-xl border border-[#e1e4ea] px-3 py-1">
              {esMascota ? (
                <>
                  {dato('Tipo', 'Mascota')}
                  {dato('Microchip', ficha.microchip)}
                  {dato('Alergias', ficha.alergias)}
                  {dato('Patologías', ficha.afecciones)}
                  {dato('Medicación habitual', ficha.medicacion)}
                  {dato('Tel. veterinario / contacto', ficha.telefonoEmergencia)}
                </>
              ) : (
                <>
                  {dato('Nombre completo', ficha.nombreCompleto)}
                  {dato('DNI / NIE', ficha.dni)}
                  {dato('NHC / Tarjeta Sanitaria', ficha.nhc)}
                  {dato('Grupo sanguíneo', ficha.grupoSanguineo)}
                  {dato('Alergias / Intolerancias', ficha.alergias)}
                  {dato('Afecciones crónicas', ficha.afecciones)}
                  {dato('Medicación habitual', ficha.medicacion)}
                  {dato('Domicilio', ficha.direccion)}
                  {dato('Teléfono propio', ficha.telefono)}
                  {dato('Contacto emergencia / médico', ficha.telefonoEmergencia)}
                </>
              )}
            </div>
          )}

          {ficha.docs && ficha.docs.length > 0 && (
            <div className="mb-3">
              <div className="mb-1.5 text-xs font-semibold text-[#666666]">
                Fotos de medicación o receta
              </div>
              <div className="flex flex-wrap gap-2">
                {ficha.docs.map((d) => (
                  <MedThumb key={d.id} doc={d} onOpen={setDocActivo} />
                ))}
              </div>
            </div>
          )}

          <button
            type="button"
            onClick={pedirUbicacion}
            className="btn sec peq"
            style={{ width: '100%', marginBottom: 8 }}
          >
            <MapPin size={16} />
            {coords ? 'Actualizar ubicación GPS' : 'Incluir mi ubicación GPS en el aviso'}
          </button>
          {locStatus && <p className="gris pequeno" style={{ margin: '0 0 8px' }}>{locStatus}</p>}

          <div className="flex flex-col gap-2">
            {telEmergenciaLimpio && (
              <a
                href={`tel:${telEmergenciaLimpio}`}
                className="btn"
                style={{
                  marginTop: 0,
                  background: 'var(--rojo)',
                  textDecoration: 'none',
                }}
              >
                <Phone size={18} />
                Llamar a contacto ({ficha.telefonoEmergencia})
              </a>
            )}

            <a
              href={waHref}
              target="_blank"
              rel="noopener noreferrer"
              className="btn sec"
              style={{ marginTop: 0, textDecoration: 'none' }}
            >
              <MessageCircle size={18} />
              Enviar alerta SOS por WhatsApp
            </a>

            <button
              type="button"
              onClick={copiarFicha}
              className="btn sec"
              style={{ marginTop: 0 }}
            >
              <Copy size={18} />
              {copiado ? 'Ficha SOS copiada' : 'Copiar datos de emergencia'}
            </button>
          </div>
        </div>
      </div>

      <DocViewerModal doc={docActivo} onClose={() => setDocActivo(null)} />
    </div>
  );
};

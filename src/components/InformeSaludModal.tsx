import React, { useEffect, useState } from 'react';
import { Printer, X } from 'lucide-react';
import { urlDoc } from '../archivos';
import { DocMeta, FichaSalud, Registro, fechaTxt, hoy, rangoTxt } from '../store';

function MedPrintImage({ doc }: { doc: DocMeta }) {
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

  if (!esImg || !url) {
    return (
      <div className="text-xs text-[#666666]">
        📄 {doc.nombre}
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-1">
      <span className="text-xs text-[#666666]">{doc.nombre}</span>
      <img
        src={url}
        alt={doc.nombre}
        className="max-h-32 w-auto rounded border border-[#e1e4ea] object-contain"
      />
    </div>
  );
}

export const InformeSaludModal: React.FC<{
  open: boolean;
  miembro: string;
  ficha?: FichaSalud;
  registros: Registro[];
  onClose: () => void;
}> = ({ open, miembro, ficha, registros, onClose }) => {
  if (!open) return null;

  const historial = registros
    .filter(
      (r) =>
        r.miembro === miembro &&
        (Boolean(r.tipoSalud) ||
          Boolean(r.observacionesSalud) ||
          r.categoria === 'Salud' ||
          r.categoria === 'Mascotas')
    )
    .sort((a, b) => a.fecha.localeCompare(b.fecha));

  const esMascota =
    ficha?.tipo === 'mascota' ||
    (!ficha && miembro.toLowerCase() === 'mascota');

  const dato = (label: string, val?: string) => (
    <div className="flex justify-between gap-4 border-b border-[#e1e4ea] py-1.5 text-sm">
      <span className="text-[#666666]">{label}</span>
      <span className="font-semibold text-right text-[#333333]">{val || '—'}</span>
    </div>
  );

  return (
    <div
      className="print-modal-overlay fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-3"
      role="dialog"
      aria-modal="true"
      aria-label={`Informe de salud de ${miembro}`}
    >
      <div className="print-sheet flex max-h-[92vh] w-full max-w-2xl flex-col overflow-hidden rounded-2xl bg-white shadow-2xl">
        <div className="no-print flex items-center justify-between border-b border-[#e1e4ea] px-4 py-3">
          <strong className="text-base text-[#0066ff]">
            Informe de salud · {miembro}
          </strong>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => window.print()}
              className="btn peq"
            >
              <Printer size={16} />
              Imprimir / Guardar PDF
            </button>
            <button
              type="button"
              onClick={onClose}
              aria-label="Cerrar informe"
              className="flex h-9 w-9 items-center justify-center rounded-full bg-[#f1f2f5] text-[#333333]"
            >
              <X size={18} />
            </button>
          </div>
        </div>

        <div className="flex-1 overflow-y-auto p-5">
          <div className="mb-4 flex items-baseline justify-between border-b-2 border-[#0066ff] pb-3">
            <div>
              <h1 style={{ margin: 0, fontSize: 22 }}>Vexa · Informe de Salud</h1>
              <p className="gris" style={{ margin: '4px 0 0', fontSize: 14 }}>
                {esMascota ? 'Mascota' : 'Persona'}: <b style={{ color: 'var(--texto)' }}>{miembro}</b>
              </p>
            </div>
            <span className="gris pequeno">Emitido: {fechaTxt(hoy())}</span>
          </div>

          <h2 style={{ marginTop: 10 }}>Ficha médica y de emergencia</h2>
          <div className="mb-4 rounded-xl border border-[#e1e4ea] px-3 py-1">
            {esMascota ? (
              <>
                {dato('Número de microchip', ficha?.microchip)}
                {dato('Alergias', ficha?.alergias)}
                {dato('Patologías', ficha?.afecciones)}
                {dato('Medicación habitual', ficha?.medicacion)}
                {dato('Tel. veterinario / contacto', ficha?.telefonoEmergencia)}
              </>
            ) : (
              <>
                {dato('Nombre completo', ficha?.nombreCompleto)}
                {dato('DNI / NIE', ficha?.dni)}
                {dato('NHC / Tarjeta Sanitaria', ficha?.nhc)}
                {dato('Grupo sanguíneo', ficha?.grupoSanguineo)}
                {dato('Dirección del domicilio', ficha?.direccion)}
                {dato('Teléfono propio', ficha?.telefono)}
                {dato('Contacto emergencia / médico', ficha?.telefonoEmergencia)}
                {dato('Afecciones / Enf. crónicas', ficha?.afecciones)}
                {dato('Alergias / Intolerancias', ficha?.alergias)}
                {dato('Medicación habitual', ficha?.medicacion)}
              </>
            )}
          </div>

          {ficha?.docs && ficha.docs.length > 0 && (
            <div className="mb-5">
              <div className="mb-2 text-sm font-semibold text-[#333333]">
                Documentación de medicación habitual
              </div>
              <div className="flex flex-wrap gap-3">
                {ficha.docs.map((d) => (
                  <MedPrintImage key={d.id} doc={d} />
                ))}
              </div>
            </div>
          )}

          <h2>Historial de salud ({historial.length})</h2>
          {historial.length === 0 ? (
            <p className="gris text-sm">No hay eventos o registros de salud anotados.</p>
          ) : (
            <div className="flex flex-col gap-2.5">
              {historial.map((r) => (
                <div
                  key={r.id}
                  className="rounded-xl border border-[#e1e4ea] p-3"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <div className="font-semibold text-[#333333]">{r.concepto}</div>
                      <div className="text-xs text-[#666666]">
                        {rangoTxt(r)}
                        {r.hora ? ` · ${r.hora}` : ''} · {r.categoria}
                      </div>
                    </div>
                    {r.tipoSalud && (
                      <span className="chip azulc" style={{ marginTop: 0 }}>
                        {r.tipoSalud}
                      </span>
                    )}
                  </div>
                  {r.observacionesSalud && (
                    <p className="mt-2 text-sm text-[#333333]">
                      <b>Observaciones:</b> {r.observacionesSalud}
                    </p>
                  )}
                  {r.nota && (
                    <p className="mt-1 text-xs text-[#666666]">
                      <b>Lugar / nota:</b> {r.nota}
                    </p>
                  )}
                  {r.docs && r.docs.length > 0 && (
                    <p className="mt-1 text-xs text-[#0050cc]">
                      Adjuntos: {r.docs.map((d) => d.nombre).join(', ')}
                    </p>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

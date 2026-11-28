import React from 'react';
import { Printer, X } from 'lucide-react';
import {
  Registro,
  VehiculoPerfil,
  eur,
  fechaTxt,
  hoy,
  rangoTxt,
  suma,
} from '../store';

export const LibroMantenimientoModal: React.FC<{
  open: boolean;
  vehiculo: string;
  perfil?: VehiculoPerfil;
  registros: Registro[];
  onClose: () => void;
}> = ({ open, vehiculo, perfil, registros, onClose }) => {
  if (!open) return null;

  const historial = registros
    .filter((r) => r.vehiculo === vehiculo)
    .sort((a, b) => a.fecha.localeCompare(b.fecha));

  const hoyIso = hoy();
  const proximo = historial
    .filter((r) => !r.pagado && (r.fechaFin || r.fecha) >= hoyIso)
    .sort((a, b) => a.fecha.localeCompare(b.fecha))[0];

  const totalInvertido = suma(historial);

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
      aria-label={`Libro de mantenimiento de ${vehiculo}`}
    >
      <div className="print-sheet flex max-h-[92vh] w-full max-w-2xl flex-col overflow-hidden rounded-2xl bg-white shadow-2xl">
        <div className="no-print flex items-center justify-between border-b border-[#e1e4ea] px-4 py-3">
          <strong className="text-base text-[#0066ff]">
            Libro de mantenimiento · {vehiculo}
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
              aria-label="Cerrar libro de mantenimiento"
              className="flex h-9 w-9 items-center justify-center rounded-full bg-[#f1f2f5] text-[#333333]"
            >
              <X size={18} />
            </button>
          </div>
        </div>

        <div className="flex-1 overflow-y-auto p-5">
          <div className="mb-4 flex items-baseline justify-between border-b-2 border-[#0066ff] pb-3">
            <div>
              <h1 style={{ margin: 0, fontSize: 22 }}>Vexa · Libro de Mantenimiento</h1>
              <p className="gris" style={{ margin: '4px 0 0', fontSize: 14 }}>
                Vehículo: <b style={{ color: 'var(--texto)' }}>{vehiculo}</b>
              </p>
            </div>
            <span className="gris pequeno">Emitido: {fechaTxt(hoyIso)}</span>
          </div>

          <h2 style={{ marginTop: 10 }}>Datos del vehículo</h2>
          <div className="mb-4 rounded-xl border border-[#e1e4ea] px-3 py-1">
            {dato('Nombre / Modelo', perfil?.nombre || vehiculo)}
            {dato('Matrícula', perfil?.matricula)}
            {dato('Combustible', perfil?.combustible)}
            {dato(
              'Kilometraje actual',
              perfil?.kilometraje !== undefined
                ? `${perfil.kilometraje.toLocaleString('es-ES')} km`
                : undefined
            )}
            {dato(
              'Próximo vencimiento (ITV/revisión)',
              proximo ? `${proximo.concepto} · ${fechaTxt(proximo.fecha)}` : 'Sin vencimientos próximos'
            )}
            {dato('Total invertido en facturas/taller', eur(totalInvertido))}
          </div>

          <h2>Historial cronológico ({historial.length})</h2>
          {historial.length === 0 ? (
            <p className="gris text-sm">No hay intervenciones ni facturas registradas para este vehículo.</p>
          ) : (
            <div className="flex flex-col gap-2.5">
              {historial.map((r) => (
                <div key={r.id} className="rounded-xl border border-[#e1e4ea] p-3">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <div className="font-semibold text-[#333333]">{r.concepto}</div>
                      <div className="text-xs text-[#666666]">
                        {rangoTxt(r)}
                        {r.kmIntervencion
                          ? ` · ${r.kmIntervencion.toLocaleString('es-ES')} km`
                          : ''}
                        {r.taller ? ` · ${r.taller}` : ''}
                      </div>
                    </div>
                    <div className="text-right shrink-0">
                      <div className="font-semibold text-[#333333]">
                        {r.esCita ? r.hora || 'Recordatorio' : eur(r.importe)}
                      </div>
                      <span
                        className={
                          'chip ' + (r.esCita ? 'azulc' : r.pagado ? 'pagado' : 'pendiente')
                        }
                        style={{ marginTop: 4 }}
                      >
                        {r.esCita ? 'Cita / Aviso' : r.pagado ? 'Pagado' : 'Pendiente'}
                      </span>
                    </div>
                  </div>
                  {r.tipoIntervencion && (
                    <p className="mt-1.5 text-sm text-[#333333]">
                      <b>Intervención:</b> {r.tipoIntervencion}
                    </p>
                  )}
                  {(r.proximaFecha || r.proximosKm) && (
                    <p className="mt-1 text-xs text-[#666666]">
                      <b>Próxima revisión:</b>{' '}
                      {r.proximaFecha ? fechaTxt(r.proximaFecha) : ''}
                      {r.proximaFecha && r.proximosKm ? ' · ' : ''}
                      {r.proximosKm ? `${r.proximosKm.toLocaleString('es-ES')} km` : ''}
                    </p>
                  )}
                  {r.nota && (
                    <p className="mt-1 text-xs text-[#666666]">
                      <b>Nota:</b> {r.nota}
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

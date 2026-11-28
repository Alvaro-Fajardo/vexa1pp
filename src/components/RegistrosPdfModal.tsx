import React, { useEffect } from 'react';
import { Printer, X } from 'lucide-react';
import {
  Registro,
  esRegistroCompletado,
  eur,
  fechaTxt,
  hoy,
  rangoTxt,
  suma,
} from '../store';

export const RegistrosPdfModal: React.FC<{
  open: boolean;
  titulo: string;
  subtitulo?: string;
  registros: Registro[];
  onClose: () => void;
}> = ({ open, titulo, subtitulo, registros, onClose }) => {
  useEffect(() => {
    if (!open) return;
    const t = window.setTimeout(() => {
      window.print();
    }, 120);
    return () => window.clearTimeout(t);
  }, [open]);

  if (!open) return null;

  const hoyIso = hoy();
  const gastos = registros.filter((r) => !r.esCita);
  const totalGastos = suma(gastos);

  return (
    <div
      className="print-modal-overlay fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-3"
      role="dialog"
      aria-modal="true"
      aria-label={`Exportar PDF: ${titulo}`}
    >
      <div className="print-sheet flex max-h-[92vh] w-full max-w-3xl flex-col overflow-hidden rounded-2xl bg-white shadow-2xl">
        <div className="no-print flex items-center justify-between border-b border-[#e1e4ea] px-4 py-3">
          <strong className="text-base text-[#0066ff]">
            Vista PDF · {titulo}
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
              aria-label="Cerrar vista PDF"
              className="flex h-9 w-9 items-center justify-center rounded-full bg-[#f1f2f5] text-[#333333]"
            >
              <X size={18} />
            </button>
          </div>
        </div>

        <div className="flex-1 overflow-y-auto p-5">
          <div className="mb-4 flex flex-wrap items-baseline justify-between gap-2 border-b-2 border-[#0066ff] pb-3">
            <div>
              <h1 style={{ margin: 0, fontSize: 22 }}>Vexa · {titulo}</h1>
              {subtitulo && (
                <p className="gris" style={{ margin: '4px 0 0', fontSize: 13 }}>
                  {subtitulo}
                </p>
              )}
            </div>
            <div className="text-right text-xs text-[#666666]">
              <div>Emitido: {fechaTxt(hoyIso)}</div>
              <div>
                {registros.length} {registros.length === 1 ? 'registro' : 'registros'}
                {gastos.length > 0 ? ` · Total gastos: ${eur(totalGastos)}` : ''}
              </div>
            </div>
          </div>

          {registros.length === 0 ? (
            <p className="gris text-sm">No hay registros en la selección actual.</p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full border-collapse text-left text-xs sm:text-sm">
                <thead>
                  <tr className="border-b-2 border-[#e1e4ea] text-[#666666]">
                    <th className="py-2 pr-2 font-semibold">Fecha</th>
                    <th className="py-2 pr-2 font-semibold">Concepto</th>
                    <th className="py-2 pr-2 font-semibold">Categoría</th>
                    <th className="py-2 pr-2 font-semibold">Miembro / Vehículo</th>
                    <th className="py-2 pr-2 text-right font-semibold">Importe</th>
                    <th className="py-2 text-right font-semibold">Estado</th>
                  </tr>
                </thead>
                <tbody>
                  {registros.map((r) => {
                    const completado = esRegistroCompletado(r, hoyIso);
                    const asignado = [r.miembro, r.vehiculo].filter(Boolean).join(' · ');
                    const estado = r.esCita
                      ? completado
                        ? 'Realizada'
                        : r.tipoSalud || 'Cita'
                      : completado
                      ? 'Pagado'
                      : 'Pendiente';

                    return (
                      <tr key={r.id} className="border-b border-[#e1e4ea] align-top">
                        <td className="py-2 pr-2 whitespace-nowrap text-[#333333]">
                          <div>{rangoTxt(r)}</div>
                          {r.esCita && r.hora && (
                            <div className="text-[11px] text-[#666666]">{r.hora}</div>
                          )}
                        </td>
                        <td className="py-2 pr-2 text-[#333333]">
                          <div className="font-semibold">{r.concepto}</div>
                          {(r.tipoIntervencion || r.taller) && (
                            <div className="text-[11px] text-[#666666]">
                              {[r.tipoIntervencion, r.taller].filter(Boolean).join(' · ')}
                            </div>
                          )}
                        </td>
                        <td className="py-2 pr-2 text-[#333333]">{r.categoria}</td>
                        <td className="py-2 pr-2 text-[#333333]">{asignado || '—'}</td>
                        <td className="py-2 pr-2 text-right font-semibold whitespace-nowrap text-[#333333]">
                          {r.esCita ? '—' : eur(r.importe)}
                        </td>
                        <td className="py-2 text-right whitespace-nowrap">
                          <span
                            className={
                              'chip ' +
                              (r.esCita
                                ? completado
                                  ? 'gris'
                                  : 'azulc'
                                : completado
                                ? 'pagado'
                                : 'pendiente')
                            }
                            style={{ marginTop: 0 }}
                          >
                            {estado}
                          </span>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}

          {gastos.length > 0 && (
            <div className="mt-4 flex justify-end border-t border-[#e1e4ea] pt-3 text-sm">
              <span className="text-[#666666] mr-2">Total de gastos listados:</span>
              <b className="text-[#0066ff]">{eur(totalGastos)}</b>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

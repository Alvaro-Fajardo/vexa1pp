import React, { useState } from 'react';
import { DialogModal } from './components/DialogModal';
import { Registro, esRegistroCompletado, eur, rangoTxt } from './store';

interface SegmentOption<T> {
  v: T;
  t: string;
}

export function Segmentado<T>({
  opciones,
  valor,
  onChange,
  peq,
}: {
  opciones: SegmentOption<T>[];
  valor: T;
  onChange: (v: T) => void;
  peq?: boolean;
}) {
  return (
    <div className={'seg' + (peq ? ' peq' : '')} role="group">
      {opciones.map((o) => (
        <button
          type="button"
          key={String(o.v)}
          className={o.v === valor ? 'on' : ''}
          onClick={() => onChange(o.v)}
        >
          {o.t}
        </button>
      ))}
    </div>
  );
}

export function Tile({
  g,
  onClick,
  onBorrar,
}: {
  g: Registro;
  onClick: (id: string) => void;
  onBorrar?: (id: string) => void;
}) {
  const completado = esRegistroCompletado(g);
  const [confirmBorrar, setConfirmBorrar] = useState(false);
  const nDocs = g.docs?.length || 0;
  return (
    <>
      <div className="tile">
        <button
          type="button"
          onClick={() => onClick(g.id)}
          aria-label={`Abrir registro ${g.concepto}`}
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            gap: 12,
            flex: 1,
            minWidth: 0,
            textAlign: 'left',
            background: 'none',
            border: 0,
            padding: 0,
            font: 'inherit',
            color: 'inherit',
          }}
        >
          <div style={{ minWidth: 0 }}>
            <div className="t1">{g.concepto}</div>
            <div className="t2">
              {g.categoria}
              {g.tipoSalud ? ` · ${g.tipoSalud}` : ''}
              {g.vehiculo ? ` · ${g.vehiculo}` : ''}
              {g.miembro && g.miembro !== 'Toda la familia' ? ` · ${g.miembro}` : ''}
              {g.kmIntervencion ? ` · ${g.kmIntervencion.toLocaleString('es-ES')} km` : ''} ·{' '}
              {rangoTxt(g)}
              {nDocs > 0 ? ` · 📎 ${nDocs}` : ''}
            </div>
          </div>
          <div className="der">
            <div className="t1">{g.esCita ? g.hora || '' : eur(g.importe)}</div>
            {g.esCita ? (
              <span className={'chip ' + (completado ? 'gris' : 'azulc')}>
                {completado ? 'Realizada' : g.tipoSalud || 'Cita'}
              </span>
            ) : (
              <span className={'chip ' + (completado ? 'pagado' : 'pendiente')}>
                {completado ? 'Pagado' : 'Pendiente'}
              </span>
            )}
          </div>
        </button>
        {onBorrar && (
          <button
            type="button"
            className="btn rojo peq"
            style={{ height: 'auto', minHeight: 48, padding: '8px 10px', lineHeight: 1.25 }}
            aria-label={`Borrar este registro: ${g.concepto}`}
            onClick={() => setConfirmBorrar(true)}
          >
            🗑️ Borrar
          </button>
        )}
      </div>
      {onBorrar && (
        <DialogModal
          open={confirmBorrar}
          title="¿Borrar este registro?"
          message={`Se borrará solo «${g.concepto}» (${rangoTxt(g)})${nDocs > 0 ? ` y sus ${nDocs} documento(s) adjuntos` : ''}. Los demás registros no se tocan. No se puede deshacer.`}
          confirmLabel="Sí, borrar este registro"
          cancelLabel="Cancelar, no borrar"
          danger
          onConfirm={() => {
            setConfirmBorrar(false);
            onBorrar(g.id);
          }}
          onCancel={() => setConfirmBorrar(false)}
        />
      )}
    </>
  );
}

export function Resumen({
  titulo,
  valor,
  extra,
}: {
  titulo: string;
  valor: string;
  extra?: string;
}) {
  return (
    <div className="resumen">
      <div className="pequeno">{titulo}</div>
      <div className="v">{valor}</div>
      {extra && <div className="x">{extra}</div>}
    </div>
  );
}

export function Campo({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <label className="campo">
      <span>{label}</span>
      {children}
    </label>
  );
}

export function Lista({
  valor,
  opciones,
  onChange,
}: {
  valor: string;
  opciones: string[];
  onChange: (v: string) => void;
}) {
  return (
    <select value={valor} onChange={(e) => onChange(e.target.value)}>
      {opciones.map((o) => (
        <option key={o} value={o}>
          {o}
        </option>
      ))}
    </select>
  );
}

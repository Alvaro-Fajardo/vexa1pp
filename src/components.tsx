import React from 'react';
import { Registro, eur, rangoTxt } from './store';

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

export function Tile({ g, onClick }: { g: Registro; onClick: (id: string) => void }) {
  return (
    <button type="button" className="tile" onClick={() => onClick(g.id)}>
      <div>
        <div className="t1">{g.concepto}</div>
        <div className="t2">
          {g.categoria}
          {g.vehiculo ? ` · ${g.vehiculo}` : ''} · {rangoTxt(g)}
        </div>
      </div>
      <div className="der">
        <div className="t1">{g.esCita ? g.hora || '' : eur(g.importe)}</div>
        {g.esCita ? (
          <span className="chip azulc">Cita</span>
        ) : (
          <span className={'chip ' + (g.pagado ? 'gris' : 'azulc')}>
            {g.pagado ? 'Pagado' : 'Pendiente'}
          </span>
        )}
      </div>
    </button>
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

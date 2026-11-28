import { useState } from 'react';
import { MESES, hoy, iso, parse } from './store';

// Mini calendario para marcar una o varias fechas tocando los días.
export default function SelectorFechas({
  valor,
  onChange,
}: {
  valor: string[];
  onChange: (fechas: string[]) => void;
}) {
  const base = parse(valor[0] || hoy());
  const [mes, setMes] = useState({ y: base.y, m: base.m });

  const mover = (n: number) => {
    const t = mes.y * 12 + (mes.m - 1) + n;
    setMes({ y: Math.floor(t / 12), m: (t % 12) + 1 });
  };
  const diasMes = new Date(mes.y, mes.m, 0).getDate();
  const offset = (new Date(mes.y, mes.m - 1, 1).getDay() + 6) % 7;
  const sel = new Set(valor);

  const alternar = (d: number) => {
    const f = iso(mes.y, mes.m, d);
    const n = new Set(sel);
    if (n.has(f)) n.delete(f);
    else n.add(f);
    onChange([...n].sort());
  };

  return (
    <div className="selfechas">
      <div className="navmes">
        <button type="button" aria-label="Mes anterior" onClick={() => mover(-1)}>
          ‹
        </button>
        <b>
          {MESES[mes.m - 1]} {mes.y}
        </b>
        <button type="button" aria-label="Mes siguiente" onClick={() => mover(1)}>
          ›
        </button>
      </div>
      <div className="semana">
        {['L', 'M', 'X', 'J', 'V', 'S', 'D'].map((l) => (
          <span key={l}>{l}</span>
        ))}
      </div>
      <div className="grid">
        {Array.from({ length: offset }, (_, i) => (
          <div key={'v' + i} />
        ))}
        {Array.from({ length: diasMes }, (_, i) => {
          const d = i + 1;
          const marcado = sel.has(iso(mes.y, mes.m, d));
          return (
            <button
              type="button"
              key={d}
              className={'dia' + (marcado ? ' marca' : '')}
              aria-pressed={marcado}
              aria-label={`${d} de ${MESES[mes.m - 1]}`}
              onClick={() => alternar(d)}
            >
              <span>{d}</span>
            </button>
          );
        })}
      </div>
      <p className="gris pequeno" style={{ margin: '8px 4px 0' }}>
        {valor.length === 1 ? '1 día seleccionado' : `${valor.length} días seleccionados`}. Toca
        varios días para fines de semana fuera, vacaciones, etc.
      </p>
    </div>
  );
}

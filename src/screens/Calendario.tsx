import { useState } from 'react';
import { Resumen, Segmentado, Tile } from '../components';
import { MESES, Registro, eur, hoy, iso, parse, suma } from '../store';

export default function Calendario({
  registros,
  abrir,
  onBorrarRegistro,
}: {
  registros: Registro[];
  abrir: (id: string) => void;
  onBorrarRegistro: (id: string) => void;
}) {
  const p = parse(hoy());
  const [mes, setMes] = useState({ y: p.y, m: p.m });
  const [dia, setDia] = useState<number | null>(null);
  const [anual, setAnual] = useState(false);

  const delMes = (y: number, m: number) =>
    registros.filter((r) => {
      const q = parse(r.fecha);
      return q.y === y && q.m === m;
    });

  const mover = (n: number) => {
    setDia(null);
    if (anual) {
      setMes({ y: mes.y + n, m: mes.m });
      return;
    }
    const t = mes.y * 12 + (mes.m - 1) + n;
    setMes({ y: Math.floor(t / 12), m: (t % 12) + 1 });
  };

  const cabecera = (
    <>
      <h1>Calendario</h1>
      <Segmentado
        opciones={[
          { v: false, t: 'Mes' },
          { v: true, t: 'Año' },
        ]}
        valor={anual}
        onChange={(v) => {
          setAnual(v);
          setDia(null);
        }}
      />
      <div className="navmes">
        <button
          type="button"
          aria-label={anual ? 'Año anterior' : 'Mes anterior'}
          onClick={() => mover(-1)}
        >
          ‹
        </button>
        <b>{anual ? mes.y : `${MESES[mes.m - 1]} ${mes.y}`}</b>
        <button
          type="button"
          aria-label={anual ? 'Año siguiente' : 'Mes siguiente'}
          onClick={() => mover(1)}
        >
          ›
        </button>
      </div>
    </>
  );

  if (anual) {
    const porMes = Array.from({ length: 12 }, (_, i) => delMes(mes.y, i + 1));
    const sumas = porMes.map(suma);
    const maximo = Math.max(1, ...sumas);
    const total = sumas.reduce((a, b) => a + b, 0);
    const pendiente = suma(porMes.flat().filter((r) => !r.pagado));
    return (
      <>
        {cabecera}
        <Resumen
          titulo={`Gasto total previsto en ${mes.y}`}
          valor={eur(total)}
          extra={`Pagado: ${eur(total - pendiente)}   Pendiente: ${eur(pendiente)}`}
        />
        <div className="leyenda">
          <span>
            <i className="pto" style={{ background: 'var(--circ)' }} />
            Pagado
          </span>
          <span>
            <i className="pto" style={{ background: 'var(--azul)' }} />
            Pendiente
          </span>
        </div>
        {porMes.map((lista, i) => {
          const pend = lista.some((r) => !r.pagado && !r.esCita);
          return (
            <button
              type="button"
              key={i}
              className="mes"
              onClick={() => {
                setMes({ y: mes.y, m: i + 1 });
                setAnual(false);
                setDia(null);
              }}
            >
              <span className="n">{MESES[i].slice(0, 3)}</span>
              <span className="barra">
                <i
                  style={{
                    width: `${(sumas[i] / maximo) * 100}%`,
                    background: pend ? 'var(--azul)' : 'var(--circ)',
                  }}
                />
              </span>
              <span className="imp">{eur(sumas[i])}</span>
            </button>
          );
        })}
      </>
    );
  }

  const items = delMes(mes.y, mes.m);
  const diasMes = new Date(mes.y, mes.m, 0).getDate();
  const offset = (new Date(mes.y, mes.m - 1, 1).getDay() + 6) % 7;
  const ini = iso(mes.y, mes.m, 1);
  const fin = iso(mes.y, mes.m, diasMes);
  const visibles = registros.filter((r) => r.fecha <= fin && (r.fechaFin || r.fecha) >= ini);
  const cubre = (r: Registro, d: number) => {
    const f = iso(mes.y, mes.m, d);
    return r.dias ? r.dias.includes(f) : r.fecha <= f && (r.fechaFin || r.fecha) >= f;
  };
  const conRegistro = new Set(
    Array.from({ length: diasMes }, (_, i) => i + 1).filter((d) =>
      visibles.some((r) => cubre(r, d))
    )
  );
  const delDia = dia ? visibles.filter((r) => cubre(r, dia)) : [];

  return (
    <>
      {cabecera}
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
          const tiene = conRegistro.has(d);
          const clase = 'dia' + (tiene ? ' tiene' : '') + (dia === d ? ' sel' : '');
          return tiene ? (
            <button
              type="button"
              key={d}
              className={clase}
              aria-label={`${d} de ${MESES[mes.m - 1]}, tiene registros`}
              onClick={() => setDia(d)}
            >
              <span>{d}</span>
            </button>
          ) : (
            <div key={d} className={clase}>
              <span>{d}</span>
            </div>
          );
        })}
      </div>
      <div style={{ height: 12 }} />
      {delDia.map((r) => (
        <Tile key={r.id} g={r} onClick={abrir} onBorrar={onBorrarRegistro} />
      ))}
      <p className="gris" style={{ fontSize: 14 }}>
        Total previsto en {MESES[mes.m - 1].toLowerCase()}:{' '}
        <b style={{ color: 'var(--texto)' }}>{eur(suma(items))}</b>
      </p>
    </>
  );
}

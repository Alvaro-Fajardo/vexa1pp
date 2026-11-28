import { useState } from 'react';
import { Segmentado, Tile } from '../components';
import { CATS_BASE, MESES, Registro, parse } from '../store';

type Agrupacion = 'fecha' | 'miembro' | 'vehiculo';

export default function Registros({
  registros,
  abrir,
  nuevo,
  extras,
}: {
  registros: Registro[];
  abrir: (id: string) => void;
  nuevo: () => void;
  extras: string[];
}) {
  const [tipo, setTipo] = useState<'Todos' | 'Gastos' | 'Citas'>('Todos');
  const [cat, setCat] = useState('Todos');
  const [agrupar, setAgrupar] = useState<Agrupacion>('fecha');
  const [q, setQ] = useState('');

  const qNorm = q.toLowerCase();
  const filtrados = registros
    .filter(
      (r) =>
        (tipo === 'Todos' || (tipo === 'Gastos' ? !r.esCita : r.esCita)) &&
        (cat === 'Todos' || r.categoria === cat) &&
        (r.concepto.toLowerCase().includes(qNorm) ||
          r.miembro.toLowerCase().includes(qNorm) ||
          (r.vehiculo || '').toLowerCase().includes(qNorm))
    )
    .sort((a, b) => b.fecha.localeCompare(a.fecha));

  const grupos = new Map<string, Registro[]>();
  filtrados.forEach((r) => {
    const f = parse(r.fecha);
    const k =
      agrupar === 'fecha'
        ? `${MESES[f.m - 1]} ${f.y}`
        : agrupar === 'miembro'
        ? r.miembro
        : r.vehiculo || 'Sin vehículo asignado';
    const arr = grupos.get(k);
    if (arr) arr.push(r);
    else grupos.set(k, [r]);
  });

  return (
    <>
      <h1>Registros</h1>
      <Segmentado
        opciones={(['Todos', 'Gastos', 'Citas'] as const).map((t) => ({ v: t, t }))}
        valor={tipo}
        onChange={setTipo}
      />
      <input
        placeholder="Buscar por concepto, persona o vehículo"
        value={q}
        onChange={(e) => setQ(e.target.value)}
        aria-label="Buscar"
      />
      <div style={{ height: 12 }} />
      <div className="chips">
        {['Todos', ...CATS_BASE, ...extras].map((c) => (
          <button
            type="button"
            key={c}
            className={cat === c ? 'on' : ''}
            onClick={() => setCat(c)}
          >
            {c}
          </button>
        ))}
      </div>
      <Segmentado
        peq
        opciones={[
          { v: 'fecha' as Agrupacion, t: 'Por mes' },
          { v: 'miembro' as Agrupacion, t: 'Por persona' },
          { v: 'vehiculo' as Agrupacion, t: 'Por vehículo' },
        ]}
        valor={agrupar}
        onChange={setAgrupar}
      />
      {[...grupos.entries()].map(([k, lista]) => (
        <div key={k}>
          <h2>{k}</h2>
          {lista.map((r) => (
            <Tile key={r.id} g={r} onClick={abrir} />
          ))}
        </div>
      ))}
      {filtrados.length === 0 && <p className="gris">No hay registros que mostrar.</p>}
      <button type="button" className="btn" onClick={nuevo}>
        + Nuevo registro
      </button>
    </>
  );
}

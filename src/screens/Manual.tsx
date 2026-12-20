import React, { useMemo, useState } from 'react';
import manualMd from '../manual-vexa.md?raw';

// Manual completo dentro de VEXA. El texto vive en src/manual-vexa.md
// (misma versión que el documento entregable) y aquí se presenta
// navegable por secciones, con letra grande para leer en el móvil.

function slug(texto: string): string {
  return texto
    .trim()
    .toLowerCase()
    .replace(/[^\p{L}\p{N} -]/gu, '')
    .replace(/ /g, '-');
}

function irA(id: string) {
  document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
}

// Formato en línea sencillo: **negrita**, `código`, [texto](enlace) y <url>.
function enLinea(texto: string, clave: string): React.ReactNode[] {
  const partes: React.ReactNode[] = [];
  const re = /(\*\*[^*]+\*\*|`[^`]+`|\[[^\]]+\]\([^)]+\)|<https?:\/\/[^>]+>)/g;
  let ultimo = 0;
  let m: RegExpExecArray | null;
  let i = 0;
  while ((m = re.exec(texto)) !== null) {
    if (m.index > ultimo) partes.push(texto.slice(ultimo, m.index));
    const trozo = m[0];
    const k = `${clave}-${i++}`;
    if (trozo.startsWith('**')) {
      partes.push(<strong key={k}>{enLinea(trozo.slice(2, -2), k)}</strong>);
    } else if (trozo.startsWith('`')) {
      partes.push(
        <code key={k} className="manual-codigo">
          {trozo.slice(1, -1)}
        </code>
      );
    } else if (trozo.startsWith('[')) {
      const cierre = trozo.indexOf('](');
      const etiqueta = trozo.slice(1, cierre);
      const destino = trozo.slice(cierre + 2, -1);
      if (destino.startsWith('#')) {
        partes.push(
          <a
            key={k}
            href={destino}
            onClick={(e) => {
              e.preventDefault();
              irA(destino.slice(1));
            }}
          >
            {etiqueta}
          </a>
        );
      } else {
        partes.push(
          <a key={k} href={destino} target="_blank" rel="noopener noreferrer">
            {etiqueta}
          </a>
        );
      }
    } else {
      const url = trozo.slice(1, -1);
      partes.push(
        <a key={k} href={url} target="_blank" rel="noopener noreferrer">
          {url}
        </a>
      );
    }
    ultimo = m.index + trozo.length;
  }
  if (ultimo < texto.length) partes.push(texto.slice(ultimo));
  return partes;
}

interface Bloque {
  tipo: 'h1' | 'h2' | 'h3' | 'p' | 'ul' | 'ol' | 'tabla' | 'cita' | 'hr';
  texto?: string;
  items?: string[];
  filas?: string[][];
}

function parsear(md: string): Bloque[] {
  const lineas = md.split('\n');
  const bloques: Bloque[] = [];
  let i = 0;
  const esEspecial = (l: string) =>
    /^#{1,3} /.test(l) ||
    l.trim() === '---' ||
    l.startsWith('|') ||
    l.startsWith('>') ||
    /^\s*(-|\d+\.) /.test(l);
  while (i < lineas.length) {
    const l = lineas[i];
    if (!l.trim()) {
      i++;
      continue;
    }
    if (l.trim() === '---') {
      bloques.push({ tipo: 'hr' });
      i++;
      continue;
    }
    const h = l.match(/^(#{1,3}) (.*)$/);
    if (h) {
      bloques.push({
        tipo: h[1].length === 1 ? 'h1' : h[1].length === 2 ? 'h2' : 'h3',
        texto: h[2].trim(),
      });
      i++;
      continue;
    }
    if (l.startsWith('|')) {
      const filas: string[][] = [];
      while (i < lineas.length && lineas[i].startsWith('|')) {
        const celdas = lineas[i]
          .replace(/^\||\|$/g, '')
          .split('|')
          .map((c) => c.trim());
        if (!celdas.every((c) => /^:?-{3,}:?$/.test(c))) filas.push(celdas);
        i++;
      }
      bloques.push({ tipo: 'tabla', filas });
      continue;
    }
    if (l.startsWith('>')) {
      const partes: string[] = [];
      while (i < lineas.length && lineas[i].startsWith('>')) {
        partes.push(lineas[i].replace(/^>\s?/, ''));
        i++;
      }
      bloques.push({ tipo: 'cita', texto: partes.join(' ') });
      continue;
    }
    if (/^\s*(-|\d+\.) /.test(l)) {
      const ordenada = /^\s*\d+\. /.test(l);
      const items: string[] = [];
      while (i < lineas.length && /^\s*(-|\d+\.) /.test(lineas[i])) {
        let item = lineas[i].replace(/^\s*(-|\d+\.) /, '');
        i++;
        // Continuación indentada del mismo punto.
        while (
          i < lineas.length &&
          lineas[i].trim() &&
          /^\s{2,}/.test(lineas[i]) &&
          !/^\s*(-|\d+\.) /.test(lineas[i])
        ) {
          item += ' ' + lineas[i].trim();
          i++;
        }
        items.push(item);
      }
      bloques.push({ tipo: ordenada ? 'ol' : 'ul', items });
      continue;
    }
    const partes = [l.trim()];
    i++;
    while (i < lineas.length && lineas[i].trim() && !esEspecial(lineas[i])) {
      partes.push(lineas[i].trim());
      i++;
    }
    bloques.push({ tipo: 'p', texto: partes.join(' ') });
  }
  return bloques;
}

export default function Manual() {
  const bloques = useMemo(() => parsear(manualMd), []);
  const secciones = useMemo(
    () =>
      bloques
        .filter((b) => b.tipo === 'h2' && b.texto)
        .map((b) => ({ titulo: b.texto as string, id: slug(b.texto as string) })),
    [bloques]
  );
  const [destino, setDestino] = useState(secciones[0]?.id || '');

  return (
    <div className="manual">
      <div className="manual-barra no-print">
        <label className="campo" style={{ marginBottom: 8 }}>
          <span>Ir a una sección</span>
          <select
            aria-label="Ir a una sección del manual"
            value={destino}
            onChange={(e) => setDestino(e.target.value)}
          >
            {secciones.map((s) => (
              <option key={s.id} value={s.id}>
                {s.titulo}
              </option>
            ))}
          </select>
        </label>
        <div style={{ display: 'flex', gap: 8 }}>
          <button
            type="button"
            className="btn"
            style={{ flex: 1, marginTop: 0 }}
            onClick={() => irA(destino)}
          >
            Ir
          </button>
          <button
            type="button"
            className="btn sec"
            style={{ flex: 1, marginTop: 0 }}
            onClick={() => window.print()}
          >
            🖨️ Imprimir / Guardar PDF
          </button>
        </div>
      </div>

      <div id="manual-inicio" />
      {bloques.map((b, idx) => {
        const k = `b${idx}`;
        switch (b.tipo) {
          case 'h1':
            return (
              <h1 key={k} id={slug(b.texto || '')} className="manual-h1">
                📖 {b.texto}
              </h1>
            );
          case 'h2':
            return (
              <h2 key={k} id={slug(b.texto || '')} className="manual-h2">
                {b.texto}
              </h2>
            );
          case 'h3':
            return (
              <h3 key={k} id={slug(b.texto || '')} className="manual-h3">
                {b.texto}
              </h3>
            );
          case 'hr':
            return <hr key={k} className="manual-hr" />;
          case 'cita':
            return (
              <blockquote key={k} className="manual-cita">
                {enLinea(b.texto || '', k)}
              </blockquote>
            );
          case 'ul':
          case 'ol': {
            const Lista = b.tipo;
            return (
              <Lista key={k} className="manual-lista">
                {(b.items || []).map((item, j) => (
                  <li key={j}>{enLinea(item, `${k}-${j}`)}</li>
                ))}
              </Lista>
            );
          }
          case 'tabla':
            return (
              <div key={k} className="manual-tabla-wrap">
                <table className="manual-tabla">
                  <tbody>
                    {(b.filas || []).map((fila, f) => (
                      <tr key={f}>
                        {fila.map((celda, c) =>
                          f === 0 ? (
                            <th key={c}>{enLinea(celda, `${k}-${f}-${c}`)}</th>
                          ) : (
                            <td key={c}>{enLinea(celda, `${k}-${f}-${c}`)}</td>
                          )
                        )}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            );
          default:
            return (
              <p key={k} className="manual-p">
                {enLinea(b.texto || '', k)}
              </p>
            );
        }
      })}

      <button
        type="button"
        className="btn no-print"
        onClick={() => irA('manual-inicio')}
      >
        ↑ Volver al índice
      </button>
    </div>
  );
}

import React, { useEffect, useState } from 'react';
import { Download, Share2, X } from 'lucide-react';
import { DocMeta } from '../store';
import { compartirDoc, descargarDoc, urlDoc } from '../archivos';

interface DocViewerModalProps {
  doc: DocMeta | null;
  onClose: () => void;
}

export const DocViewerModal: React.FC<DocViewerModalProps> = ({ doc, onClose }) => {
  const [url, setUrl] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [aviso, setAviso] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    let currentUrl: string | null = null;
    setUrl(null);
    setError(null);
    setAviso(null);

    if (!doc) return;

    urlDoc(doc)
      .then((u) => {
        if (!active) {
          URL.revokeObjectURL(u);
          return;
        }
        currentUrl = u;
        setUrl(u);
      })
      .catch(() => {
        if (active) setError('No se pudo cargar este documento.');
      });

    return () => {
      active = false;
      if (currentUrl) URL.revokeObjectURL(currentUrl);
    };
  }, [doc]);

  if (!doc) return null;

  const isImg = doc.tipo.startsWith('image/');

  const handleDescargar = async () => {
    try {
      await descargarDoc(doc);
    } catch {
      setAviso('No se pudo descargar el archivo.');
    }
  };

  const handleCompartir = async () => {
    try {
      const ok = await compartirDoc(doc);
      if (!ok) {
        setAviso('Tu navegador no admite compartir archivos directamente. Usa "Descargar".');
      }
    } catch {
      /* usuario canceló el menú compartir */
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex flex-col bg-black/80 p-3 sm:p-5"
      role="dialog"
      aria-modal="true"
      aria-label={doc.nombre}
    >
      <div className="mx-auto flex w-full max-w-lg flex-1 flex-col overflow-hidden rounded-2xl bg-white shadow-2xl">
        <div className="flex items-center justify-between border-b border-[#e1e4ea] px-4 py-3">
          <div className="truncate pr-3 text-sm font-semibold text-[#333333]">{doc.nombre}</div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Cerrar visor"
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#f1f2f5] text-[#333333]"
          >
            <X size={18} />
          </button>
        </div>

        <div className="flex-1 overflow-auto bg-[#f7f8fa] p-3 flex items-center justify-center">
          {error ? (
            <p className="text-sm text-[#b00020]">{error}</p>
          ) : !url ? (
            <p className="text-sm text-[#666666]">Cargando documento…</p>
          ) : isImg ? (
            <img
              src={url}
              alt={doc.nombre}
              className="max-h-full max-w-full rounded-lg object-contain"
            />
          ) : (
            <iframe
              src={url}
              title={doc.nombre}
              className="h-full min-h-[55vh] w-full rounded-lg border border-[#e1e4ea] bg-white"
            />
          )}
        </div>

        {aviso && (
          <div className="bg-[#eaf2ff] px-4 py-2 text-xs font-medium text-[#0050cc]">
            {aviso}
          </div>
        )}

        <div className="flex gap-2 border-t border-[#e1e4ea] p-3">
          <button
            type="button"
            onClick={handleDescargar}
            className="btn sec flex-1"
            style={{ marginTop: 0 }}
          >
            <Download size={16} />
            Descargar
          </button>
          <button
            type="button"
            onClick={handleCompartir}
            className="btn flex-1"
            style={{ marginTop: 0 }}
          >
            <Share2 size={16} />
            Compartir
          </button>
        </div>
      </div>
    </div>
  );
};

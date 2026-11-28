import React from 'react';

interface DialogModalProps {
  open: boolean;
  title: string;
  message: string;
  confirmLabel?: string;
  cancelLabel?: string;
  danger?: boolean;
  onConfirm: () => void;
  onCancel?: () => void;
}

export const DialogModal: React.FC<DialogModalProps> = ({
  open,
  title,
  message,
  confirmLabel = 'Aceptar',
  cancelLabel,
  danger = false,
  onConfirm,
  onCancel,
}) => {
  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="dialog-title"
    >
      <div className="w-full max-w-sm rounded-2xl bg-white p-5 shadow-xl">
        <h3 id="dialog-title" className="text-lg font-bold text-[#0066ff] m-0">
          {title}
        </h3>
        <p className="mt-2 text-sm text-[#333333] leading-relaxed">{message}</p>
        <div className="mt-4 flex gap-2">
          {cancelLabel && onCancel && (
            <button
              type="button"
              onClick={onCancel}
              className="btn sec"
              style={{ marginTop: 0 }}
            >
              {cancelLabel}
            </button>
          )}
          <button
            type="button"
            onClick={onConfirm}
            className={danger ? 'btn rojo' : 'btn'}
            style={{ marginTop: 0 }}
          >
            {confirmLabel}
          </button>
        </div>
      </div>
    </div>
  );
};

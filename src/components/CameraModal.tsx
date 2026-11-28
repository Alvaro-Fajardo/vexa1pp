import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Camera, Check, RefreshCw, RotateCcw, Smartphone, X } from 'lucide-react';

interface CameraModalProps {
  open: boolean;
  title?: string;
  onCapture: (file: File) => void;
  onClose: () => void;
}

export const CameraModal: React.FC<CameraModalProps> = ({
  open,
  title = 'Fotografiar documento',
  onCapture,
  onClose,
}) => {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const nativeCamRef = useRef<HTMLInputElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);

  const [facing, setFacing] = useState<'environment' | 'user'>('environment');
  const [error, setError] = useState<string | null>(null);
  const [starting, setStarting] = useState(false);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [capturedBlob, setCapturedBlob] = useState<Blob | null>(null);

  const stopStream = useCallback(() => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((t) => t.stop());
      streamRef.current = null;
    }
    if (videoRef.current) {
      videoRef.current.srcObject = null;
    }
  }, []);

  const startCamera = useCallback(async () => {
    if (!open) return;
    stopStream();
    setError(null);
    setStarting(true);

    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
      setError('Tu navegador no admite cámara integrada en vivo. Puedes usar la cámara del sistema.');
      setStarting(false);
      return;
    }

    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: {
          facingMode: { ideal: facing },
          width: { ideal: 1920 },
          height: { ideal: 1080 },
        },
        audio: false,
      });
      streamRef.current = stream;
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        await videoRef.current.play().catch(() => {});
      }
    } catch {
      setError('No se pudo acceder a la cámara. Comprueba los permisos o usa la cámara del sistema.');
    } finally {
      setStarting(false);
    }
  }, [facing, open, stopStream]);

  useEffect(() => {
    if (open && !previewUrl) {
      void startCamera();
    }
    return () => {
      stopStream();
    };
  }, [open, previewUrl, startCamera, stopStream]);

  useEffect(() => {
    return () => {
      if (previewUrl) URL.revokeObjectURL(previewUrl);
    };
  }, [previewUrl]);

  useEffect(() => {
    if (!open) {
      stopStream();
      if (previewUrl) URL.revokeObjectURL(previewUrl);
      setPreviewUrl(null);
      setCapturedBlob(null);
      setError(null);
    }
  }, [open, previewUrl, stopStream]);

  if (!open) return null;

  const takePhoto = () => {
    const video = videoRef.current;
    if (!video || !video.videoWidth || !video.videoHeight) return;

    const canvas = document.createElement('canvas');
    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
    canvas.toBlob(
      (blob) => {
        if (!blob) return;
        stopStream();
        if (previewUrl) URL.revokeObjectURL(previewUrl);
        setCapturedBlob(blob);
        setPreviewUrl(URL.createObjectURL(blob));
      },
      'image/jpeg',
      0.92
    );
  };

  const retake = () => {
    if (previewUrl) URL.revokeObjectURL(previewUrl);
    setPreviewUrl(null);
    setCapturedBlob(null);
  };

  const confirmPhoto = () => {
    if (!capturedBlob) return;
    const file = new File([capturedBlob], `documento-${Date.now()}.jpg`, {
      type: 'image/jpeg',
    });
    onCapture(file);
  };

  const onNativeFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const f = e.target.files?.[0];
    e.target.value = '';
    if (f) {
      stopStream();
      onCapture(f);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex flex-col bg-black text-white"
      role="dialog"
      aria-modal="true"
      aria-label={title}
    >
      <input
        ref={nativeCamRef}
        type="file"
        accept="image/*"
        capture="environment"
        hidden
        onChange={onNativeFile}
      />

      <div className="flex items-center justify-between px-4 py-3 bg-black/80">
        <button
          type="button"
          onClick={onClose}
          aria-label="Cerrar cámara"
          className="flex h-10 w-10 items-center justify-center rounded-full bg-white/10 text-white"
        >
          <X size={20} />
        </button>
        <span className="text-sm font-semibold">{title}</span>
        {!previewUrl ? (
          <button
            type="button"
            onClick={() => setFacing((f) => (f === 'environment' ? 'user' : 'environment'))}
            aria-label="Cambiar cámara"
            className="flex h-10 w-10 items-center justify-center rounded-full bg-white/10 text-white"
          >
            <RefreshCw size={18} />
          </button>
        ) : (
          <div className="w-10" />
        )}
      </div>

      <div className="relative flex-1 flex items-center justify-center overflow-hidden bg-black">
        {previewUrl ? (
          <img
            src={previewUrl}
            alt="Vista previa del documento"
            className="max-h-full max-w-full object-contain"
          />
        ) : error ? (
          <div className="max-w-xs px-6 text-center">
            <p className="text-sm text-white/90 leading-relaxed">{error}</p>
            <button
              type="button"
              onClick={() => nativeCamRef.current?.click()}
              className="btn mt-4"
            >
              <Smartphone size={18} />
              Abrir cámara del dispositivo
            </button>
          </div>
        ) : (
          <>
            <video
              ref={videoRef}
              playsInline
              autoPlay
              muted
              className="h-full w-full object-cover"
            />
            <div className="pointer-events-none absolute inset-6 sm:inset-12 rounded-2xl border-2 border-dashed border-white/60 shadow-[0_0_0_9999px_rgba(0,0,0,0.35)]">
              <div className="absolute -top-7 left-1/2 -translate-x-1/2 whitespace-nowrap rounded-full bg-black/70 px-3 py-1 text-xs font-medium text-white">
                Encuadra el documento o factura
              </div>
            </div>
            {starting && (
              <div className="absolute inset-0 flex items-center justify-center bg-black/60 text-sm">
                Iniciando cámara…
              </div>
            )}
          </>
        )}
      </div>

      <div className="bg-black/90 px-4 py-4 pb-[calc(16px+env(safe-area-inset-bottom))]">
        {previewUrl ? (
          <div className="mx-auto flex max-w-md gap-3">
            <button
              type="button"
              onClick={retake}
              className="btn sec flex-1"
              style={{ marginTop: 0 }}
            >
              <RotateCcw size={18} />
              Repetir
            </button>
            <button
              type="button"
              onClick={confirmPhoto}
              className="btn flex-1"
              style={{ marginTop: 0 }}
            >
              <Check size={18} />
              Usar foto
            </button>
          </div>
        ) : (
          <div className="mx-auto flex max-w-md flex-col items-center gap-3">
            {!error && (
              <button
                type="button"
                onClick={takePhoto}
                disabled={starting}
                aria-label="Hacer fotografía"
                className="flex h-16 w-16 items-center justify-center rounded-full border-4 border-white bg-[#0066ff] text-white shadow-lg active:scale-95"
              >
                <Camera size={26} />
              </button>
            )}
            <button
              type="button"
              onClick={() => nativeCamRef.current?.click()}
              className="text-xs font-medium text-white/80 underline"
            >
              Usar cámara nativa del móvil
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

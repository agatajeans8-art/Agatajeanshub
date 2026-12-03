'use client';

import { Camera, ScanBarcode, X } from 'lucide-react';
import { forwardRef, useEffect, useImperativeHandle, useRef, useState } from 'react';
import { Button, IconButton } from '@/components/ui';
import { normalizeScan } from '@/lib/barcode';
import { cn } from '@/lib/cn';

export interface ScannerHandle {
  focus: () => void;
}

/**
 * Campo de bipagem: funciona com leitor USB (que "digita" o código + Enter) e com a câmera do
 * celular (BarcodeDetector nativo ou ZXing como fallback).
 */
export const Scanner = forwardRef<
  ScannerHandle,
  {
    onScan: (code: string) => void;
    placeholder?: string;
    autoFocus?: boolean;
    className?: string;
    size?: 'md' | 'lg';
  }
>(function Scanner(
  {
    onScan,
    placeholder = 'Bipe ou digite o código (EAN/SKU) e tecle Enter',
    autoFocus = true,
    className,
    size = 'lg',
  },
  ref,
) {
  const input = useRef<HTMLInputElement>(null);
  const [camera, setCamera] = useState(false);
  useImperativeHandle(ref, () => ({ focus: () => input.current?.focus() }));
  return (
    <div className={cn('flex items-center gap-2', className)}>
      <label
        className={cn(
          'flex min-w-0 flex-1 items-center gap-2 rounded-control border border-line-strong bg-card px-3 text-fg-muted focus-within:border-line-focus focus-within:[box-shadow:var(--shadow-focus)]',
          size === 'lg' ? 'h-12' : 'h-10',
        )}
      >
        <ScanBarcode size={20} strokeWidth={1.75} />
        <input
          ref={input}
          autoFocus={autoFocus}
          autoComplete="off"
          placeholder={placeholder}
          className="h-full min-w-0 flex-1 border-0 bg-transparent p-0 font-mono text-md text-fg outline-none placeholder:font-body placeholder:text-fg-subtle focus-visible:shadow-none"
          onKeyDown={(e) => {
            if (e.key === 'Enter') {
              e.preventDefault();
              const code = normalizeScan(e.currentTarget.value);
              e.currentTarget.value = '';
              if (code) onScan(code);
            }
          }}
        />
      </label>
      <IconButton
        icon={Camera}
        label="Ler com a câmera"
        variant="outline"
        size={size === 'lg' ? 'lg' : 'md'}
        onClick={() => setCamera(true)}
      />
      {camera && (
        <CameraScanner
          onClose={() => {
            setCamera(false);
            input.current?.focus();
          }}
          onScan={(c) => onScan(c)}
        />
      )}
    </div>
  );
});

interface DetectorLike {
  detect: (src: CanvasImageSource) => Promise<{ rawValue: string }[]>;
}

function CameraScanner({ onScan, onClose }: { onScan: (code: string) => void; onClose: () => void }) {
  const video = useRef<HTMLVideoElement>(null);
  const [error, setError] = useState<string | null>(null);
  const [last, setLast] = useState<string | null>(null);
  useEffect(() => {
    let stream: MediaStream | null = null;
    let stop = false;
    let lastCode = '';
    let lastAt = 0;
    let zxingControls: { stop: () => void } | null = null;
    const emit = (code: string) => {
      const now = Date.now();
      if (code === lastCode && now - lastAt < 1500) return;
      lastCode = code;
      lastAt = now;
      setLast(code);
      if (navigator.vibrate) navigator.vibrate(60);
      onScan(normalizeScan(code));
    };
    (async () => {
      try {
        const Ctor = (
          window as unknown as { BarcodeDetector?: new (o: { formats: string[] }) => DetectorLike }
        ).BarcodeDetector;
        if (Ctor) {
          stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'environment' } });
          if (!video.current) return;
          video.current.srcObject = stream;
          await video.current.play();
          const det = new Ctor({ formats: ['ean_13', 'ean_8', 'code_128', 'qr_code'] });
          const loop = async () => {
            if (stop || !video.current) return;
            try {
              const r = await det.detect(video.current);
              if (r[0]?.rawValue) emit(r[0].rawValue);
            } catch {}
            setTimeout(loop, 250);
          };
          loop();
        } else {
          const { BrowserMultiFormatReader } = await import('@zxing/browser');
          const reader = new BrowserMultiFormatReader();
          if (!video.current) return;
          zxingControls = await reader.decodeFromVideoDevice(undefined, video.current, (res) => {
            if (res) emit(res.getText());
          });
        }
      } catch {
        setError('Não foi possível abrir a câmera. Verifique a permissão do navegador.');
      }
    })();
    return () => {
      stop = true;
      zxingControls?.stop();
      stream?.getTracks().forEach((t) => t.stop());
    };
  }, [onScan]);
  return (
    <div className="fixed inset-0 z-[var(--z-modal)] flex flex-col bg-navy-950">
      <div className="flex items-center justify-between p-4 text-fg-inverse">
        <span className="font-ui text-md font-semibold">Aponte para o código de barras</span>
        <IconButton icon={X} label="Fechar câmera" variant="glass-dark" onClick={onClose} />
      </div>
      <div className="relative flex flex-1 items-center justify-center overflow-hidden">
        <video ref={video} className="h-full w-full object-cover" playsInline muted />
        <div className="pointer-events-none absolute inset-x-8 top-1/2 h-32 -translate-y-1/2 rounded-xl border-2 border-neutral-0/80" />
      </div>
      <div className="flex flex-col items-center gap-3 p-4 text-fg-inverse">
        {error ? (
          <span className="type-caption text-red-100">{error}</span>
        ) : (
          <span className="type-caption text-fg-inverse-muted">{last ? `Lido: ${last}` : 'Lendo…'}</span>
        )}
        <Button variant="glass-dark" onClick={onClose}>
          Concluir
        </Button>
      </div>
    </div>
  );
}

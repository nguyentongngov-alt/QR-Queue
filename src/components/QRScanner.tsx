import { useEffect, useRef, useState } from 'react';
import { Html5Qrcode } from 'html5-qrcode';

interface Props {
  onDecoded: (text: string) => void;
  onClose?: () => void;
}

export default function QRScanner({ onDecoded, onClose }: Props) {
  const instanceRef = useRef<Html5Qrcode | null>(null);
  const [status, setStatus] = useState<'idle' | 'starting' | 'running' | 'error'>('idle');
  const [error, setError] = useState<string | null>(null);
  const handledRef = useRef(false);

  useEffect(() => {
    const elementId = 'qr-reader';
    setStatus('starting');
    let stopped = false;

    const start = async () => {
      try {
        const html5 = new Html5Qrcode(elementId, { verbose: false });
        instanceRef.current = html5;
        await html5.start(
          { facingMode: 'environment' },
          { fps: 10, qrbox: { width: 240, height: 240 } },
          (text) => {
            if (handledRef.current) return;
            handledRef.current = true;
            onDecoded(text);
          },
          () => {
            /* per-frame failure: ignore */
          }
        );
        if (!stopped) setStatus('running');
      } catch (e: unknown) {
        const message = e instanceof Error ? e.message : 'Không thể truy cập camera';
        setError(message);
        setStatus('error');
      }
    };
    start();

    return () => {
      stopped = true;
      const inst = instanceRef.current;
      if (inst) {
        inst
          .stop()
          .catch(() => undefined)
          .finally(() => {
            try {
              inst.clear();
            } catch {
              /* noop */
            }
          });
      }
    };
  }, [onDecoded]);

  return (
    <div className="panel p-4">
      <div className="mb-3 flex items-center justify-between">
        <div className="text-sm text-gold/70">
          {status === 'starting' && 'Đang mở camera…'}
          {status === 'running' && 'Hướng camera vào mã QR'}
          {status === 'error' && 'Không thể mở camera'}
        </div>
        {onClose && (
          <button className="btn btn-ghost !px-3 !py-1.5 text-sm" onClick={onClose}>
            Đóng
          </button>
        )}
      </div>
      <div id="qr-reader" className="overflow-hidden rounded-xl border border-gold/20 bg-ink-deep" />
      {error && <div className="mt-3 text-sm text-red-300">Lỗi: {error}</div>}
      <div className="mt-3 text-center text-xs text-gold/50">
        Cho phép truy cập camera khi trình duyệt hỏi. Sau khi quét, bạn sẽ vào trang xếp hàng của phòng.
      </div>
    </div>
  );
}

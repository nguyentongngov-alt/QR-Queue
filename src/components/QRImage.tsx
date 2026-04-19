import { useEffect, useRef, useState } from 'react';
import QRCode from 'qrcode';

interface Props {
  value: string;
  size?: number;
  className?: string;
}

export default function QRImage({ value, size = 220, className = '' }: Props) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [err, setErr] = useState<string | null>(null);

  useEffect(() => {
    if (!canvasRef.current) return;
    QRCode.toCanvas(
      canvasRef.current,
      value,
      {
        width: size,
        margin: 1,
        color: { dark: '#162114', light: '#FFEACF' },
        errorCorrectionLevel: 'M',
      },
      (error) => setErr(error ? String(error) : null)
    );
  }, [value, size]);

  return (
    <div className={`inline-flex rounded-xl bg-gold p-3 shadow-card ${className}`}>
      {err && <span className="text-xs text-red-600">{err}</span>}
      <canvas ref={canvasRef} width={size} height={size} />
    </div>
  );
}

import { useRef, useState, type ReactNode } from 'react';

interface Props {
  children: ReactNode;
  onSwipeLeft?: () => void;
  actionLabel?: string;
  disabled?: boolean;
}

/**
 * Mobile swipe-to-reveal row. Drag finger left to reveal a destructive action,
 * release past the threshold to trigger `onSwipeLeft`.
 */
export default function SwipeRow({ children, onSwipeLeft, actionLabel = 'Huỷ', disabled = false }: Props) {
  const [dx, setDx] = useState(0);
  const startX = useRef<number | null>(null);
  const maxReveal = 110;

  const onStart = (x: number) => {
    if (disabled) return;
    startX.current = x;
  };
  const onMove = (x: number) => {
    if (disabled || startX.current == null) return;
    const delta = Math.min(0, x - startX.current);
    setDx(Math.max(-maxReveal, delta));
  };
  const onEnd = () => {
    if (disabled) return;
    if (dx <= -maxReveal * 0.7) {
      onSwipeLeft?.();
    }
    setDx(0);
    startX.current = null;
  };

  return (
    <div className="relative swipe-row overflow-hidden rounded-2xl">
      <div className="absolute inset-y-0 right-0 flex w-[110px] items-center justify-center bg-gradient-to-l from-[#7A1F1F] to-[#5A1515] text-sm font-semibold text-white">
        {actionLabel}
      </div>
      <div
        className="relative"
        style={{ transform: `translateX(${dx}px)`, transition: startX.current == null ? 'transform 160ms ease' : 'none' }}
        onTouchStart={(e) => onStart(e.touches[0].clientX)}
        onTouchMove={(e) => onMove(e.touches[0].clientX)}
        onTouchEnd={onEnd}
        onMouseDown={(e) => onStart(e.clientX)}
        onMouseMove={(e) => {
          if (startX.current != null) onMove(e.clientX);
        }}
        onMouseUp={onEnd}
        onMouseLeave={() => {
          if (startX.current != null) onEnd();
        }}
      >
        {children}
      </div>
    </div>
  );
}

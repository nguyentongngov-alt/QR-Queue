import { useState } from 'react';

interface Props {
  value: number;
  onChange?: (v: number) => void;
  readOnly?: boolean;
  size?: number;
}

export default function Stars({ value, onChange, readOnly = false, size = 32 }: Props) {
  const [hover, setHover] = useState(0);
  const active = hover || value;
  return (
    <div className="flex items-center gap-1">
      {[1, 2, 3, 4, 5].map((n) => (
        <button
          key={n}
          type="button"
          disabled={readOnly}
          onMouseEnter={() => !readOnly && setHover(n)}
          onMouseLeave={() => !readOnly && setHover(0)}
          onClick={() => !readOnly && onChange?.(n)}
          className={`rounded-full p-1 transition-transform ${readOnly ? 'cursor-default' : 'hover:scale-110'}`}
          aria-label={`${n} sao`}
        >
          <svg width={size} height={size} viewBox="0 0 24 24" fill={n <= active ? '#FFEACF' : 'none'} stroke="#FFEACF" strokeWidth="1.6" strokeLinejoin="round">
            <polygon points="12,2 15,9 22,9.5 17,14.5 18.5,22 12,18 5.5,22 7,14.5 2,9.5 9,9" />
          </svg>
        </button>
      ))}
    </div>
  );
}

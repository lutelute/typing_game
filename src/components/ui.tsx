import React, { useEffect, useRef } from 'react';
import { X } from 'lucide-react';
import type { Medals } from '../types/game';
import { soundEngine } from '../engine/sound';

type Tone = 'sun' | 'paper' | 'grass' | 'sky' | 'berry' | 'grape';

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  tone?: Tone;
  size?: 's' | 'm' | 'l';
}

export const Button: React.FC<ButtonProps> = ({
  tone = 'paper',
  size = 'm',
  className = '',
  onClick,
  children,
  ...rest
}) => (
  <button
    type="button"
    className={`btn btn-${tone} btn-${size} ${className}`}
    onClick={(e) => {
      soundEngine.unlock();
      soundEngine.playTap();
      onClick?.(e);
    }}
    {...rest}
  >
    {children}
  </button>
);

export const Coin: React.FC<{ size?: number }> = ({ size = 22 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" className="coin" aria-hidden="true">
    <circle cx="12" cy="12" r="10" fill="#ffd23f" stroke="#233046" strokeWidth="2" />
    <path d="M12 6.4l1.7 3.5 3.8.5-2.8 2.7.7 3.8-3.4-1.9-3.4 1.9.7-3.8L6.5 10.4l3.8-.5z" fill="#fff" stroke="#233046" strokeWidth="1" strokeLinejoin="round" />
  </svg>
);

const MEDAL_INFO = {
  clear: { color: '#ffd23f', label: 'クリア', path: 'M7 12.4l3.4 3.4L17 8.8' },
  accuracy: { color: '#7ed889', label: 'せいかくさ', path: 'M12 6.5v0M12 12m-5 0a5 5 0 1 0 10 0a5 5 0 1 0-10 0M12 12h.01' },
  speed: { color: '#6cc9ff', label: 'はやさ', path: 'M13 5.5L8 13h4l-1 5.5L16 11h-4z' },
} as const;

export const Medal: React.FC<{ kind: keyof Medals; on: boolean; size?: number }> = ({ kind, on, size = 24 }) => {
  const m = MEDAL_INFO[kind];
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" className={`medal ${on ? 'is-on' : ''}`} role="img" aria-label={`${m.label}メダル ${on ? 'あり' : 'まだ'}`}>
      <circle cx="12" cy="12" r="10" fill={on ? m.color : '#e6ebf1'} stroke="#233046" strokeWidth="2" strokeOpacity={on ? 1 : 0.35} />
      <path d={m.path} fill="none" stroke="#233046" strokeOpacity={on ? 1 : 0.3} strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
};

export const MedalRow: React.FC<{ medals?: Medals; size?: number }> = ({ medals, size }) => (
  <span className="medal-row">
    <Medal kind="clear" on={Boolean(medals?.clear)} size={size} />
    <Medal kind="accuracy" on={Boolean(medals?.accuracy)} size={size} />
    <Medal kind="speed" on={Boolean(medals?.speed)} size={size} />
  </span>
);

export const KeyCapLabel: React.FC<{ k: string }> = ({ k }) => (
  <kbd className="kbd">{k === ' ' ? 'スペース' : k === '-' ? 'ー' : k.toUpperCase()}</kbd>
);

interface ModalProps {
  title: string;
  onClose: () => void;
  wide?: boolean;
  children: React.ReactNode;
}

export const Modal: React.FC<ModalProps> = ({ title, onClose, wide = false, children }) => {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const d = ref.current!;
    d.showModal();
    // 「とじる」に 自動で フォーカスの わくが つくのを さける
    d.focus();
    return () => d.close();
  }, []);
  return (
    <dialog
      ref={ref}
      tabIndex={-1}
      className={`modal ${wide ? 'is-wide' : ''}`}
      aria-label={title}
      onCancel={(e) => {
        e.preventDefault();
        onClose();
      }}
      onPointerDown={(e) => {
        if (e.target === ref.current) onClose();
      }}
    >
      <div className="modal-card">
        <header className="modal-head">
          <h2>{title}</h2>
          <button type="button" className="icon-btn" aria-label="とじる" onClick={onClose}>
            <X size={24} strokeWidth={3} />
          </button>
        </header>
        <div className="modal-body">{children}</div>
      </div>
    </dialog>
  );
};

interface SegmentedProps<T extends string> {
  value: T;
  options: Array<{ value: T; label: string }>;
  onChange: (value: T) => void;
  label: string;
}

export function Segmented<T extends string>({ value, options, onChange, label }: SegmentedProps<T>) {
  return (
    <div className="segmented" role="radiogroup" aria-label={label}>
      {options.map((o) => (
        <button
          key={o.value}
          type="button"
          role="radio"
          aria-checked={o.value === value}
          className={o.value === value ? 'is-on' : ''}
          onClick={() => {
            soundEngine.playTap();
            onChange(o.value);
          }}
        >
          {o.label}
        </button>
      ))}
    </div>
  );
}

const CONFETTI = ['#ff5d5d', '#ffd23f', '#4cc38a', '#58c4f6', '#9b7bff', '#ff8fb3'];

export const Confetti: React.FC = () => (
  <div className="confetti" aria-hidden="true">
    {Array.from({ length: 34 }, (_, i) => (
      <i
        key={i}
        style={{
          left: `${(i * 97) % 100}%`,
          background: CONFETTI[i % CONFETTI.length],
          width: 8 + (i % 4) * 3,
          height: 6 + (i % 3) * 3,
          animationDelay: `${((i * 13) % 10) * 0.07}s`,
          animationDuration: `${1.6 + ((i * 7) % 10) * 0.14}s`,
        }}
      />
    ))}
  </div>
);

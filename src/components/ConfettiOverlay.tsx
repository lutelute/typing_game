import React, { useMemo } from 'react';

interface ConfettiOverlayProps {
  active: boolean;
  intensity?: 'burst' | 'celebration';
}

const COLORS = [
  '#ff6b6b',
  '#ffd166',
  '#06d6a0',
  '#4cc9f0',
  '#a855f7',
  '#ff8a3d',
  '#f472b6',
];

export const ConfettiOverlay: React.FC<ConfettiOverlayProps> = ({
  active,
  intensity = 'celebration',
}) => {
  const pieces = useMemo(() => {
    const count = intensity === 'celebration' ? 38 : 16;
    return Array.from({ length: count }, (_, i) => ({
      id: i,
      left: `${(i * 97) % 100}%`,
      delay: `${((i * 13) % 10) * 0.08}s`,
      duration: `${1.5 + ((i * 7) % 10) * 0.14}s`,
      color: COLORS[i % COLORS.length],
      size: 8 + (i % 4) * 3,
      rotate: (i * 47) % 360,
    }));
  }, [intensity]);

  if (!active) return null;

  return (
    <div className="confetti-overlay" aria-hidden="true">
      {pieces.map((p) => (
        <span
          key={p.id}
          className="confetti-piece"
          style={{
            left: p.left,
            backgroundColor: p.color,
            width: `${p.size}px`,
            height: `${Math.round(p.size * 0.6)}px`,
            animationDelay: p.delay,
            animationDuration: p.duration,
            transform: `rotate(${p.rotate}deg)`,
          }}
        />
      ))}
    </div>
  );
};

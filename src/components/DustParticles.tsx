import React, { useMemo } from 'react';

export const DustParticles: React.FC<{ count?: number }> = ({ count = 20 }) => {
  const particles = useMemo(
    () =>
      Array.from({ length: count }, (_, i) => ({
        id: i,
        left: `${(i * 37 + 13) % 100}%`,
        top: `${(i * 23 + 29) % 100}%`,
        size: 2 + (i % 3),
        duration: 12 + (i % 10) * 1.4,
        delay: (i % 7) * -1.8,
        color: i % 3 === 0 ? 'rgba(56, 189, 248, 0.55)' : 'rgba(245, 185, 66, 0.55)',
      })),
    [count]
  );

  return (
    <div className="pointer-events-none fixed inset-0 overflow-hidden z-0 no-print" aria-hidden="true">
      {particles.map((p) => (
        <span
          key={p.id}
          className="dust-particle absolute rounded-full blur-[0.4px]"
          style={{
            left: p.left,
            top: p.top,
            width: p.size,
            height: p.size,
            backgroundColor: p.color,
            boxShadow: `0 0 8px ${p.color}`,
            animationDuration: `${p.duration}s`,
            animationDelay: `${p.delay}s`,
          }}
        />
      ))}
    </div>
  );
};

import React, { useEffect, useRef } from 'react';
import confetti from 'canvas-confetti';

export default function FireworksCanvas({ isActive }) {
  const canvasRef = useRef(null);

  useEffect(() => {
    if (!isActive) return;

    // 1. Phun kim tuyến rực rỡ (tối ưu mật độ hạt trên điện thoại để luôn mượt 60fps)
    const isMobile = window.innerWidth < 640;
    const burstCount = isMobile ? 2 : 4;
    const duration = 5 * 1000;
    const animationEnd = Date.now() + duration;

    const frame = () => {
      confetti({
        particleCount: burstCount,
        angle: 60,
        spread: 55,
        origin: { x: 0 },
        colors: ['#fbbf24', '#f43f5e', '#a855f7', '#38bdf8', '#ffffff']
      });
      confetti({
        particleCount: burstCount,
        angle: 120,
        spread: 55,
        origin: { x: 1 },
        colors: ['#fbbf24', '#f43f5e', '#a855f7', '#38bdf8', '#ffffff']
      });

      if (Date.now() < animationEnd) {
        requestAnimationFrame(frame);
      }
    };

    frame();

    // 2. Bắn pháo hoa rực rỡ lặp lại định kỳ (Fireworks)
    const interval = setInterval(() => {
      confetti({
        startVelocity: 30,
        spread: 360,
        ticks: 60,
        origin: { x: Math.random(), y: Math.random() * 0.5 },
        colors: ['#fbbf24', '#f43f5e', '#e11d48', '#38bdf8', '#ffffff']
      });
    }, 1500);

    return () => clearInterval(interval);
  }, [isActive]);

  if (!isActive) return null;

  return (
    <div className="fixed inset-0 pointer-events-none z-30 overflow-hidden">
      {/* Canvas phụ để vẽ hạt kim tuyến tự do */}
      <canvas ref={canvasRef} className="w-full h-full" />
    </div>
  );
}

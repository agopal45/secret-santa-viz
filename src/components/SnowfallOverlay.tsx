import React, { useEffect, useRef } from 'react';

interface SnowfallOverlayProps {
  active: boolean;
}

interface Snowflake {
  x: number;
  y: number;
  radius: number;
  speedY: number;
  driftAmp: number;
  driftFreq: number;
  phase: number;
  rotation: number;
  rotSpeed: number;
  opacity: number;
  isCrystal: boolean;
}

/**
 * Continuous gentle background snowfall rendered on a pointer-events-none canvas
 * behind the graph and HUD when every duck is used and all loops are closed.
 */
export const SnowfallOverlay: React.FC<SnowfallOverlayProps> = ({ active }) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    if (!active) {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      return;
    }

    let animId = 0;
    let width = window.innerWidth;
    let height = window.innerHeight;

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = width * dpr;
      canvas.height = height * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();
    window.addEventListener('resize', resize);

    const count = Math.min(95, Math.max(45, Math.floor((width * height) / 18000)));
    const flakes: Snowflake[] = Array.from({ length: count }, () => ({
      x: Math.random() * width,
      y: Math.random() * height,
      radius: 2.5 + Math.random() * 5,
      speedY: 28 + Math.random() * 44,
      driftAmp: 10 + Math.random() * 22,
      driftFreq: 0.6 + Math.random() * 1.1,
      phase: Math.random() * Math.PI * 2,
      rotation: Math.random() * Math.PI * 2,
      rotSpeed: (Math.random() - 0.5) * 0.9,
      opacity: 0.35 + Math.random() * 0.45,
      isCrystal: Math.random() > 0.35,
    }));

    const drawCrystal = (r: number) => {
      ctx.beginPath();
      for (let i = 0; i < 3; i++) {
        const angle = (i * Math.PI) / 3;
        const dx = Math.cos(angle) * r;
        const dy = Math.sin(angle) * r;
        ctx.moveTo(-dx, -dy);
        ctx.lineTo(dx, dy);
      }
      // Small side branches on arms
      const branchLen = r * 0.35;
      const branchPos = r * 0.6;
      for (let i = 0; i < 6; i++) {
        const angle = (i * Math.PI) / 3;
        const bx = Math.cos(angle) * branchPos;
        const by = Math.sin(angle) * branchPos;
        ctx.moveTo(bx, by);
        ctx.lineTo(bx + Math.cos(angle + 0.6) * branchLen, by + Math.sin(angle + 0.6) * branchLen);
        ctx.moveTo(bx, by);
        ctx.lineTo(bx + Math.cos(angle - 0.6) * branchLen, by + Math.sin(angle - 0.6) * branchLen);
      }
      ctx.stroke();
    };

    let lastTime = performance.now();

    const frame = (now: number) => {
      const dt = Math.min(0.05, (now - lastTime) / 1000);
      lastTime = now;
      const t = now / 1000;

      ctx.clearRect(0, 0, width, height);

      for (const f of flakes) {
        f.y += f.speedY * dt;
        f.rotation += f.rotSpeed * dt;
        const drawX = f.x + Math.sin(t * f.driftFreq + f.phase) * f.driftAmp;

        if (f.y - f.radius > height + 10) {
          f.y = -f.radius - 10;
          f.x = Math.random() * width;
        }

        ctx.save();
        ctx.translate(drawX, f.y);
        ctx.rotate(f.rotation);
        if (f.isCrystal) {
          ctx.strokeStyle = `rgba(240, 249, 255, ${f.opacity})`;
          ctx.lineWidth = 1.25;
          ctx.lineCap = 'round';
          drawCrystal(f.radius);
        } else {
          ctx.fillStyle = `rgba(248, 250, 252, ${f.opacity * 0.85})`;
          ctx.beginPath();
          ctx.arc(0, 0, f.radius * 0.48, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.restore();
      }

      animId = requestAnimationFrame(frame);
    };

    animId = requestAnimationFrame(frame);

    return () => {
      cancelAnimationFrame(animId);
      window.removeEventListener('resize', resize);
    };
  }, [active]);

  if (!active) return null;

  return (
    <canvas
      ref={canvasRef}
      className="pointer-events-none fixed inset-0 z-[5] w-full h-full"
      aria-hidden="true"
    />
  );
};

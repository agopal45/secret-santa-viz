import React, { useEffect, useMemo, useRef, useState } from 'react';
import rough from 'roughjs';
import { Sparkles, X, RotateCw, Check, Hand } from 'lucide-react';
import { Participant } from '../types';
import { getDuckColor } from '../utils/graph';
import { soundFX } from '../utils/sound';
import { RubberDuckIcon } from './RubberDuckIcon';

interface SpinnerWheelModalProps {
  isOpen: boolean;
  candidates: Participant[];
  title?: string;
  onSelectWinner: (participantId: string) => void;
  onSwitchToManual: () => void;
  onClose: () => void;
}

const SLICE_CHALK_COLORS = [
  'rgba(253, 224, 71, 0.28)',
  'rgba(56, 189, 248, 0.28)',
  'rgba(251, 113, 133, 0.28)',
  'rgba(74, 222, 128, 0.28)',
  'rgba(192, 132, 252, 0.28)',
  'rgba(251, 146, 60, 0.28)',
  'rgba(45, 212, 191, 0.28)',
];

export const SpinnerWheelModal: React.FC<SpinnerWheelModalProps> = ({
  isOpen,
  candidates,
  title = 'Spin to Pick the Next Gift Giver!',
  onSelectWinner,
  onSwitchToManual,
  onClose,
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const wheelBufferRef = useRef<HTMLCanvasElement | null>(null);

  const [rotation, setRotation] = useState(0); // radians
  const [isSpinning, setIsSpinning] = useState(false);
  const [winner, setWinner] = useState<Participant | null>(null);
  const [flapperTilt, setFlapperTilt] = useState(0);

  const animRef = useRef<number | null>(null);
  const rotRef = useRef(0);

  const WHEEL_SIZE = 440;
  const CENTER = WHEEL_SIZE / 2;
  const RADIUS = 192;

  // Reset winner when opened or candidate count changes
  useEffect(() => {
    if (isOpen) {
      setWinner(null);
      setIsSpinning(false);
      setFlapperTilt(0);
    }
    return () => {
      if (animRef.current) cancelAnimationFrame(animRef.current);
    };
  }, [isOpen, candidates.length]);

  // Pre-render the hand-drawn Rough.js wheel to an offscreen buffer for smooth 60fps spinning
  useEffect(() => {
    if (!isOpen || candidates.length === 0) return;
    const buffer = document.createElement('canvas');
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    buffer.width = WHEEL_SIZE * dpr;
    buffer.height = WHEEL_SIZE * dpr;
    const ctx = buffer.getContext('2d');
    if (!ctx) return;

    ctx.scale(dpr, dpr);
    const rc = rough.canvas(buffer);
    const n = candidates.length;
    const sliceAngle = (2 * Math.PI) / n;

    // Outer double chalk ring
    rc.circle(CENTER, CENTER, RADIUS * 2 + 12, {
      stroke: 'rgba(255, 255, 255, 0.72)',
      strokeWidth: 2.5,
      roughness: 1.8,
      fill: 'rgba(10, 18, 16, 0.72)',
      fillStyle: 'solid',
    });

    for (let i = 0; i < n; i++) {
      const startAngle = i * sliceAngle;
      const endAngle = startAngle + sliceAngle;
      const color = SLICE_CHALK_COLORS[i % SLICE_CHALK_COLORS.length];

      // Draw sketchy wedge
      ctx.save();
      ctx.beginPath();
      ctx.moveTo(CENTER, CENTER);
      ctx.arc(CENTER, CENTER, RADIUS, startAngle, endAngle);
      ctx.closePath();
      ctx.fillStyle = color;
      ctx.fill();
      ctx.restore();

      // Sketchy radial divider line
      const x2 = CENTER + Math.cos(startAngle) * RADIUS;
      const y2 = CENTER + Math.sin(startAngle) * RADIUS;
      rc.line(CENTER, CENTER, x2, y2, {
        stroke: 'rgba(248, 250, 245, 0.7)',
        strokeWidth: 1.7,
        roughness: 1.2,
      });

      // Peg dot on rim
      ctx.save();
      ctx.beginPath();
      ctx.arc(x2, y2, 4, 0, Math.PI * 2);
      ctx.fillStyle = '#fde047';
      ctx.fill();
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 1;
      ctx.stroke();
      ctx.restore();

      // Name label along wedge bisector
      const midAngle = startAngle + sliceAngle / 2;
      ctx.save();
      ctx.translate(CENTER, CENTER);
      ctx.rotate(midAngle);
      ctx.textAlign = 'right';
      ctx.textBaseline = 'middle';
      const fontSize = n > 20 ? 12 : n > 12 ? 15 : n > 7 ? 18 : 21;
      ctx.font = `bold ${fontSize}px sans-serif`;
      ctx.fillStyle = '#f8faf5';
      ctx.shadowColor = 'rgba(0,0,0,0.65)';
      ctx.shadowBlur = 4;

      const label = candidates[i].name.length > 14 ? candidates[i].name.slice(0, 13) + '…' : candidates[i].name;
      ctx.fillText(label, RADIUS - 18, 0);
      ctx.restore();
    }

    // Center hub cap
    rc.circle(CENTER, CENTER, 46, {
      fill: '#fde047',
      fillStyle: 'hachure',
      fillWeight: 2,
      hachureGap: 4,
      stroke: '#ffffff',
      strokeWidth: 2.5,
      roughness: 1.5,
    });
    ctx.beginPath();
    ctx.arc(CENTER, CENTER, 15, 0, Math.PI * 2);
    ctx.fillStyle = '#182923';
    ctx.fill();
    ctx.strokeStyle = '#fef08a';
    ctx.lineWidth = 2;
    ctx.stroke();

    wheelBufferRef.current = buffer;
  }, [isOpen, candidates]);

  // Paint rotated wheel onto visible canvas
  useEffect(() => {
    if (!isOpen) return;
    const canvas = canvasRef.current;
    const buffer = wheelBufferRef.current;
    if (!canvas || !buffer) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    if (canvas.width !== WHEEL_SIZE * dpr) {
      canvas.width = WHEEL_SIZE * dpr;
      canvas.height = WHEEL_SIZE * dpr;
    }
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    ctx.save();
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.scale(dpr, dpr);
    ctx.translate(CENTER, CENTER);
    ctx.rotate(rotation);
    ctx.drawImage(buffer, -CENTER, -CENTER, WHEEL_SIZE, WHEEL_SIZE);
    ctx.restore();
  }, [isOpen, rotation, candidates]);

  const computeWinnerIndex = (angle: number, count: number) => {
    // Pointer is at top (-Math.PI / 2).
    // Segment i spans [i * slice, (i+1) * slice] in wheel coordinates.
    // Under pointer: (-Math.PI / 2 - angle) mod 2PI.
    const twoPi = Math.PI * 2;
    const pointerLocal = (((-Math.PI / 2 - angle) % twoPi) + twoPi) % twoPi;
    const sliceAngle = twoPi / count;
    return Math.floor(pointerLocal / sliceAngle) % count;
  };

  const currentPointerPerson = useMemo(() => {
    if (candidates.length === 0) return null;
    const idx = computeWinnerIndex(rotation, candidates.length);
    return candidates[idx] ?? null;
  }, [rotation, candidates]);

  const handleSpin = () => {
    if (isSpinning || candidates.length === 0) return;
    setWinner(null);
    setIsSpinning(true);

    // If only 1 candidate left, still do a fun little spin!
    const startRot = rotRef.current;
    const extraSpins = 5 + Math.random() * 3.5; // 5 to 8.5 full spins
    const randomOffset = Math.random() * Math.PI * 2;
    const totalDelta = extraSpins * Math.PI * 2 + randomOffset;
    const duration = 4200 + Math.random() * 700;
    const startTime = performance.now();

    const n = candidates.length;
    const sliceAngle = (2 * Math.PI) / n;
    let lastPegIndex = Math.floor(((-Math.PI / 2 - startRot) % (Math.PI * 2) + Math.PI * 2) / sliceAngle);

    const easeOutQuart = (t: number) => 1 - Math.pow(1 - t, 4);

    const frame = (now: number) => {
      const elapsed = now - startTime;
      const t = Math.min(1, elapsed / duration);
      const eased = easeOutQuart(t);
      const nextRot = startRot + totalDelta * eased;

      rotRef.current = nextRot;
      setRotation(nextRot);

      // Detect peg crossing for sound + pointer bounce
      const twoPi = Math.PI * 2;
      const pointerLocal = (((-Math.PI / 2 - nextRot) % twoPi) + twoPi) % twoPi;
      const pegIdx = Math.floor(pointerLocal / sliceAngle);
      if (pegIdx !== lastPegIndex) {
        lastPegIndex = pegIdx;
        const speedRatio = 1 - t;
        soundFX.playTick(0.85 + speedRatio * 0.45);
        setFlapperTilt(-26 - speedRatio * 14);
        setTimeout(() => setFlapperTilt(0), 65);
      }

      if (t < 1) {
        animRef.current = requestAnimationFrame(frame);
      } else {
        setIsSpinning(false);
        setFlapperTilt(0);
        const winIdx = computeWinnerIndex(nextRot, candidates.length);
        const winPerson = candidates[winIdx] ?? candidates[0];
        setWinner(winPerson);
        soundFX.playWheelWin();
      }
    };

    animRef.current = requestAnimationFrame(frame);
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm p-4">
      <div className="chalk-panel relative w-full max-w-2xl p-5 md:p-7 flex flex-col items-center gap-4">
        {/* Close button */}
        <button
          type="button"
          onClick={onClose}
          disabled={isSpinning}
          className="chalk-btn p-2 absolute top-4 right-4"
          title="Close wheel"
        >
          <X size={18} />
        </button>

        <div className="text-center">
          <h2 className="text-2xl md:text-3xl font-bold text-yellow-200">
            {title}
          </h2>
          <p className="text-sm md:text-base text-white/70">
            {candidates.length} {candidates.length === 1 ? 'person' : 'people'} left to give a gift
          </p>
        </div>

        {/* Wheel Container */}
        <div className="relative flex items-center justify-center my-1">
          {/* Chalkboard Pointer Flapper at top */}
          <div
            className="absolute -top-4 left-1/2 -translate-x-1/2 z-20 origin-top transition-transform duration-75"
            style={{ transform: `translateX(-50%) rotate(${flapperTilt}deg)` }}
          >
            <svg width="38" height="44" viewBox="0 0 38 44">
              <path
                d="M19 42 L5 10 C3 4, 9 2, 19 2 C29 2, 35 4, 33 10 Z"
                fill="#fb7185"
                stroke="#fff1f2"
                strokeWidth="2.5"
                strokeLinejoin="round"
              />
              <circle cx="19" cy="11" r="4" fill="#fff1f2" />
            </svg>
          </div>

          <canvas
            ref={canvasRef}
            onClick={handleSpin}
            className={`w-[320px] h-[320px] sm:w-[400px] sm:h-[400px] ${
              isSpinning ? 'cursor-wait' : 'cursor-pointer'
            }`}
          />
        </div>

        {/* Live indicator or Winner banner */}
        <div className="min-h-[68px] flex items-center justify-center w-full">
          {winner ? (
            <div className="flex flex-wrap items-center justify-center gap-3 rounded-2xl border-2 border-yellow-300/80 bg-yellow-400/15 px-5 py-2.5">
              <RubberDuckIcon shape={winner.duckShape} colorId={winner.duckColorId} size={46} />
              <div className="text-left">
                <div className="text-xs uppercase tracking-wider text-yellow-200/80">Picked by the wheel!</div>
                <div className="text-2xl font-bold" style={{ color: getDuckColor(winner.duckColorId).fill }}>
                  {winner.name}
                </div>
              </div>
              <button
                type="button"
                onClick={() => onSelectWinner(winner.id)}
                className="chalk-btn chalk-btn-mint px-4 py-2 text-lg font-bold ml-2"
              >
                <Check size={18} />
                Start with {winner.name}!
              </button>
            </div>
          ) : (
            <div className="text-lg text-white/80 flex items-center gap-2">
              {isSpinning && currentPointerPerson ? (
                <>
                  <Sparkles size={18} className="text-yellow-300" />
                  <span>Passing: <strong className="text-yellow-200">{currentPointerPerson.name}</strong></span>
                </>
              ) : (
                <span>Click the wheel or press Spin below!</span>
              )}
            </div>
          )}
        </div>

        {/* Action buttons */}
        <div className="flex flex-wrap items-center justify-center gap-3 w-full">
          <button
            type="button"
            onClick={handleSpin}
            disabled={isSpinning || candidates.length === 0}
            className="chalk-btn chalk-btn-primary px-6 py-2.5 text-xl font-bold"
          >
            <RotateCw size={20} />
            {winner ? 'Spin Again' : isSpinning ? 'Spinning...' : 'Spin the Wheel!'}
          </button>

          <button
            type="button"
            onClick={onSwitchToManual}
            disabled={isSpinning}
            className="chalk-btn px-4 py-2.5 text-base"
          >
            <Hand size={17} />
            Pick Manually Instead
          </button>
        </div>
      </div>
    </div>
  );
};

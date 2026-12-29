import { useRef, useState } from 'react';

interface VirtualJoystickProps {
  joystickRef: React.MutableRefObject<{ x: number; y: number }>;
  visible: boolean;
}

export function VirtualJoystick({ joystickRef, visible }: VirtualJoystickProps) {
  const padRef = useRef<HTMLDivElement>(null);
  const [knob, setKnob] = useState({ x: 0, y: 0 });
  const activePointerRef = useRef<number | null>(null);

  if (!visible) return null;

  const updateFromPoint = (clientX: number, clientY: number) => {
    const el = padRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const cx = rect.left + rect.width / 2;
    const cy = rect.top + rect.height / 2;
    const maxR = rect.width * 0.36;
    let dx = clientX - cx;
    let dy = clientY - cy;
    const dist = Math.hypot(dx, dy);
    if (dist > maxR) {
      dx = (dx / dist) * maxR;
      dy = (dy / dist) * maxR;
    }
    setKnob({ x: dx, y: dy });
    joystickRef.current = {
      x: dx / maxR,
      y: -dy / maxR, // up on pad = forward (+1)
    };
  };

  const reset = () => {
    activePointerRef.current = null;
    setKnob({ x: 0, y: 0 });
    joystickRef.current = { x: 0, y: 0 };
  };

  return (
    <div
      ref={padRef}
      aria-label="Virtual movement joystick"
      onPointerDown={(e) => {
        e.currentTarget.setPointerCapture(e.pointerId);
        activePointerRef.current = e.pointerId;
        updateFromPoint(e.clientX, e.clientY);
      }}
      onPointerMove={(e) => {
        if (activePointerRef.current !== e.pointerId) return;
        updateFromPoint(e.clientX, e.clientY);
      }}
      onPointerUp={reset}
      onPointerCancel={reset}
      className="fixed bottom-24 left-4 z-20 md:hidden w-24 h-24 rounded-full bg-[#12100e]/75 border border-[#c89f54]/45 flex items-center justify-center touch-none"
    >
      <div
        className="w-10 h-10 rounded-full bg-[#d4af5f]/90 border border-[#12100e] shadow-md pointer-events-none"
        style={{
          transform: `translate(${knob.x}px, ${knob.y}px)`,
        }}
      />
    </div>
  );
}

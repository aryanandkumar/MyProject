import { useRef, useState } from 'react';
import { executeInteraction } from '../../game/interaction/WorldInteractables';
import type { TouchLookDelta } from '../../game/player/FirstPersonController';
import { audioEngine } from '../../systems/audio/AudioEngine';
import { useGameStore } from '../../systems/progression/gameStore';

interface MobileControlsProps {
  touchInputRef: React.MutableRefObject<{
    moveX: number;
    moveY: number;
    sprint: boolean;
    crouch: boolean;
  }>;
  touchLookRef: React.MutableRefObject<TouchLookDelta>;
}

export function MobileControls({ touchInputRef, touchLookRef }: MobileControlsProps) {
  const toggleFlashlight = useGameStore((s) => s.toggleFlashlight);
  const isFlashlightOn = useGameStore((s) => s.isFlashlightOn);
  const activePrompt = useGameStore((s) => s.activePrompt);

  const [stickOffset, setStickOffset] = useState({ x: 0, y: 0 });
  const [sprintActive, setSprintActive] = useState(false);
  const [crouchActive, setCrouchActive] = useState(false);

  const joystickOriginRef = useRef<{ x: number; y: number } | null>(null);
  const lookLastRef = useRef<{ x: number; y: number } | null>(null);

  const maxRadius = 42;

  const handleStickPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    e.stopPropagation();
    e.currentTarget.setPointerCapture(e.pointerId);
    const rect = e.currentTarget.getBoundingClientRect();
    joystickOriginRef.current = {
      x: rect.left + rect.width / 2,
      y: rect.top + rect.height / 2,
    };
  };

  const handleStickPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!joystickOriginRef.current) return;
    const dx = e.clientX - joystickOriginRef.current.x;
    const dy = e.clientY - joystickOriginRef.current.y;
    const dist = Math.hypot(dx, dy);
    const clamped = Math.min(dist, maxRadius);
    const angle = Math.atan2(dy, dx);
    const nx = dist > 0 ? Math.cos(angle) * clamped : 0;
    const ny = dist > 0 ? Math.sin(angle) * clamped : 0;

    setStickOffset({ x: nx, y: ny });
    touchInputRef.current.moveX = nx / maxRadius;
    touchInputRef.current.moveY = -ny / maxRadius;
  };

  const handleStickPointerUp = () => {
    joystickOriginRef.current = null;
    setStickOffset({ x: 0, y: 0 });
    touchInputRef.current.moveX = 0;
    touchInputRef.current.moveY = 0;
  };

  const handleLookPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    e.currentTarget.setPointerCapture(e.pointerId);
    lookLastRef.current = { x: e.clientX, y: e.clientY };
  };

  const handleLookPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!lookLastRef.current) return;
    touchLookRef.current.dx += e.clientX - lookLastRef.current.x;
    touchLookRef.current.dy += e.clientY - lookLastRef.current.y;
    lookLastRef.current = { x: e.clientX, y: e.clientY };
  };

  const handleLookPointerUp = () => {
    lookLastRef.current = null;
  };

  const toggleSprint = () => {
    const next = !sprintActive;
    setSprintActive(next);
    touchInputRef.current.sprint = next;
  };

  const toggleCrouch = () => {
    const next = !crouchActive;
    setCrouchActive(next);
    touchInputRef.current.crouch = next;
  };

  return (
    <div className="pointer-events-none fixed inset-0 z-15" data-testid="mobile-controls">
      {/* Right half drag-to-look surface */}
      <div
        className="pointer-events-auto absolute top-14 right-0 bottom-28 left-1/2 touch-none"
        onPointerDown={handleLookPointerDown}
        onPointerMove={handleLookPointerMove}
        onPointerUp={handleLookPointerUp}
        onPointerCancel={handleLookPointerUp}
        aria-label="Touch look area"
      />

      {/* Left virtual joystick */}
      <div
        className="pointer-events-auto absolute bottom-16 left-6 flex h-28 w-28 touch-none items-center justify-center rounded-full border border-stone-600/60 bg-black/45"
        onPointerDown={handleStickPointerDown}
        onPointerMove={handleStickPointerMove}
        onPointerUp={handleStickPointerUp}
        onPointerCancel={handleStickPointerUp}
        data-testid="mobile-joystick"
      >
        <div
          className="h-11 w-11 rounded-full border border-stone-400/80 bg-stone-200/25"
          style={{
            transform: `translate(${stickOffset.x}px, ${stickOffset.y}px)`,
          }}
        />
      </div>

      {/* Right action buttons */}
      <div className="pointer-events-auto absolute right-5 bottom-20 flex flex-col gap-2">
        {activePrompt && (
          <button
            type="button"
            onClick={() => executeInteraction(activePrompt.id)}
            data-testid="mobile-interact-btn"
            className="h-11 rounded border border-[#b91c1c] bg-[#8b1e24]/80 px-3.5 text-xs font-bold uppercase tracking-wider text-white shadow-lg"
          >
            Interact
          </button>
        )}
        <button
          type="button"
          onClick={() => {
            toggleFlashlight();
            audioEngine.playFlashlightToggle();
          }}
          data-testid="mobile-flashlight-btn"
          className={`h-11 rounded border px-3.5 text-xs font-semibold uppercase tracking-wider ${
            isFlashlightOn
              ? 'border-amber-400/70 bg-amber-950/60 text-amber-200'
              : 'border-stone-600 bg-black/65 text-stone-300'
          }`}
        >
          Light
        </button>
        <button
          type="button"
          onClick={toggleSprint}
          data-testid="mobile-sprint-btn"
          className={`h-11 rounded border px-3.5 text-xs font-semibold uppercase tracking-wider ${
            sprintActive
              ? 'border-[#b91c1c] bg-[#8b1e24]/60 text-white'
              : 'border-stone-600 bg-black/65 text-stone-300'
          }`}
        >
          Sprint
        </button>
        <button
          type="button"
          onClick={toggleCrouch}
          data-testid="mobile-crouch-btn"
          className={`h-11 rounded border px-3.5 text-xs font-semibold uppercase tracking-wider ${
            crouchActive
              ? 'border-amber-500/70 bg-amber-950/60 text-amber-200'
              : 'border-stone-600 bg-black/65 text-stone-300'
          }`}
        >
          Crouch
        </button>
      </div>
    </div>
  );
}

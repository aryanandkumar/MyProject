import { MANSION_DOORS } from '../../game/environment/MansionData';
import { useGameStore } from '../../systems/progression/gameStore';

/**
 * Clean 2D SVG floorplan showing all 6 interconnected mansion areas,
 * door lock states (green=open, amber=unlocked, red=locked),
 * and the player's live position & facing arrow.
 *
 * World coordinates mapped:
 * X in [-16, 13] -> SVG X [0..145]
 * Z in [-66, 9]  -> SVG Y [0..150] (North = top)
 */
function toSvgX(worldX: number): number {
  return ((worldX + 16) / 29) * 145;
}

function toSvgY(worldZ: number): number {
  return ((worldZ + 66) / 75) * 150;
}

export function MansionMinimap() {
  const playerPosition = useGameStore((s) => s.playerPosition);
  const playerYaw = useGameStore((s) => s.playerYaw);
  const openDoorIds = useGameStore((s) => s.openDoorIds);
  const unlockedDoorIds = useGameStore((s) => s.unlockedDoorIds);

  const px = toSvgX(playerPosition.x);
  const py = toSvgY(playerPosition.z);
  const deg = (-playerYaw * 180) / Math.PI;

  const rooms = [
    { id: 'exit', x1: -1.6, z1: -65, x2: 1.6, z2: -60, fill: '#173828', label: 'EXIT' },
    { id: 'base', x1: -7, z1: -60, x2: 7, z2: -46, fill: '#1b2026', label: 'Basement' },
    { id: 'lab', x1: -8, z1: -46, x2: 8, z2: -34, fill: '#172926', label: 'Lab' },
    { id: 'ramp', x1: -2, z1: -34, x2: 2, z2: -28, fill: '#22262b', label: '' },
    { id: 'corr', x1: -3, z1: -28, x2: 3, z2: -8, fill: '#25211e', label: 'Corridor' },
    { id: 'lib', x1: -15, z1: -23, x2: -3, z2: -11, fill: '#27201b', label: 'Library' },
    { id: 'sto', x1: 3, z1: -22, x2: 12, z2: -12, fill: '#242320', label: 'Storage' },
    { id: 'hall', x1: -7, z1: -8, x2: 7, z2: 8, fill: '#2a221c', label: 'Hall' },
  ];

  return (
    <div
      className="hidden sm:block rounded-md border border-stone-700/80 bg-[#0b0d10]/85 p-2 shadow-lg backdrop-blur-sm"
      data-testid="hud-minimap"
    >
      <div className="mb-1 flex items-center justify-between text-[9px] font-semibold uppercase tracking-[0.18em] text-stone-400">
        <span>Manor Map</span>
        <span className="text-emerald-400">N ↑</span>
      </div>
      <svg width="145" height="150" viewBox="0 0 145 150" className="block">
        {rooms.map((r) => {
          const x = toSvgX(r.x1);
          const y = toSvgY(r.z1);
          const w = toSvgX(r.x2) - x;
          const h = toSvgY(r.z2) - y;
          return (
            <g key={r.id}>
              <rect
                x={x}
                y={y}
                width={w}
                height={h}
                fill={r.fill}
                stroke="#4b5563"
                strokeWidth="0.9"
              />
              {r.label && (
                <text
                  x={x + w / 2}
                  y={y + h / 2 + 2}
                  textAnchor="middle"
                  fontSize="6.5"
                  fill="#9ca3af"
                  fontFamily="ui-sans-serif, system-ui, sans-serif"
                >
                  {r.label}
                </text>
              )}
            </g>
          );
        })}

        {/* Doors color-coded */}
        {MANSION_DOORS.map((door) => {
          const isOpen = openDoorIds.includes(door.id);
          const isUnlocked = unlockedDoorIds.includes(door.id) || !door.locked;
          const color = isOpen ? '#34d399' : isUnlocked ? '#f59e0b' : '#ef4444';
          const cx = toSvgX(door.position.x);
          const cy = toSvgY(door.position.z);
          return (
            <circle
              key={door.id}
              cx={cx}
              cy={cy}
              r="2.6"
              fill={color}
              stroke="#0b0d10"
              strokeWidth="0.8"
            />
          );
        })}

        {/* Player arrow */}
        <g transform={`translate(${px}, ${py}) rotate(${deg})`}>
          <polygon points="0,-5 3.6,4 0,2 -3.6,4" fill="#f8fafc" stroke="#dc2626" strokeWidth="0.8" />
        </g>
      </svg>
    </div>
  );
}

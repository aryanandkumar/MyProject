import { useState } from 'react';
import { FLASHLIGHT_CONFIG } from '../../config/gameConfig';
import { audioEngine } from '../../systems/audio/AudioEngine';
import { useGameStore } from '../../systems/progression/gameStore';
import type { InventoryItem } from '../../types/game';

export function InventoryModal() {
  const inventory = useGameStore((s) => s.inventory);
  const battery = useGameStore((s) => s.battery);
  const closeInventory = useGameStore((s) => s.closeInventory);
  const consumeItem = useGameStore((s) => s.consumeItem);
  const rechargeBattery = useGameStore((s) => s.rechargeBattery);
  const setStatusBanner = useGameStore((s) => s.setStatusBanner);

  const [selectedId, setSelectedId] = useState<string | null>(
    inventory[0]?.id ?? null
  );

  const selected: InventoryItem | undefined =
    inventory.find((i) => i.id === selectedId) ?? inventory[0];

  const handleUseBattery = () => {
    if (battery >= FLASHLIGHT_CONFIG.maxBattery) {
      setStatusBanner('Flashlight battery is already full.');
      return;
    }
    if (consumeItem('battery_cell')) {
      rechargeBattery(FLASHLIGHT_CONFIG.rechargePerBatteryItem);
      audioEngine.playPickup();
      setStatusBanner('Flashlight recharged (+45%).');
    }
  };

  return (
    <div
      className="fixed inset-0 z-30 flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-label="Inventory"
      data-testid="inventory-modal"
    >
      <div className="w-full max-w-2xl border border-stone-700/80 bg-[#101114] p-6 shadow-2xl">
        <div className="flex items-center justify-between border-b border-stone-800 pb-4">
          <div>
            <p className="text-[11px] uppercase tracking-[0.28em] text-[#b91c1c]">
              Personal Belongings &amp; Clues
            </p>
            <h2 className="mt-1 text-xl font-bold uppercase tracking-[0.2em] text-stone-100">
              Inventory
            </h2>
          </div>
          <button
            type="button"
            onClick={() => {
              audioEngine.playUiClick();
              closeInventory();
            }}
            data-testid="inventory-close"
            className="cursor-pointer border border-stone-700 px-3 py-1 text-xs uppercase tracking-widest text-stone-300 hover:border-[#8b1e24]"
          >
            Close [I]
          </button>
        </div>

        <div className="mt-5 grid gap-5 sm:grid-cols-2">
          {/* Item List */}
          <div className="flex max-h-72 flex-col gap-2 overflow-y-auto pr-1">
            {inventory.map((item) => {
              const active = selected?.id === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => {
                    audioEngine.playUiClick();
                    setSelectedId(item.id);
                  }}
                  data-testid={`inv-item-${item.id}`}
                  className={`flex cursor-pointer items-center justify-between border px-3.5 py-2.5 text-left transition ${
                    active
                      ? 'border-[#b91c1c] bg-[#8b1e24]/25 text-white'
                      : 'border-stone-800 bg-[#0b0c0e] text-stone-300 hover:border-stone-600'
                  }`}
                >
                  <div>
                    <p className="text-sm font-medium">{item.name}</p>
                    <p className="text-[10px] uppercase tracking-wider text-stone-500">
                      {item.category}
                    </p>
                  </div>
                  {item.quantity > 1 && (
                    <span className="font-mono text-xs text-stone-400">x{item.quantity}</span>
                  )}
                </button>
              );
            })}
          </div>

          {/* Inspection Panel */}
          <div className="flex flex-col justify-between border border-stone-800 bg-[#0b0c0e] p-4">
            {selected ? (
              <div>
                <span className="inline-block border border-stone-700 px-2 py-0.5 text-[10px] uppercase tracking-widest text-stone-400">
                  {selected.category}
                </span>
                <h3 className="mt-3 text-lg font-semibold text-stone-100">
                  {selected.name}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-stone-400">
                  {selected.description}
                </p>
              </div>
            ) : (
              <p className="text-sm text-stone-500">Select an item to inspect.</p>
            )}

            {selected?.id === 'battery_cell' && (
              <button
                type="button"
                onClick={handleUseBattery}
                data-testid="inv-use-battery"
                className="mt-4 cursor-pointer border border-emerald-700 bg-emerald-950/60 px-4 py-2 text-xs font-semibold uppercase tracking-widest text-emerald-200 hover:bg-emerald-900/60"
              >
                Insert Into Flashlight (+45%)
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

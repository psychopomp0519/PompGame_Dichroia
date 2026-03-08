import { useState } from 'react';
import { useUIStore } from '../../stores/useUIStore';
import { useResourceStore } from '../../stores/useResourceStore';
import { BUILDING_DEFINITIONS } from '../../constants/buildings';
import { BuildingTier, type BuildingDefinition } from '../../types/building';
import { ResourceType } from '../../types/resource';

const RESOURCE_NAMES: Record<ResourceType, string> = {
  [ResourceType.WOOD]: 'Wood',
  [ResourceType.STONE]: 'Stone',
  [ResourceType.LEAF]: 'Leaf',
  [ResourceType.VINE]: 'Vine',
  [ResourceType.TWIG]: 'Twig',
  [ResourceType.LIGHT_FRUIT]: 'Light Fruit',
  [ResourceType.COOKED_FRUIT]: 'Cooked Fruit',
  [ResourceType.DARK_SHARD]: 'Dark Shard',
  [ResourceType.IRON_ORE]: 'Iron Ore',
  [ResourceType.IRON_INGOT]: 'Iron Ingot',
  [ResourceType.CLOTH]: 'Cloth',
  [ResourceType.LEATHER]: 'Leather',
};

const TIER_LABELS: Record<number, string> = {
  1: 'T1',
  2: 'T2',
  3: 'T3',
  4: 'T4',
};

function BuildingCard({ def }: { def: BuildingDefinition }) {
  const resources = useResourceStore((s) => s.resources);
  const hasResources = useResourceStore((s) => s.hasResources);
  const startPlacing = useUIStore((s) => s.startPlacing);

  // Skip buildings with no recipe (e.g. recruitment_center placed by tutorial)
  if (def.recipe.length === 0) return null;

  const canAfford = hasResources(def.recipe);

  return (
    <button
      onClick={() => canAfford && startPlacing(def.id)}
      disabled={!canAfford}
      className={`w-full text-left rounded-lg border transition-all duration-200 ${
        canAfford
          ? 'border-indigo-500/30 bg-gray-800/50 hover:bg-gray-750/60 hover:border-indigo-400/50 hover:shadow-md hover:shadow-indigo-900/20 cursor-pointer hover:scale-[1.01] active:scale-[0.99]'
          : 'border-gray-700/25 bg-gray-900/30 opacity-50 cursor-not-allowed'
      }`}
    >
      <div className="px-3 py-2.5">
        <div className="flex items-start justify-between gap-2">
          <div className="font-bold text-[12px] text-white leading-tight">{def.name}</div>
          {(def.size.width > 1 || def.size.height > 1) && (
            <span className="text-[9px] text-gray-500 bg-gray-800/60 px-1.5 py-0.5 rounded flex-shrink-0">
              {def.size.width}x{def.size.height}
            </span>
          )}
        </div>
        <div className="text-[10px] text-gray-400 mt-0.5 leading-snug">{def.description}</div>

        {/* Cost badges */}
        <div className="flex gap-1.5 mt-2 flex-wrap">
          {def.recipe.map((req) => {
            const has = resources[req.resource] >= req.amount;
            return (
              <span
                key={req.resource}
                className={`text-[10px] px-1.5 py-0.5 rounded-md font-medium border ${
                  has
                    ? 'text-emerald-300 bg-emerald-950/40 border-emerald-700/30'
                    : 'text-red-300 bg-red-950/40 border-red-700/30'
                }`}
              >
                {RESOURCE_NAMES[req.resource]} {resources[req.resource]}/{req.amount}
              </span>
            );
          })}
        </div>

        {/* Bonus indicators */}
        {(def.populationBonus > 0 || def.storageBonus > 0) && (
          <div className="flex gap-2 mt-1.5">
            {def.populationBonus > 0 && (
              <span className="text-[10px] text-sky-300 flex items-center gap-0.5">
                <svg width="10" height="10" viewBox="0 0 10 10" fill="currentColor" className="opacity-70">
                  <circle cx="5" cy="3" r="2" />
                  <path d="M1 9a4 4 0 018 0z" />
                </svg>
                +{def.populationBonus}
              </span>
            )}
            {def.storageBonus > 0 && (
              <span className="text-[10px] text-amber-300 flex items-center gap-0.5">
                <svg width="10" height="10" viewBox="0 0 10 10" fill="currentColor" className="opacity-70">
                  <rect x="1" y="3" width="8" height="6" rx="1" />
                  <path d="M3 3V2a2 2 0 014 0v1" fill="none" stroke="currentColor" strokeWidth="1" />
                </svg>
                +{def.storageBonus}
              </span>
            )}
          </div>
        )}
      </div>
    </button>
  );
}

export function BuildMenu() {
  const buildMenuOpen = useUIStore((s) => s.buildMenuOpen);
  const closeBuildMenu = useUIStore((s) => s.closeBuildMenu);
  const [selectedTier, setSelectedTier] = useState<BuildingTier>(BuildingTier.T1);

  if (!buildMenuOpen) return null;

  const allDefs = Object.values(BUILDING_DEFINITIONS);
  const tiers = [...new Set(allDefs.map((d) => d.tier))].sort((a, b) => a - b);
  const filtered = allDefs.filter((d) => d.tier === selectedTier);

  return (
    <div
      className="absolute left-3 bottom-14 z-20 w-64 rounded-xl border border-purple-500/15 bg-gray-950/88 backdrop-blur-sm shadow-xl shadow-black/30"
      style={{ animation: 'slideInUp 0.25s ease-out' }}
    >
      {/* Header */}
      <div className="flex justify-between items-center px-4 pt-3.5 pb-2">
        <h3 className="text-sm font-bold text-transparent bg-clip-text bg-gradient-to-r from-amber-300 to-yellow-500 tracking-wide">
          건설
        </h3>
        <button
          onClick={closeBuildMenu}
          className="text-gray-500 hover:text-white hover:bg-gray-700/60 rounded-full w-6 h-6 flex items-center justify-center transition-all duration-200 hover:ring-1 hover:ring-gray-500/50"
        >
          <svg width="10" height="10" viewBox="0 0 12 12" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
            <path d="M2 2l8 8M10 2l-8 8" />
          </svg>
        </button>
      </div>

      {/* Tier tabs */}
      <div className="flex gap-1 px-4 mb-2">
        {tiers.map((tier) => (
          <button
            key={tier}
            onClick={() => setSelectedTier(tier)}
            className={`px-3 py-1 text-[11px] font-bold rounded-full transition-all duration-200 ${
              selectedTier === tier
                ? 'bg-indigo-600/70 text-indigo-100 shadow-sm shadow-indigo-900/30 ring-1 ring-indigo-500/40'
                : 'bg-gray-800/50 text-gray-500 hover:text-gray-300 hover:bg-gray-700/50'
            }`}
          >
            {TIER_LABELS[tier] ?? `T${tier}`}
          </button>
        ))}
      </div>

      {/* Building list */}
      <div className="flex flex-col gap-1.5 max-h-72 overflow-y-auto game-scrollbar px-3 pb-3">
        {filtered.map((def) => (
          <BuildingCard key={def.id} def={def} />
        ))}
      </div>
    </div>
  );
}

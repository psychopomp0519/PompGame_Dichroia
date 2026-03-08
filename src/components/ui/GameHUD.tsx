import { useState } from 'react';
import { useUIStore } from '../../stores/useUIStore';
import { useResourceStore } from '../../stores/useResourceStore';
import { useGameStore } from '../../stores/useGameStore';
import { ResourceType } from '../../types/resource';
import { TimeOfDay } from '../../types/game';
import { BuildMenu } from './BuildMenu';

const DISPLAY_RESOURCES: { type: ResourceType; label: string; color: string }[] = [
  { type: ResourceType.TWIG, label: '가지', color: 'bg-amber-600' },
  { type: ResourceType.WOOD, label: '나무', color: 'bg-yellow-800' },
  { type: ResourceType.STONE, label: '돌', color: 'bg-gray-400' },
  { type: ResourceType.LEAF, label: '잎', color: 'bg-green-500' },
  { type: ResourceType.LIGHT_FRUIT, label: '열매', color: 'bg-pink-400' },
  { type: ResourceType.COOKED_FRUIT, label: '식량', color: 'bg-orange-400' },
  { type: ResourceType.DARK_SHARD, label: '파편', color: 'bg-purple-400' },
];

const TIME_STYLE: Record<TimeOfDay, { label: string; bg: string; text: string }> = {
  [TimeOfDay.DAY]: { label: 'DAY', bg: 'bg-amber-500/20 border-amber-400/40', text: 'text-amber-300' },
  [TimeOfDay.DUSK]: { label: 'DUSK', bg: 'bg-orange-500/20 border-orange-400/40', text: 'text-orange-300' },
  [TimeOfDay.NIGHT]: { label: 'NIGHT', bg: 'bg-purple-500/20 border-purple-400/40', text: 'text-purple-300' },
};

export function GameHUD({ onReturnToMenu, onSave }: { onReturnToMenu: () => void; onSave: () => Promise<void> }) {
  const [saving, setSaving] = useState(false);

  const handleSave = async () => {
    if (saving) return;
    setSaving(true);
    try {
      await onSave();
    } finally {
      setSaving(false);
    }
  };
  const toggleBuildMenu = useUIStore((s) => s.toggleBuildMenu);
  const placingBuildingId = useUIStore((s) => s.placingBuildingId);
  const cancelPlacing = useUIStore((s) => s.cancelPlacing);
  const resources = useResourceStore((s) => s.resources);
  const capacity = useResourceStore((s) => s.getCapacity());

  const dayCount = useGameStore((s) => s.dayCount);
  const timeOfDay = useGameStore((s) => s.timeOfDay);
  const isPaused = useGameStore((s) => s.isPaused);
  const togglePause = useGameStore((s) => s.togglePause);
  const population = useGameStore((s) => s.population);
  const maxPopulation = useGameStore((s) => s.maxPopulation);

  const timeStyle = TIME_STYLE[timeOfDay];

  return (
    <>
      {/* Top header bar */}
      <div
        className="absolute top-0 left-2 right-2 z-10 flex items-center gap-2 px-4 py-2 bg-gray-950/75 backdrop-blur-md border border-gray-700/30 border-t-0 rounded-b-xl"
        style={{ animation: 'fadeIn 0.4s ease-out' }}
      >
        {/* Day counter */}
        <div className="flex items-center gap-1.5 px-2.5 py-1 bg-indigo-500/10 border border-indigo-400/25 rounded-lg mr-1">
          <span className="text-indigo-300 text-[10px] font-medium tracking-wider uppercase">Day</span>
          <span className="text-white text-sm font-bold tabular-nums">{dayCount}</span>
        </div>

        {/* Time of day badge */}
        <div className={`px-2 py-0.5 rounded-md border text-[10px] font-bold tracking-widest ${timeStyle.bg} ${timeStyle.text}`}>
          {timeStyle.label}
        </div>

        {/* Divider */}
        <div className="w-px h-5 bg-gray-600/40 mx-0.5" />

        {/* Population */}
        <div className="flex items-center gap-1.5 px-2 py-0.5">
          <svg className="w-3.5 h-3.5 text-indigo-300" viewBox="0 0 20 20" fill="currentColor">
            <path d="M10 9a3 3 0 100-6 3 3 0 000 6zm-7 9a7 7 0 1114 0H3z" />
          </svg>
          <span className="text-white text-xs font-bold tabular-nums">{population}</span>
          <span className="text-gray-500 text-xs">/</span>
          <span className="text-gray-400 text-xs tabular-nums">{maxPopulation}</span>
        </div>

        {/* Divider */}
        <div className="w-px h-5 bg-gray-600/40 mx-0.5" />

        {/* Resources */}
        <div className="flex items-center gap-2.5 flex-wrap">
          {DISPLAY_RESOURCES.map(({ type, label, color }) => (
            <div key={type} className="flex items-center gap-1 group">
              <span className={`inline-block w-2 h-2 rounded-full ${color} shadow-sm`} />
              <span className="text-gray-400 text-[10px] group-hover:text-gray-200 transition-colors">{label}</span>
              <span className="text-white text-xs font-bold tabular-nums">{resources[type]}</span>
              <span className="text-gray-600 text-[10px] tabular-nums">/{capacity}</span>
            </div>
          ))}
        </div>

        {/* Spacer */}
        <div className="flex-1" />

        {/* Action buttons */}
        <div className="flex items-center gap-1.5">
          {/* Pause button */}
          <button
            onClick={togglePause}
            className={`px-2.5 py-1 text-xs font-bold rounded-lg border transition-all duration-200 ${
              isPaused
                ? 'bg-amber-500/20 text-amber-200 border-amber-400/40 hover:bg-amber-500/30 shadow-sm shadow-amber-500/10'
                : 'bg-gray-800/60 text-gray-300 border-gray-600/30 hover:bg-gray-700/60 hover:text-white'
            }`}
          >
            {isPaused ? '\u25B6 재개' : '\u23F8 일시정지'}
          </button>

          {/* Build button */}
          <button
            onClick={toggleBuildMenu}
            className="px-2.5 py-1 bg-indigo-600/30 hover:bg-indigo-500/40 text-indigo-200 hover:text-white text-xs font-bold rounded-lg border border-indigo-400/30 transition-all duration-200"
          >
            건설
          </button>

          {/* Save button */}
          <button
            onClick={handleSave}
            disabled={saving}
            className="px-2.5 py-1 bg-emerald-600/25 hover:bg-emerald-500/35 text-emerald-200 hover:text-white text-xs font-bold rounded-lg border border-emerald-400/30 transition-all duration-200 disabled:opacity-40 disabled:cursor-not-allowed"
          >
            {saving ? '저장중...' : '저장'}
          </button>

          {/* Menu button */}
          <button
            onClick={onReturnToMenu}
            className="px-2.5 py-1 bg-gray-800/60 hover:bg-gray-700/60 text-gray-400 hover:text-white text-xs font-bold rounded-lg border border-gray-600/30 transition-all duration-200"
          >
            메뉴
          </button>
        </div>
      </div>

      {/* Placement mode indicator */}
      {placingBuildingId && (
        <div
          className="absolute top-14 left-1/2 -translate-x-1/2 z-20 bg-amber-950/90 backdrop-blur-sm border border-amber-400/50 rounded-xl px-5 py-2.5 text-sm text-amber-100 shadow-lg shadow-amber-900/30"
          style={{ animation: 'fadeInUp 0.3s ease-out' }}
        >
          <span className="mr-2 text-amber-300">{'\u25C6'}</span>
          타일을 클릭하여 건물을 배치하세요
          <span className="mx-2 text-amber-600">|</span>
          <button
            onClick={cancelPlacing}
            className="text-amber-300 hover:text-white font-semibold transition-colors"
          >
            취소 (ESC)
          </button>
        </div>
      )}

      <BuildMenu />
    </>
  );
}

import { useGameStore } from '../../stores/useGameStore';
import { useUnitStore } from '../../stores/useUnitStore';
import { useBuildingStore } from '../../stores/useBuildingStore';

interface VictoryScreenProps {
  onReturnToMenu: () => void;
}

export function VictoryScreen({ onReturnToMenu }: VictoryScreenProps) {
  const isVictory = useGameStore((s) => s.isVictory);
  const dayCount = useGameStore((s) => s.dayCount);
  const units = useUnitStore((s) => s.units);
  const buildings = useBuildingStore((s) => s.buildings);

  if (!isVictory) return null;

  const totalUnits = units.size;
  const totalBuildings = buildings.size;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center">
      {/* Backdrop with radial glow */}
      <div className="absolute inset-0 bg-black/85" />
      <div
        className="absolute inset-0 opacity-30"
        style={{
          background: 'radial-gradient(ellipse at center, rgba(234, 179, 8, 0.3) 0%, transparent 70%)',
        }}
      />

      {/* Floating decorative particles */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div
          className="absolute w-2 h-2 rounded-full bg-yellow-400/30"
          style={{ top: '20%', left: '25%', animation: 'float 4s ease-in-out infinite' }}
        />
        <div
          className="absolute w-1.5 h-1.5 rounded-full bg-amber-400/20"
          style={{ top: '35%', right: '30%', animation: 'float 5s ease-in-out infinite 1s' }}
        />
        <div
          className="absolute w-1 h-1 rounded-full bg-yellow-300/25"
          style={{ bottom: '30%', left: '35%', animation: 'float 3.5s ease-in-out infinite 0.5s' }}
        />
        <div
          className="absolute w-2 h-2 rounded-full bg-amber-300/15"
          style={{ top: '60%', right: '20%', animation: 'float 4.5s ease-in-out infinite 2s' }}
        />
        <div
          className="absolute w-1.5 h-1.5 rounded-full bg-yellow-500/20"
          style={{ top: '15%', right: '40%', animation: 'float 6s ease-in-out infinite 1.5s' }}
        />
      </div>

      {/* Panel */}
      <div
        className="relative w-[420px]"
        style={{ animation: 'scaleIn 0.4s ease-out' }}
      >
        {/* Outer decorative border */}
        <div className="absolute -inset-[1px] rounded-2xl bg-gradient-to-b from-yellow-500/40 via-amber-600/20 to-yellow-500/40 p-[1px]">
          <div className="w-full h-full rounded-2xl bg-gray-950" />
        </div>

        {/* Content */}
        <div className="relative bg-gray-950/95 backdrop-blur-sm rounded-2xl p-8 text-center border border-yellow-600/20 overflow-hidden">
          {/* Inner glow at top */}
          <div
            className="absolute top-0 left-1/2 -translate-x-1/2 w-48 h-24 opacity-20"
            style={{
              background: 'radial-gradient(ellipse, rgba(234, 179, 8, 0.8) 0%, transparent 70%)',
            }}
          />

          {/* Corner decorations */}
          <div className="absolute top-3 left-3 w-4 h-4 border-t border-l border-yellow-600/40 rounded-tl" />
          <div className="absolute top-3 right-3 w-4 h-4 border-t border-r border-yellow-600/40 rounded-tr" />
          <div className="absolute bottom-3 left-3 w-4 h-4 border-b border-l border-yellow-600/40 rounded-bl" />
          <div className="absolute bottom-3 right-3 w-4 h-4 border-b border-r border-yellow-600/40 rounded-br" />

          {/* Title */}
          <div className="relative mb-2">
            <h1
              className="text-3xl font-bold text-transparent bg-clip-text bg-gradient-to-b from-yellow-300 via-amber-400 to-yellow-500"
              style={{ animation: 'victory-glow 3s ease-in-out infinite' }}
            >
              축하합니다!
            </h1>
          </div>

          <p className="text-gray-400 text-sm mb-8" style={{ animation: 'fadeIn 0.6s ease-out 0.3s both' }}>
            차원의 방주를 완성했습니다!
          </p>

          {/* Decorative divider */}
          <div className="flex items-center gap-3 mb-6" style={{ animation: 'fadeIn 0.6s ease-out 0.5s both' }}>
            <div className="flex-1 h-px bg-gradient-to-r from-transparent to-yellow-600/30" />
            <span className="text-yellow-600/60 text-xs">&#x2726;</span>
            <div className="flex-1 h-px bg-gradient-to-l from-transparent to-yellow-600/30" />
          </div>

          {/* Stats */}
          <div
            className="bg-gray-900/60 border border-yellow-700/15 rounded-xl p-5 mb-8 space-y-4"
            style={{ animation: 'fadeInUp 0.5s ease-out 0.4s both' }}
          >
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <div className="w-7 h-7 rounded-lg bg-amber-900/30 border border-amber-700/20 flex items-center justify-center text-amber-400/80 text-xs">
                  &#x263C;
                </div>
                <span className="text-gray-400 text-sm">경과 일수</span>
              </div>
              <span className="text-amber-300 font-bold text-lg tabular-nums">
                {dayCount}<span className="text-sm text-gray-500 ml-0.5">일</span>
              </span>
            </div>
            <div className="h-px bg-gray-800/60" />
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <div className="w-7 h-7 rounded-lg bg-indigo-900/30 border border-indigo-700/20 flex items-center justify-center text-indigo-400/80 text-xs">
                  &#x2666;
                </div>
                <span className="text-gray-400 text-sm">총 유닛 수</span>
              </div>
              <span className="text-indigo-300 font-bold text-lg tabular-nums">
                {totalUnits}
              </span>
            </div>
            <div className="h-px bg-gray-800/60" />
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <div className="w-7 h-7 rounded-lg bg-emerald-900/30 border border-emerald-700/20 flex items-center justify-center text-emerald-400/80 text-xs">
                  &#x2302;
                </div>
                <span className="text-gray-400 text-sm">건설한 건물</span>
              </div>
              <span className="text-emerald-300 font-bold text-lg tabular-nums">
                {totalBuildings}
              </span>
            </div>
          </div>

          {/* Return button */}
          <button
            onClick={onReturnToMenu}
            className="w-full px-4 py-3 rounded-xl font-bold text-sm transition-all duration-200
              bg-gradient-to-b from-yellow-600 to-amber-700 hover:from-yellow-500 hover:to-amber-600
              text-white border border-yellow-500/40
              shadow-lg shadow-amber-900/30 hover:shadow-amber-800/40
              active:scale-[0.98]"
            style={{ animation: 'fadeInUp 0.5s ease-out 0.6s both' }}
          >
            메뉴로 돌아가기
          </button>
        </div>
      </div>
    </div>
  );
}

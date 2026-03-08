import { useUIStore } from '../../stores/useUIStore';
import { useRecruitmentStore } from '../../stores/useRecruitmentStore';
import { useUnitStore } from '../../stores/useUnitStore';
import { useGameStore } from '../../stores/useGameStore';
import { RECRUIT_QUEUE_MAX, INITIAL_MAP_SIZE } from '../../constants/balance';
import { TILE_SIZE } from '../../constants/tiles';

export function RecruitmentPanel() {
  const isOpen = useUIStore((s) => s.recruitmentPanelOpen);
  const closePanel = useUIStore((s) => s.closeRecruitmentPanel);
  const pushNotification = useUIStore((s) => s.pushNotification);

  const queue = useRecruitmentStore((s) => s.queue);
  const timer = useRecruitmentStore((s) => s.timer);
  const isUnlocked = useRecruitmentStore((s) => s.isUnlocked);
  const dismissUnit = useRecruitmentStore((s) => s.dismissUnit);
  const recruitUnit = useRecruitmentStore((s) => s.recruitUnit);

  const addUnit = useUnitStore((s) => s.addUnit);
  const population = useGameStore((s) => s.population);
  const maxPopulation = useGameStore((s) => s.maxPopulation);
  const setPopulation = useGameStore((s) => s.setPopulation);

  if (!isOpen) return null;

  const handleRecruit = (id: string) => {
    if (population >= maxPopulation) {
      pushNotification('Population cap reached!');
      return;
    }

    const unit = recruitUnit(id);
    if (!unit) return;

    // Place unit at map center
    const center = Math.floor(INITIAL_MAP_SIZE / 2) * TILE_SIZE;
    const recruitedUnit = {
      ...unit,
      position: { x: center, y: center },
    };

    addUnit(recruitedUnit);
    setPopulation(population + 1);
    pushNotification(`${unit.name} joined the village!`);
  };

  const handleDismiss = (id: string) => {
    dismissUnit(id);
  };

  const timerPercent = Math.max(0, Math.min(100, ((24 - timer) / 24) * 100));

  return (
    <div className="absolute inset-0 z-30 flex items-center justify-center bg-black/60 backdrop-blur-[2px]">
      <div
        className="bg-gray-950/90 backdrop-blur-sm border border-purple-500/20 rounded-2xl w-[420px] max-h-[80vh] flex flex-col shadow-2xl shadow-purple-900/20"
        style={{ animation: 'scaleIn 0.25s ease-out' }}
      >
        {/* Header */}
        <div className="relative px-5 py-4 border-b border-gray-800/80">
          <div className="absolute top-0 left-0 right-0 h-[2px] bg-gradient-to-r from-transparent via-purple-500/60 to-transparent" />
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-purple-600/40 to-indigo-600/40 border border-purple-500/30 flex items-center justify-center">
                <span className="text-purple-300 text-sm">&#x2726;</span>
              </div>
              <h2 className="text-gray-100 font-bold text-lg tracking-wide">
                모집소
              </h2>
            </div>
            <button
              onClick={closePanel}
              className="w-8 h-8 rounded-lg bg-gray-800/60 hover:bg-gray-700/80 border border-gray-700/50 text-gray-400 hover:text-gray-200 transition-colors flex items-center justify-center text-sm"
            >
              &#x2715;
            </button>
          </div>
        </div>

        {/* Timer & Status */}
        <div className="px-5 py-3 border-b border-gray-800/50">
          {!isUnlocked ? (
            <p className="text-gray-500 text-sm text-center py-1">
              모집소를 먼저 건설하세요
            </p>
          ) : (
            <div className="space-y-2.5">
              {/* Timer bar */}
              <div className="flex items-center gap-3">
                <span className="text-gray-400 text-xs shrink-0">다음 지원자</span>
                <div className="flex-1 h-2 bg-gray-800 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-gradient-to-r from-purple-600 to-indigo-500 rounded-full transition-all duration-1000"
                    style={{ width: `${timerPercent}%` }}
                  />
                </div>
                <span className="text-yellow-300 font-bold text-sm tabular-nums min-w-[40px] text-right">
                  {Math.ceil(timer)}초
                </span>
              </div>
              {/* Queue and population badges */}
              <div className="flex items-center gap-2">
                <span className="text-[11px] px-2.5 py-1 rounded-full bg-gray-800/80 border border-gray-700/50 text-gray-300">
                  대기열{' '}
                  <span className={queue.length >= RECRUIT_QUEUE_MAX ? 'text-yellow-400 font-bold' : 'text-indigo-300 font-bold'}>
                    {queue.length}
                  </span>
                  <span className="text-gray-600">/{RECRUIT_QUEUE_MAX}</span>
                </span>
                <span className="text-[11px] px-2.5 py-1 rounded-full bg-gray-800/80 border border-gray-700/50 text-gray-300">
                  인구{' '}
                  <span className={population >= maxPopulation ? 'text-red-400 font-bold' : 'text-emerald-300 font-bold'}>
                    {population}
                  </span>
                  <span className="text-gray-600">/{maxPopulation}</span>
                </span>
              </div>
            </div>
          )}
        </div>

        {/* Queue List */}
        <div className="flex-1 overflow-y-auto px-5 py-3 space-y-2 game-scrollbar">
          {queue.length === 0 && (
            <div className="text-center py-8">
              <div className="text-gray-700 text-3xl mb-2">&#x2726;</div>
              <p className="text-gray-500 text-sm">아직 지원자가 없습니다</p>
            </div>
          )}

          {queue.length >= RECRUIT_QUEUE_MAX && (
            <div className="text-center py-1.5 rounded-lg bg-yellow-900/15 border border-yellow-600/20">
              <p className="text-yellow-400/80 text-xs">
                대기열이 가득 찼습니다
              </p>
            </div>
          )}

          {queue.map((candidate, i) => (
            <div
              key={candidate.id}
              className="group bg-gray-900/60 hover:bg-gray-800/60 border border-gray-800/80 hover:border-purple-500/20 rounded-xl p-3 transition-all duration-200"
              style={{ animation: `fadeInUp 0.2s ease-out ${i * 0.05}s both` }}
            >
              <div className="flex items-center gap-3">
                {/* RGB gradient strip */}
                <div className="w-10 h-10 rounded-lg overflow-hidden border border-gray-700/50 shrink-0 relative">
                  <div
                    className="absolute inset-0"
                    style={{
                      background: `linear-gradient(135deg,
                        rgb(${candidate.rgb.r}, ${Math.floor(candidate.rgb.r * 0.2)}, ${Math.floor(candidate.rgb.r * 0.2)}) 0%,
                        rgb(${Math.floor(candidate.rgb.g * 0.2)}, ${candidate.rgb.g}, ${Math.floor(candidate.rgb.g * 0.2)}) 50%,
                        rgb(${Math.floor(candidate.rgb.b * 0.2)}, ${Math.floor(candidate.rgb.b * 0.2)}, ${candidate.rgb.b}) 100%)`,
                    }}
                  />
                  <div className="absolute inset-0 bg-black/20" />
                </div>

                {/* Name & Grade */}
                <div className="flex-1 min-w-0">
                  <p className="text-gray-100 text-sm font-semibold truncate">
                    {candidate.name}
                  </p>
                  <div className="flex items-center gap-2 mt-0.5">
                    <span className="text-[10px] px-1.5 py-0.5 rounded bg-gray-800 border border-gray-700/50 text-gray-400">
                      {candidate.grade}
                    </span>
                    <span className="text-gray-500 text-[10px]">
                      Lv.{candidate.level}
                    </span>
                    <div className="flex gap-1 ml-auto">
                      <span className="text-[10px] text-red-400/70" title={`R: ${candidate.rgb.r}`}>
                        R{candidate.rgb.r}
                      </span>
                      <span className="text-[10px] text-green-400/70" title={`G: ${candidate.rgb.g}`}>
                        G{candidate.rgb.g}
                      </span>
                      <span className="text-[10px] text-blue-400/70" title={`B: ${candidate.rgb.b}`}>
                        B{candidate.rgb.b}
                      </span>
                    </div>
                  </div>
                </div>

                {/* Actions */}
                <div className="flex gap-1.5 shrink-0">
                  <button
                    onClick={() => handleRecruit(candidate.id)}
                    disabled={population >= maxPopulation}
                    className="px-3 py-1.5 text-xs font-bold rounded-lg border transition-all duration-150
                      bg-emerald-900/50 text-emerald-300 border-emerald-600/40
                      hover:bg-emerald-800/60 hover:border-emerald-500/50 hover:shadow-lg hover:shadow-emerald-900/20
                      disabled:opacity-30 disabled:cursor-not-allowed disabled:hover:bg-emerald-900/50 disabled:hover:border-emerald-600/40 disabled:hover:shadow-none"
                  >
                    모집
                  </button>
                  <button
                    onClick={() => handleDismiss(candidate.id)}
                    className="px-3 py-1.5 text-xs font-bold rounded-lg border transition-all duration-150
                      bg-red-950/40 text-red-400 border-red-800/40
                      hover:bg-red-900/50 hover:border-red-600/50 hover:text-red-300"
                  >
                    거부
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

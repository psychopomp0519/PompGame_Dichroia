import { useUIStore } from '../../stores/useUIStore';
import { useGameStore } from '../../stores/useGameStore';

const SPEED_OPTIONS = [0.5, 1, 2] as const;

const KEYBINDS = [
  { action: '카메라 이동', key: '마우스 드래그' },
  { action: '줌 인/아웃', key: '마우스 휠' },
  { action: '일시정지', key: 'Space' },
  { action: '건설 취소', key: 'Escape' },
];

export function SettingsPanel() {
  const settingsOpen = useUIStore((s) => s.settingsOpen);
  const closeSettings = useUIStore((s) => s.closeSettings);
  const volume = useUIStore((s) => s.volume);
  const setVolume = useUIStore((s) => s.setVolume);
  const gameSpeed = useGameStore((s) => s.gameSpeed);
  const setGameSpeed = useGameStore((s) => s.setGameSpeed);

  if (!settingsOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center">
      {/* Backdrop */}
      <div
        className="absolute inset-0 bg-black/60 backdrop-blur-[2px]"
        onClick={closeSettings}
      />

      {/* Panel */}
      <div
        className="relative w-[340px] bg-gray-950/90 backdrop-blur-sm border border-purple-500/20 rounded-2xl shadow-2xl shadow-purple-900/20 overflow-hidden"
        style={{ animation: 'scaleIn 0.25s ease-out' }}
      >
        {/* Top accent line */}
        <div className="absolute top-0 left-0 right-0 h-[2px] bg-gradient-to-r from-transparent via-indigo-500/60 to-transparent" />

        <div className="p-5">
          {/* Header */}
          <div className="flex items-center justify-between mb-5">
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-indigo-600/40 to-purple-600/40 border border-indigo-500/30 flex items-center justify-center">
                <span className="text-indigo-300 text-sm">&#x2699;</span>
              </div>
              <h2 className="text-gray-100 text-lg font-bold tracking-wide">설정</h2>
            </div>
            <button
              onClick={closeSettings}
              className="w-8 h-8 rounded-lg bg-gray-800/60 hover:bg-gray-700/80 border border-gray-700/50 text-gray-400 hover:text-gray-200 transition-colors flex items-center justify-center text-sm"
            >
              &#x2715;
            </button>
          </div>

          {/* Volume */}
          <div className="mb-5">
            <div className="flex items-center justify-between mb-2.5">
              <label className="text-gray-300 text-sm font-semibold">
                볼륨
              </label>
              <span className="text-indigo-300 text-sm font-bold tabular-nums">
                {volume}%
              </span>
            </div>
            <input
              type="range"
              min={0}
              max={100}
              value={volume}
              onChange={(e) => setVolume(Number(e.target.value))}
              className="w-full accent-indigo-500 h-2 rounded-full bg-gray-800 cursor-pointer"
            />
          </div>

          {/* Divider */}
          <div className="h-px bg-gradient-to-r from-transparent via-gray-700/60 to-transparent mb-5" />

          {/* Game Speed */}
          <div className="mb-5">
            <label className="block text-gray-300 text-sm font-semibold mb-2.5">
              게임 속도
            </label>
            <div className="flex gap-2 bg-gray-900/60 p-1 rounded-xl border border-gray-800/60">
              {SPEED_OPTIONS.map((speed) => (
                <button
                  key={speed}
                  onClick={() => setGameSpeed(speed)}
                  className={`flex-1 px-3 py-2 rounded-lg text-sm font-bold transition-all duration-200 ${
                    gameSpeed === speed
                      ? 'bg-gradient-to-b from-indigo-600 to-indigo-700 text-white shadow-lg shadow-indigo-900/40 border border-indigo-500/40'
                      : 'text-gray-400 hover:text-gray-200 hover:bg-gray-800/60 border border-transparent'
                  }`}
                >
                  {speed}x
                </button>
              ))}
            </div>
          </div>

          {/* Divider */}
          <div className="h-px bg-gradient-to-r from-transparent via-gray-700/60 to-transparent mb-5" />

          {/* Keybinds */}
          <div>
            <label className="block text-gray-300 text-sm font-semibold mb-2.5">
              키 바인드
            </label>
            <div className="space-y-1.5">
              {KEYBINDS.map(({ action, key }) => (
                <div
                  key={action}
                  className="flex justify-between items-center py-1.5 px-2 rounded-lg hover:bg-gray-900/40 transition-colors"
                >
                  <span className="text-gray-400 text-sm">{action}</span>
                  <kbd className="text-gray-300 bg-gray-800 border border-gray-700/60 px-2.5 py-1 rounded-md text-[11px] font-mono shadow-[0_2px_0_0_rgba(0,0,0,0.3)] min-w-[40px] text-center">
                    {key}
                  </kbd>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

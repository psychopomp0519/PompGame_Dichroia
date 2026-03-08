import { useState, useEffect, useCallback, useRef } from 'react';
import { useUnitStore } from '../../stores/useUnitStore';
import { useGameStore } from '../../stores/useGameStore';
import { useUIStore } from '../../stores/useUIStore';
import { Personality } from '../../types/unit';
import { DARK_MODE_DURATION } from '../../constants/balance';

export function ControlBar() {
  const flipAllPersonality = useUnitStore((s) => s.flipAllPersonality);
  const units = useUnitStore((s) => s.units);
  const isPaused = useGameStore((s) => s.isPaused);
  const toggleRecruitmentPanel = useUIStore((s) => s.toggleRecruitmentPanel);
  const toggleSettings = useUIStore((s) => s.toggleSettings);

  const [isDarkMode, setIsDarkMode] = useState(false);
  const [cooldownRemaining, setCooldownRemaining] = useState(0);
  const lastTickRef = useRef(0);
  const rafRef = useRef(0);

  // Detect current personality from first alive unit
  const firstUnit = Array.from(units.values()).find((u) => u.state !== 'DEAD');
  const currentPersonality = firstUnit?.personality ?? Personality.LIGHT;

  const startDarkMode = useCallback(() => {
    if (isDarkMode || cooldownRemaining > 0) return;
    flipAllPersonality();
    setIsDarkMode(true);
    setCooldownRemaining(DARK_MODE_DURATION);
  }, [isDarkMode, cooldownRemaining, flipAllPersonality]);

  // Game-time aware cooldown timer
  useEffect(() => {
    if (cooldownRemaining <= 0) {
      if (isDarkMode) {
        flipAllPersonality();
        setIsDarkMode(false);
      }
      return;
    }

    lastTickRef.current = performance.now();

    const tick = (now: number) => {
      const paused = useGameStore.getState().isPaused;
      const elapsed = (now - lastTickRef.current) / 1000;
      lastTickRef.current = now;

      if (!paused && elapsed < 0.1) {
        setCooldownRemaining((prev) => {
          const next = prev - elapsed;
          return next <= 0 ? 0 : next;
        });
      }

      rafRef.current = requestAnimationFrame(tick);
    };

    rafRef.current = requestAnimationFrame(tick);

    return () => cancelAnimationFrame(rafRef.current);
  }, [cooldownRemaining > 0, isDarkMode, flipAllPersonality]);

  const personalityDisabled = isDarkMode || cooldownRemaining > 0;
  const cooldownPercent = cooldownRemaining > 0 ? (cooldownRemaining / DARK_MODE_DURATION) * 100 : 0;

  return (
    <div
      className="absolute bottom-4 left-1/2 -translate-x-1/2 z-20 flex items-center gap-1.5 px-2 py-1.5 bg-gray-950/70 backdrop-blur-md border border-gray-700/30 rounded-2xl shadow-xl shadow-black/30"
      style={{ animation: 'fadeInUp 0.4s ease-out' }}
    >
      {/* Personality flip */}
      <button
        onClick={startDarkMode}
        disabled={personalityDisabled}
        className={`relative overflow-hidden px-4 py-2 rounded-xl text-sm font-bold border transition-all duration-300 ${
          personalityDisabled
            ? 'bg-gray-800/50 text-gray-500 border-gray-700/30 cursor-not-allowed'
            : 'bg-gradient-to-r from-indigo-600/40 to-purple-600/40 hover:from-indigo-500/50 hover:to-purple-500/50 text-white border-purple-400/30 hover:border-purple-300/50 hover:shadow-lg hover:shadow-purple-500/10'
        }`}
      >
        {/* Cooldown overlay */}
        {cooldownRemaining > 0 && (
          <div
            className="absolute inset-0 bg-gray-900/60 transition-all duration-300"
            style={{ clipPath: `inset(0 0 0 ${100 - cooldownPercent}%)` }}
          />
        )}

        <span className="relative flex items-center gap-2">
          {/* Light/Dark indicator */}
          <span className={`inline-flex items-center justify-center w-5 h-5 rounded-full text-[10px] ${
            currentPersonality === Personality.LIGHT
              ? 'bg-amber-400/20 text-amber-300 shadow-inner'
              : 'bg-purple-400/20 text-purple-300 shadow-inner'
          }`}>
            {currentPersonality === Personality.LIGHT ? '\u2600' : '\uD83C\uDF19'}
          </span>
          <span>인격전환</span>
          {cooldownRemaining > 0 && (
            <span className="text-[10px] text-gray-400 tabular-nums ml-0.5">
              {Math.ceil(cooldownRemaining)}s
            </span>
          )}
        </span>
      </button>

      {/* Divider */}
      <div className="w-px h-7 bg-gray-600/30 mx-0.5" />

      {/* Recruitment */}
      <button
        onClick={toggleRecruitmentPanel}
        className="group relative px-3.5 py-2 bg-emerald-600/20 hover:bg-emerald-500/30 text-emerald-200 hover:text-white text-sm font-bold rounded-xl border border-emerald-500/25 hover:border-emerald-400/40 backdrop-blur-sm transition-all duration-200 hover:shadow-lg hover:shadow-emerald-500/10"
      >
        <span className="flex items-center gap-1.5">
          <svg className="w-3.5 h-3.5 text-emerald-400 group-hover:text-emerald-300 transition-colors" viewBox="0 0 20 20" fill="currentColor">
            <path d="M8 9a3 3 0 100-6 3 3 0 000 6zM8 11a6 6 0 016 6H2a6 6 0 016-6zM16 7a1 1 0 10-2 0v1h-1a1 1 0 100 2h1v1a1 1 0 102 0v-1h1a1 1 0 100-2h-1V7z" />
          </svg>
          모집
        </span>
      </button>

      {/* Settings */}
      <button
        onClick={toggleSettings}
        className="group px-3 py-2 bg-gray-800/40 hover:bg-gray-700/50 text-gray-400 hover:text-white text-sm font-bold rounded-xl border border-gray-600/25 hover:border-gray-500/40 backdrop-blur-sm transition-all duration-200"
      >
        <span className="flex items-center gap-1.5">
          <svg className="w-3.5 h-3.5 text-gray-500 group-hover:text-gray-300 transition-colors" viewBox="0 0 20 20" fill="currentColor">
            <path fillRule="evenodd" d="M11.49 3.17c-.38-1.56-2.6-1.56-2.98 0a1.532 1.532 0 01-2.286.948c-1.372-.836-2.942.734-2.106 2.106.54.886.061 2.042-.947 2.287-1.561.379-1.561 2.6 0 2.978a1.532 1.532 0 01.947 2.287c-.836 1.372.734 2.942 2.106 2.106a1.532 1.532 0 012.287.947c.379 1.561 2.6 1.561 2.978 0a1.533 1.533 0 012.287-.947c1.372.836 2.942-.734 2.106-2.106a1.533 1.533 0 01.947-2.287c1.561-.379 1.561-2.6 0-2.978a1.532 1.532 0 01-.947-2.287c.836-1.372-.734-2.942-2.106-2.106a1.532 1.532 0 01-2.287-.947zM10 13a3 3 0 100-6 3 3 0 000 6z" clipRule="evenodd" />
          </svg>
          설정
        </span>
      </button>
    </div>
  );
}

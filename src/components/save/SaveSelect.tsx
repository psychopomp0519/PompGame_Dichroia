import { useEffect, useState } from 'react';
import type { Session } from '@supabase/supabase-js';
import {
  listSlots,
  loadFromSlot,
  deleteSlot,
  type SaveSlotInfo,
} from '../../lib/supabaseSync';
import { deserializeGameState } from '../../utils/saveManager';

interface SaveSelectProps {
  session: Session;
  onStartGame: (slotIndex: number, isNewGame: boolean) => void;
  onLogout: () => void;
}

const MAX_SLOTS = 3;

const TOD_STYLES: Record<string, { label: string; color: string; dot: string }> = {
  DAY: { label: '낮', color: 'text-amber-300', dot: 'bg-amber-400' },
  DUSK: { label: '황혼', color: 'text-orange-400', dot: 'bg-orange-400' },
  NIGHT: { label: '밤', color: 'text-indigo-300', dot: 'bg-indigo-400' },
};

export function SaveSelect({ session, onStartGame, onLogout }: SaveSelectProps) {
  const [slots, setSlots] = useState<(SaveSlotInfo | null)[]>(Array(MAX_SLOTS).fill(null));
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState<number | null>(null);

  useEffect(() => {
    fetchSlots();
  }, []);

  const fetchSlots = async () => {
    setLoading(true);
    const slotInfos = await listSlots(session);
    const result: (SaveSlotInfo | null)[] = Array(MAX_SLOTS).fill(null);
    for (const info of slotInfos) {
      if (info.slotIndex >= 0 && info.slotIndex < MAX_SLOTS) {
        result[info.slotIndex] = info;
      }
    }
    setSlots(result);
    setLoading(false);
  };

  const handleContinue = async (slotIndex: number) => {
    setActionLoading(slotIndex);
    try {
      const saveData = await loadFromSlot(session, slotIndex);
      if (!saveData) {
        console.error('No save data found for slot', slotIndex);
        setActionLoading(null);
        return;
      }
      deserializeGameState(saveData);
      onStartGame(slotIndex, false);
    } catch (err) {
      console.error('Failed to load save:', err);
      setActionLoading(null);
    }
  };

  const handleNewGame = (slotIndex: number) => {
    onStartGame(slotIndex, true);
  };

  const handleDelete = async (slotIndex: number) => {
    if (!confirm('저장 데이터를 삭제하시겠습니까?')) return;
    setActionLoading(slotIndex);
    try {
      await deleteSlot(session, slotIndex);
      const newSlots = [...slots];
      newSlots[slotIndex] = null;
      setSlots(newSlots);
    } catch (err) {
      console.error('Failed to delete save:', err);
    }
    setActionLoading(null);
  };

  const formatDate = (dateStr: string) => {
    return new Date(dateStr).toLocaleString('ko-KR', {
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  const formatTimeOfDay = (tod: string): string => {
    switch (tod) {
      case 'DAY': return '낮';
      case 'DUSK': return '황혼';
      case 'NIGHT': return '밤';
      default: return '';
    }
  };

  if (loading) {
    return (
      <div className="w-full h-full flex items-center justify-center bg-gray-950 relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-b from-indigo-950/30 via-gray-950 to-purple-950/20 pointer-events-none" />
        <div className="relative z-10 flex flex-col items-center gap-3">
          <div
            className="w-8 h-8 border-2 border-indigo-500/30 border-t-indigo-400 rounded-full"
            style={{ animation: 'spin 1s linear infinite' }}
          />
          <p className="text-gray-400 text-sm tracking-wider">불러오는 중...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="w-full h-full flex flex-col items-center justify-center bg-gray-950 text-white relative overflow-hidden">
      {/* Background */}
      <div className="absolute inset-0 bg-gradient-to-b from-indigo-950/30 via-gray-950 to-purple-950/20 pointer-events-none" />
      <div
        className="absolute top-1/3 left-1/3 w-80 h-80 rounded-full pointer-events-none opacity-[0.05]"
        style={{
          background: 'radial-gradient(circle, rgba(139,92,246,0.8) 0%, transparent 70%)',
          animation: 'pulse-glow 6s ease-in-out infinite',
        }}
      />

      <div className="relative z-10 flex flex-col items-center">
        {/* Title */}
        <h1
          className="text-5xl font-bold mb-1 tracking-[0.3em] select-none"
          style={{
            background: 'linear-gradient(135deg, #c4b5fd 0%, #e0d4ff 40%, #fbbf24 60%, #c4b5fd 100%)',
            backgroundSize: '400% 100%',
            WebkitBackgroundClip: 'text',
            WebkitTextFillColor: 'transparent',
            animation: 'shimmer 8s linear infinite',
          }}
        >
          DICHROIA
        </h1>
        <p
          className="text-gray-500 mb-10 text-xs tracking-wider"
          style={{ animation: 'fadeIn 0.6s ease-out 0.2s both' }}
        >
          {session.user.email ?? session.user.user_metadata?.name ?? 'Player'}
        </p>

        {/* Save slots */}
        <div className="flex flex-col gap-4 w-[26rem]">
          {slots.map((slot, index) => {
            const isActioning = actionLoading === index;
            const todStyle = slot ? TOD_STYLES[slot.timeOfDay] : null;

            return (
              <div
                key={index}
                className={`rounded-xl p-5 transition-all duration-300 ${
                  slot
                    ? 'bg-gray-900/60 backdrop-blur-sm border border-gray-700/50 hover:border-indigo-500/40 hover:shadow-lg hover:shadow-indigo-900/10'
                    : 'border-2 border-dashed border-gray-800/60 hover:border-gray-600/60 bg-gray-900/20'
                }`}
                style={{ animation: `fadeInUp 0.5s ease-out ${0.2 + index * 0.12}s both` }}
              >
                {slot ? (
                  <>
                    <div className="flex justify-between items-center mb-3">
                      <div className="flex items-center gap-2">
                        <span className="text-gray-300 text-sm font-semibold tracking-wide">
                          슬롯 {index + 1}
                        </span>
                        {todStyle && (
                          <span className={`flex items-center gap-1.5 text-xs ${todStyle.color}`}>
                            <span className={`w-1.5 h-1.5 rounded-full ${todStyle.dot}`} />
                            {formatTimeOfDay(slot.timeOfDay)}
                          </span>
                        )}
                      </div>
                      <span className="text-gray-600 text-xs">
                        {formatDate(slot.updatedAt)}
                      </span>
                    </div>

                    <div className="text-xs text-gray-400 mb-4 flex items-center gap-1">
                      <span className="text-gray-500">Day</span>
                      <span className="text-gray-200 font-medium">{slot.dayCount}</span>
                    </div>

                    <div className="flex gap-2">
                      <button
                        onClick={() => handleContinue(index)}
                        disabled={isActioning}
                        className="flex-1 py-2.5 bg-gradient-to-r from-indigo-600 to-purple-600 rounded-lg font-medium hover:from-indigo-500 hover:to-purple-500 active:from-indigo-700 active:to-purple-700 transition-all duration-200 text-sm disabled:opacity-50 shadow-md shadow-indigo-900/20"
                      >
                        {isActioning ? '로딩...' : '이어하기'}
                      </button>
                      <button
                        onClick={() => handleNewGame(index)}
                        disabled={isActioning}
                        className="px-4 py-2.5 bg-gray-800/80 border border-gray-700/50 rounded-lg hover:bg-gray-700/80 hover:border-gray-600/50 active:bg-gray-800 transition-all duration-200 text-sm text-gray-300 disabled:opacity-50"
                      >
                        새로
                      </button>
                      <button
                        onClick={() => handleDelete(index)}
                        disabled={isActioning}
                        className="px-4 py-2.5 bg-red-950/50 border border-red-900/30 rounded-lg hover:bg-red-900/50 hover:border-red-800/40 active:bg-red-950/70 transition-all duration-200 text-sm text-red-300/80 disabled:opacity-50"
                      >
                        삭제
                      </button>
                    </div>
                  </>
                ) : (
                  <button
                    onClick={() => handleNewGame(index)}
                    className="w-full py-6 flex flex-col items-center gap-2 group"
                  >
                    <div className="w-10 h-10 rounded-full border-2 border-dashed border-gray-700 group-hover:border-indigo-500/50 flex items-center justify-center transition-all duration-300 group-hover:shadow-lg group-hover:shadow-indigo-900/10">
                      <svg className="w-5 h-5 text-gray-600 group-hover:text-indigo-400 transition-colors duration-300" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                        <path strokeLinecap="round" strokeLinejoin="round" d="M12 4v16m8-8H4" />
                      </svg>
                    </div>
                    <span className="text-gray-500 group-hover:text-gray-300 text-sm font-medium transition-colors duration-300">
                      슬롯 {index + 1} - 새 게임
                    </span>
                  </button>
                )}
              </div>
            );
          })}
        </div>

        {/* Logout */}
        <button
          onClick={onLogout}
          className="mt-10 text-gray-600 text-xs hover:text-gray-400 transition-colors duration-200 tracking-wider"
          style={{ animation: 'fadeIn 0.6s ease-out 0.8s both' }}
        >
          로그아웃
        </button>
      </div>
    </div>
  );
}

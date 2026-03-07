import { useEffect, useState } from 'react';
import type { Session } from '@supabase/supabase-js';
import { supabase } from '../../lib/supabase';

interface SaveSlotData {
  id: string;
  slot_index: number;
  save_data: Record<string, unknown>;
  created_at: string;
  updated_at: string;
}

interface SaveSelectProps {
  session: Session;
  onStartGame: (slotIndex: number, isNewGame: boolean) => void;
  onLogout: () => void;
}

const MAX_SLOTS = 3;

export function SaveSelect({ session, onStartGame, onLogout }: SaveSelectProps) {
  const [saves, setSaves] = useState<(SaveSlotData | null)[]>(Array(MAX_SLOTS).fill(null));
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadSaves();
  }, []);

  const loadSaves = async () => {
    const { data, error } = await supabase
      .from('save_slots')
      .select('*')
      .eq('user_id', session.user.id)
      .order('slot_index');

    if (error) {
      console.error('Failed to load saves:', error);
      setLoading(false);
      return;
    }

    const slots: (SaveSlotData | null)[] = Array(MAX_SLOTS).fill(null);
    data?.forEach((save: SaveSlotData) => {
      if (save.slot_index >= 0 && save.slot_index < MAX_SLOTS) {
        slots[save.slot_index] = save;
      }
    });
    setSaves(slots);
    setLoading(false);
  };

  const handleNewGame = (slotIndex: number) => {
    onStartGame(slotIndex, true);
  };

  const handleContinue = (slotIndex: number) => {
    onStartGame(slotIndex, false);
  };

  const handleDelete = async (slotIndex: number) => {
    const save = saves[slotIndex];
    if (!save) return;

    const { error } = await supabase
      .from('save_slots')
      .delete()
      .eq('id', save.id);

    if (!error) {
      const newSaves = [...saves];
      newSaves[slotIndex] = null;
      setSaves(newSaves);
    }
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

  if (loading) {
    return (
      <div className="w-full h-full flex items-center justify-center bg-gray-950">
        <p className="text-white">Loading saves...</p>
      </div>
    );
  }

  return (
    <div className="w-full h-full flex flex-col items-center justify-center bg-gray-950 text-white">
      <h1 className="text-4xl font-bold mb-2 tracking-widest">DICHROIA</h1>
      <p className="text-gray-400 mb-10 text-sm">
        {session.user.email ?? session.user.user_metadata?.name ?? 'Player'}
      </p>

      <div className="flex flex-col gap-4 w-96">
        {saves.map((save, index) => (
          <div
            key={index}
            className="border border-gray-700 rounded-lg p-4 bg-gray-900 hover:border-gray-500 transition"
          >
            <div className="flex justify-between items-center mb-2">
              <span className="text-gray-400 text-sm font-medium">슬롯 {index + 1}</span>
              {save && (
                <span className="text-gray-500 text-xs">{formatDate(save.updated_at)}</span>
              )}
            </div>

            {save ? (
              <div className="flex gap-2">
                <button
                  onClick={() => handleContinue(index)}
                  className="flex-1 py-2 bg-indigo-600 rounded font-medium hover:bg-indigo-500 transition text-sm"
                >
                  이어하기
                </button>
                <button
                  onClick={() => handleDelete(index)}
                  className="px-3 py-2 bg-red-900 rounded hover:bg-red-800 transition text-sm"
                >
                  삭제
                </button>
              </div>
            ) : (
              <button
                onClick={() => handleNewGame(index)}
                className="w-full py-2 bg-gray-700 rounded font-medium hover:bg-gray-600 transition text-sm"
              >
                새 게임
              </button>
            )}
          </div>
        ))}
      </div>

      <button
        onClick={onLogout}
        className="mt-8 text-gray-500 text-sm hover:text-gray-300 transition"
      >
        로그아웃
      </button>
    </div>
  );
}

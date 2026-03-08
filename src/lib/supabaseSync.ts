import type { Session } from '@supabase/supabase-js';
import { supabase } from './supabase';
import type { GameSaveData } from '../utils/saveManager';

export interface SaveSlotInfo {
  slotIndex: number;
  updatedAt: string;
  dayCount: number;
  timeOfDay: string;
}

/**
 * Upsert game save data into a specific slot.
 */
export async function saveToSlot(
  session: Session,
  slotIndex: number,
  data: GameSaveData,
): Promise<void> {
  const { error } = await supabase
    .from('save_slots')
    .upsert(
      {
        user_id: session.user.id,
        slot_index: slotIndex,
        data,
        updated_at: new Date().toISOString(),
      },
      { onConflict: 'user_id,slot_index' },
    );

  if (error) {
    console.error('Failed to save:', error);
    throw new Error(`Save failed: ${error.message}`);
  }
}

/**
 * Load game save data from a specific slot.
 */
export async function loadFromSlot(
  session: Session,
  slotIndex: number,
): Promise<GameSaveData | null> {
  const { data, error } = await supabase
    .from('save_slots')
    .select('data')
    .eq('user_id', session.user.id)
    .eq('slot_index', slotIndex)
    .single();

  if (error) {
    if (error.code === 'PGRST116') {
      // No rows found
      return null;
    }
    console.error('Failed to load save:', error);
    throw new Error(`Load failed: ${error.message}`);
  }

  return data?.data as GameSaveData | null;
}

/**
 * List all save slots for the current user with preview metadata.
 */
export async function listSlots(session: Session): Promise<SaveSlotInfo[]> {
  const { data, error } = await supabase
    .from('save_slots')
    .select('slot_index, data, updated_at')
    .eq('user_id', session.user.id)
    .order('slot_index');

  if (error) {
    console.error('Failed to list saves:', error);
    return [];
  }

  return (data ?? []).map((row) => {
    const saveData = row.data as GameSaveData | null;
    return {
      slotIndex: row.slot_index as number,
      updatedAt: row.updated_at as string,
      dayCount: saveData?.game?.dayCount ?? 0,
      timeOfDay: saveData?.game?.timeOfDay ?? '',
    };
  });
}

/**
 * Delete a specific save slot.
 */
export async function deleteSlot(
  session: Session,
  slotIndex: number,
): Promise<void> {
  const { error } = await supabase
    .from('save_slots')
    .delete()
    .eq('user_id', session.user.id)
    .eq('slot_index', slotIndex);

  if (error) {
    console.error('Failed to delete save:', error);
    throw new Error(`Delete failed: ${error.message}`);
  }
}

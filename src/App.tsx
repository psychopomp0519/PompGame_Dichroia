import { useCallback, useEffect, useRef, useState } from 'react';
import type { Session } from '@supabase/supabase-js';
import { supabase } from './lib/supabase';
import { LoginScreen } from './components/auth/LoginScreen';
import { SaveSelect } from './components/save/SaveSelect';
import { GameCanvas } from './components/canvas/GameCanvas';
import { GameWorld } from './components/canvas/GameWorld';
import { GameHUD } from './components/ui/GameHUD';
import { UnitInspector } from './components/ui/UnitInspector';
import { BuildingInspector } from './components/ui/BuildingInspector';
import { ControlBar } from './components/ui/ControlBar';
import { NotificationPanel } from './components/ui/NotificationPanel';
import { RecruitmentPanel } from './components/ui/RecruitmentPanel';
import { TutorialOverlay } from './components/ui/TutorialOverlay';
import { SettingsPanel } from './components/ui/SettingsPanel';
import { VictoryScreen } from './components/ui/VictoryScreen';
import { serializeGameState } from './utils/saveManager';
import { saveToSlot } from './lib/supabaseSync';
import { useBuildingStore } from './stores/useBuildingStore';
import { useGameStore } from './stores/useGameStore';
import { checkEndgame } from './game/systems/endgame';

type AppScreen = 'login' | 'save-select' | 'game';

function App() {
  const [session, setSession] = useState<Session | null>(null);
  const [screen, setScreen] = useState<AppScreen>('login');
  const [loading, setLoading] = useState(true);
  const [activeSlot, setActiveSlot] = useState<number>(0);
  const [isNewGame, setIsNewGame] = useState(true);
  const savingRef = useRef(false);
  const buildings = useBuildingStore((s) => s.buildings);
  const setVictory = useGameStore((s) => s.setVictory);
  const isVictory = useGameStore((s) => s.isVictory);

  // Endgame detection: check whenever buildings change
  useEffect(() => {
    if (!isVictory && checkEndgame()) {
      setVictory(true);
    }
  }, [buildings, isVictory, setVictory]);

  useEffect(() => {
    let cancelled = false;

    supabase.auth.getSession().then(({ data: { session } }) => {
      if (cancelled) return;
      setSession(session);
      setScreen(session ? 'save-select' : 'login');
      setLoading(false);
    });

    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      setSession(session);
      if (!session) {
        setScreen('login');
      }
    });

    return () => {
      cancelled = true;
      subscription.unsubscribe();
    };
  }, []);

  const handleSaveGame = useCallback(async () => {
    if (!session || savingRef.current) return;
    savingRef.current = true;
    try {
      const data = serializeGameState();
      await saveToSlot(session, activeSlot, data);
    } catch (err) {
      console.error('Save failed:', err);
    } finally {
      savingRef.current = false;
    }
  }, [session, activeSlot]);

  const handleReturnToMenu = useCallback(async () => {
    // Auto-save before returning to menu
    await handleSaveGame();
    setScreen('save-select');
  }, [handleSaveGame]);

  if (loading) {
    return (
      <div className="w-full h-full flex items-center justify-center bg-gray-900">
        <p className="text-white text-lg">Loading...</p>
      </div>
    );
  }

  switch (screen) {
    case 'login':
      return <LoginScreen onLogin={() => setScreen('save-select')} />;
    case 'save-select':
      return (
        <SaveSelect
          session={session!}
          onStartGame={(slotIndex: number, newGame: boolean) => {
            setActiveSlot(slotIndex);
            setIsNewGame(newGame);
            setScreen('game');
          }}
          onLogout={async () => {
            await supabase.auth.signOut();
            setScreen('login');
          }}
        />
      );
    case 'game':
      return (
        <div className="w-full h-full relative">
          <GameCanvas />
          <GameWorld isNewGame={isNewGame} />
          <GameHUD
            onReturnToMenu={handleReturnToMenu}
            onSave={handleSaveGame}
          />
          <UnitInspector />
          <BuildingInspector />
          <ControlBar />
          <NotificationPanel />
          <RecruitmentPanel />
          <TutorialOverlay />
          <SettingsPanel />
          <VictoryScreen onReturnToMenu={handleReturnToMenu} />
        </div>
      );
  }
}

export default App;

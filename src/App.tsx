import { useEffect, useState } from 'react';
import type { Session } from '@supabase/supabase-js';
import { supabase } from './lib/supabase';
import { LoginScreen } from './components/auth/LoginScreen';
import { SaveSelect } from './components/save/SaveSelect';
import { GameCanvas } from './components/canvas/GameCanvas';
import { GameWorld } from './components/canvas/GameWorld';

type AppScreen = 'login' | 'save-select' | 'game';

function App() {
  const [session, setSession] = useState<Session | null>(null);
  const [screen, setScreen] = useState<AppScreen>('login');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => {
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

    return () => subscription.unsubscribe();
  }, []);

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
          onStartGame={() => setScreen('game')}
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
          <GameWorld />
        </div>
      );
  }
}

export default App;

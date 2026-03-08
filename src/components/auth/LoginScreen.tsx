import { useState } from 'react';
import { supabase } from '../../lib/supabase';

interface LoginScreenProps {
  onLogin: () => void;
}

export function LoginScreen({ onLogin }: LoginScreenProps) {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isSignUp, setIsSignUp] = useState(false);

  const handleGoogleLogin = async () => {
    setLoading(true);
    setError(null);
    const { error } = await supabase.auth.signInWithOAuth({
      provider: 'google',
      options: {
        redirectTo: window.location.origin,
      },
    });
    if (error) {
      setError(error.message);
      setLoading(false);
    }
  };

  const handleEmailAuth = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email || !password) {
      setError('이메일과 비밀번호를 입력해주세요.');
      return;
    }
    setLoading(true);
    setError(null);

    if (isSignUp) {
      const { error } = await supabase.auth.signUp({
        email,
        password,
        options: { emailRedirectTo: window.location.origin },
      });
      if (error) {
        setError(error.message);
        setLoading(false);
      } else {
        setError(null);
        // If email confirmation is required, show message
        setLoading(false);
        setIsSignUp(false);
        alert('회원가입 완료! 이메일 확인 후 로그인해주세요.');
      }
    } else {
      const { error } = await supabase.auth.signInWithPassword({
        email,
        password,
      });
      if (error) {
        setError(error.message);
        setLoading(false);
      } else {
        onLogin();
      }
    }
  };

  return (
    <div className="w-full h-full flex flex-col items-center justify-center bg-gray-950 text-white relative overflow-hidden">
      {/* Background decorative elements */}
      <div className="absolute inset-0 bg-gradient-to-b from-indigo-950/30 via-gray-950 to-purple-950/20 pointer-events-none" />
      <div
        className="absolute top-1/4 left-1/4 w-96 h-96 rounded-full pointer-events-none opacity-[0.07]"
        style={{
          background: 'radial-gradient(circle, rgba(139,92,246,0.8) 0%, transparent 70%)',
          animation: 'pulse-glow 6s ease-in-out infinite',
        }}
      />
      <div
        className="absolute bottom-1/4 right-1/4 w-80 h-80 rounded-full pointer-events-none opacity-[0.05]"
        style={{
          background: 'radial-gradient(circle, rgba(251,191,36,0.8) 0%, transparent 70%)',
          animation: 'pulse-glow 6s ease-in-out infinite 3s',
        }}
      />

      {/* Content */}
      <div className="relative z-10 flex flex-col items-center" style={{ animation: 'fadeIn 0.8s ease-out' }}>
        {/* Title */}
        <h1
          className="text-6xl font-bold mb-1 tracking-[0.3em] select-none"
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
          className="text-gray-400 mb-14 text-sm tracking-[0.2em] font-light"
          style={{ animation: 'fadeInUp 1s ease-out 0.3s both' }}
        >
          빛과 어둠의 이중 세계
        </p>

        {/* Form card */}
        <div
          className="bg-gray-900/60 backdrop-blur-sm border border-gray-800/60 rounded-2xl p-8 w-80"
          style={{ animation: 'fadeInUp 0.8s ease-out 0.5s both' }}
        >
          <form onSubmit={handleEmailAuth} className="flex flex-col gap-3">
            <input
              type="email"
              placeholder="이메일"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              disabled={loading}
              className="px-4 py-3 bg-gray-800/70 text-white rounded-lg border border-gray-700/50 placeholder-gray-500 focus:border-indigo-500/70 focus:ring-1 focus:ring-indigo-500/30 focus:outline-none transition-all duration-200 disabled:opacity-50 text-sm"
            />
            <input
              type="password"
              placeholder="비밀번호"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              disabled={loading}
              className="px-4 py-3 bg-gray-800/70 text-white rounded-lg border border-gray-700/50 placeholder-gray-500 focus:border-indigo-500/70 focus:ring-1 focus:ring-indigo-500/30 focus:outline-none transition-all duration-200 disabled:opacity-50 text-sm"
            />
            <button
              type="submit"
              disabled={loading}
              className="mt-1 px-6 py-3 bg-gradient-to-r from-indigo-600 to-purple-600 text-white rounded-lg font-medium hover:from-indigo-500 hover:to-purple-500 active:from-indigo-700 active:to-purple-700 transition-all duration-200 disabled:opacity-50 shadow-lg shadow-indigo-900/30 text-sm"
            >
              {isSignUp ? '회원가입' : '로그인'}
            </button>
          </form>

          <button
            type="button"
            onClick={() => { setIsSignUp(!isSignUp); setError(null); }}
            disabled={loading}
            className="mt-3 w-full text-gray-500 text-xs hover:text-indigo-300 transition-colors duration-200"
          >
            {isSignUp ? '이미 계정이 있으신가요? 로그인' : '계정이 없으신가요? 회원가입'}
          </button>

          {/* Divider with light/dark motif */}
          <div className="flex items-center gap-3 my-5">
            <div className="flex-1 h-px bg-gradient-to-r from-transparent via-indigo-700/40 to-transparent" />
            <div className="flex items-center gap-1.5">
              <div className="w-1.5 h-1.5 rounded-full bg-indigo-400/60" />
              <span className="text-gray-600 text-xs tracking-wider">또는</span>
              <div className="w-1.5 h-1.5 rounded-full bg-amber-400/60" />
            </div>
            <div className="flex-1 h-px bg-gradient-to-r from-transparent via-amber-700/30 to-transparent" />
          </div>

          <button
            onClick={handleGoogleLogin}
            disabled={loading}
            className="w-full px-6 py-3 bg-white/95 text-gray-800 rounded-lg font-medium hover:bg-white active:bg-gray-100 transition-all duration-200 disabled:opacity-50 flex items-center justify-center gap-2 text-sm shadow-sm"
          >
            <svg className="w-4 h-4" viewBox="0 0 24 24">
              <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92a5.06 5.06 0 0 1-2.2 3.32v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.1z"/>
              <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/>
              <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"/>
              <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"/>
            </svg>
            Google로 로그인
          </button>

          {/* Error message */}
          {error && (
            <div
              className="mt-4 px-3 py-2.5 bg-red-900/30 border border-red-800/40 rounded-lg"
              style={{ animation: 'fadeIn 0.3s ease-out' }}
            >
              <p className="text-red-300 text-xs leading-relaxed">{error}</p>
            </div>
          )}
        </div>

        {/* Version */}
        <p
          className="mt-8 text-gray-700 text-xs tracking-wider"
          style={{ animation: 'fadeIn 1s ease-out 1s both' }}
        >
          v0.1.0
        </p>
      </div>
    </div>
  );
}

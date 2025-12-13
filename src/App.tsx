import { useState } from 'react';
import { useTournament } from './hooks/useTournament';
import { useTimer } from './hooks/useTimer';
import { DisplayView } from './components/DisplayView';
import { AdminView } from './components/AdminView';

function App() {
  const [viewMode, setViewMode] = useState<'display' | 'admin'>('display');
  const { state, derived, actions, loading } = useTournament();
  
  const { timeRemainingFormatted } = useTimer(state, () => {
    actions.nextLevel();
  });
  
  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-950 via-slate-900 to-indigo-950 text-white flex items-center justify-center">
        <div className="text-center">
          <div className="w-16 h-16 mx-auto mb-6 rounded-full border-4 border-indigo-500/30 border-t-indigo-500 animate-spin" />
          <div className="text-2xl font-semibold gradient-text">Loading tournament...</div>
        </div>
      </div>
    );
  }
  
  return (
    <div className="dark">
      {/* View mode toggle */}
      <div className="fixed top-4 right-4 z-50">
        <button
          onClick={() => setViewMode(viewMode === 'display' ? 'admin' : 'display')}
          className="group relative overflow-hidden bg-white/10 backdrop-blur-xl border border-white/20 
                     text-white font-semibold py-3 px-5 rounded-2xl shadow-2xl
                     transition-all duration-300 ease-out
                     hover:bg-white/20 hover:border-white/30 hover:shadow-[0_0_30px_rgba(99,102,241,0.3)]
                     hover:-translate-y-0.5 active:translate-y-0"
        >
          <span className="relative z-10 flex items-center gap-2">
            {viewMode === 'display' ? (
              <>
                <svg className="w-5 h-5 transition-transform group-hover:rotate-90" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" />
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                </svg>
                Admin
              </>
            ) : (
              <>
                <svg className="w-5 h-5 transition-transform group-hover:scale-110" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9.75 17L9 20l-1 1h8l-1-1-.75-3M3 13h18M5 17h14a2 2 0 002-2V5a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                </svg>
                Display
              </>
            )}
          </span>
          <div className="absolute inset-0 bg-gradient-to-r from-indigo-500/0 via-indigo-500/10 to-indigo-500/0 
                          translate-x-[-100%] group-hover:translate-x-[100%] transition-transform duration-700" />
        </button>
      </div>
      
      {/* Render appropriate view */}
      {viewMode === 'display' ? (
        <DisplayView
          state={state}
          derived={derived}
          actions={actions}
          timeRemainingFormatted={timeRemainingFormatted}
        />
      ) : (
        <AdminView
          state={state}
          derived={derived}
          actions={actions}
          timeRemainingFormatted={timeRemainingFormatted}
        />
      )}
    </div>
  );
}

export default App;

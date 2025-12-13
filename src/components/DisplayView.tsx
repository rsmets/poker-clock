import { TournamentState, DerivedValues } from '../types';
import { TournamentActions } from '../hooks/useTournament';
import { formatBlind } from '../utils/formatting';

interface DisplayViewProps {
  state: TournamentState;
  derived: DerivedValues;
  actions: TournamentActions;
  timeRemainingFormatted: string;
}

export function DisplayView({ state, derived, actions, timeRemainingFormatted }: DisplayViewProps) {
  const { currentLevel, nextLevel, averageStack, isBreak, isRegistrationOpen } = derived;
  
  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-950 via-slate-900 to-indigo-950 text-white p-8 overflow-hidden">
      {/* Animated background elements */}
      <div className="fixed inset-0 overflow-hidden pointer-events-none">
        <div className="absolute -top-40 -right-40 w-80 h-80 bg-indigo-500/20 rounded-full blur-3xl animate-pulse-slow" />
        <div className="absolute -bottom-40 -left-40 w-96 h-96 bg-purple-500/20 rounded-full blur-3xl animate-pulse-slow" style={{ animationDelay: '1s' }} />
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-blue-500/10 rounded-full blur-3xl animate-pulse-slow" style={{ animationDelay: '2s' }} />
      </div>

      <div className="relative z-10">
        {/* Tournament Name Header */}
        <div className="text-center mb-6">
          <h1 className="text-4xl md:text-5xl font-bold mb-3 gradient-text animate-float">
            {state.name}
          </h1>
          
          {/* Status Indicators */}
          <div className="flex justify-center gap-3 flex-wrap">
            <span className={`${isRegistrationOpen ? 'status-badge-success' : 'status-badge-danger'} hover:scale-105 transition-transform`}>
              {isRegistrationOpen ? '✓ Registration Open' : '✕ Registration Closed'}
            </span>
            {state.status === 'running' && !state.isPaused && (
              <span className="status-badge-info animate-pulse">● Running</span>
            )}
            {state.isPaused && (
              <span className="status-badge-warning">⏸ Paused</span>
            )}
            {isBreak && (
              <span className="status-badge-purple animate-bounce-subtle">☕ Break Time</span>
            )}
          </div>
        </div>
        
        {/* Main Display Area */}
        <div className="max-w-7xl mx-auto">
          {/* Current Level Label - Smaller */}
          <div className="text-center mb-2">
            <span className="text-2xl md:text-3xl text-white/50 uppercase tracking-widest">
              {isBreak ? (currentLevel?.label || 'Break') : `Level ${currentLevel?.index || 1}`}
            </span>
          </div>
          
          {/* Current Blinds - BIGGEST and most prominent */}
          {!isBreak && currentLevel && (
            <div className="text-center mb-6">
              <div className="glass-card inline-block px-12 py-6">
                <div className="text-7xl md:text-8xl lg:text-9xl font-bold">
                  <span className="bg-gradient-to-r from-emerald-400 to-teal-400 bg-clip-text text-transparent">
                    {formatBlind(currentLevel.smallBlind)} / {formatBlind(currentLevel.bigBlind)}
                  </span>
                </div>
                {currentLevel.ante && currentLevel.ante > 0 && (
                  <div className="mt-3 text-3xl md:text-4xl bg-gradient-to-r from-amber-400 to-orange-400 bg-clip-text text-transparent">
                    Ante: {formatBlind(currentLevel.ante)}
                  </div>
                )}
              </div>
            </div>
          )}
          
          {/* Break display when on break */}
          {isBreak && (
            <div className="text-center mb-6">
              <div className="glass-card inline-block px-12 py-8">
                <div className="text-6xl md:text-7xl font-bold bg-gradient-to-r from-purple-400 to-pink-400 bg-clip-text text-transparent">
                  {currentLevel?.label || 'Break'}
                </div>
              </div>
            </div>
          )}
          
          {/* Timer Display */}
          <div className="text-center mb-8">
            <div className="glass-card inline-block px-12 py-6 glow-blue animate-glow">
              <div className="text-7xl md:text-8xl lg:text-9xl timer-display">
                {timeRemainingFormatted}
              </div>
            </div>
          </div>
          
          {/* Quick Controls - Added back! */}
          <div className="flex justify-center gap-4 mb-8 flex-wrap">
            {state.status === 'setup' && (
              <button onClick={actions.start} className="btn-success text-lg">
                <span className="flex items-center gap-2">
                  <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
                    <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM9.555 7.168A1 1 0 008 8v4a1 1 0 001.555.832l3-2a1 1 0 000-1.664l-3-2z" clipRule="evenodd" />
                  </svg>
                  Start
                </span>
              </button>
            )}
            
            {state.status === 'running' && !state.isPaused && (
              <button onClick={actions.pause} className="btn-warning text-lg">
                <span className="flex items-center gap-2">
                  <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
                    <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zM7 8a1 1 0 012 0v4a1 1 0 11-2 0V8zm5-1a1 1 0 00-1 1v4a1 1 0 102 0V8a1 1 0 00-1-1z" clipRule="evenodd" />
                  </svg>
                  Pause
                </span>
              </button>
            )}
            
            {state.isPaused && (
              <button onClick={actions.resume} className="btn-primary text-lg">
                <span className="flex items-center gap-2">
                  <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
                    <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM9.555 7.168A1 1 0 008 8v4a1 1 0 001.555.832l3-2a1 1 0 000-1.664l-3-2z" clipRule="evenodd" />
                  </svg>
                  Resume
                </span>
              </button>
            )}
            
            {/* Level Navigation with Timer Skip Controls */}
            <div className="flex items-center gap-2">
              {/* Skip Timer Backward Button - adds 30 seconds to the timer */}
              <button
                onClick={() => actions.skipTimer(-30)}
                disabled={state.status !== 'running' || state.isPaused || state.levelStartedAt === null}
                className="btn-secondary text-sm px-3 py-2 disabled:opacity-40 disabled:cursor-not-allowed"
                title="Add 30 seconds to the current level timer"
              >
                <span className="flex items-center gap-1">
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                  -30s
                </span>
              </button>
              
              <button
                onClick={actions.prevLevel}
                disabled={state.currentLevelIndex === 0}
                className="btn-secondary text-lg disabled:opacity-40 disabled:cursor-not-allowed"
              >
                <span className="flex items-center gap-2">
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
                  </svg>
                  Prev
                </span>
              </button>
            </div>
            
            <div className="flex items-center gap-2">
              <button
                onClick={actions.nextLevel}
                disabled={state.currentLevelIndex >= state.levels.length - 1}
                className="btn-secondary text-lg disabled:opacity-40 disabled:cursor-not-allowed"
              >
                <span className="flex items-center gap-2">
                  Next
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                  </svg>
                </span>
              </button>
              
              {/* Skip Timer Forward Button - reduces timer by 30 seconds */}
              <button
                onClick={() => actions.skipTimer(30)}
                disabled={state.status !== 'running' || state.isPaused || state.levelStartedAt === null}
                className="btn-secondary text-sm px-3 py-2 disabled:opacity-40 disabled:cursor-not-allowed"
                title="Skip ahead 30 seconds in the current level timer"
              >
                <span className="flex items-center gap-1">
                  +30s
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
                  </svg>
                </span>
              </button>
            </div>
          </div>
          
          {/* Player Controls - Added back! */}
          <div className="flex justify-center gap-4 mb-8">
            <button
              onClick={actions.eliminatePlayer}
              disabled={state.playersRemaining <= 0}
              className="btn-danger disabled:opacity-40 disabled:cursor-not-allowed"
            >
              <span className="flex items-center gap-2">
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20 12H4" />
                </svg>
                Player Out
              </span>
            </button>
            
            <button
              onClick={actions.addNewPlayer}
              disabled={!isRegistrationOpen}
              className="btn-success disabled:opacity-40 disabled:cursor-not-allowed"
              title={isRegistrationOpen ? "Add new player" : "Registration closed"}
            >
              <span className="flex items-center gap-2">
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
                </svg>
                Add Player
              </span>
            </button>
          </div>
          
          {/* Next Level Display */}
          {nextLevel && (
            <div className="text-center mb-8">
              <div className="glass-card-hover inline-block px-6 py-4 cursor-default">
                <div className="text-lg text-white/50 mb-1 uppercase tracking-widest">Next</div>
                {nextLevel.isBreak ? (
                  <div className="text-2xl md:text-3xl font-bold bg-gradient-to-r from-purple-400 to-pink-400 bg-clip-text text-transparent">
                    {nextLevel.label || 'Break'}
                  </div>
                ) : (
                  <div className="text-2xl md:text-3xl font-bold text-white/80">
                    {formatBlind(nextLevel.smallBlind)} / {formatBlind(nextLevel.bigBlind)}
                    {nextLevel.ante && nextLevel.ante > 0 && (
                      <span className="ml-3 text-amber-400/80">Ante: {formatBlind(nextLevel.ante)}</span>
                    )}
                  </div>
                )}
              </div>
            </div>
          )}
          
          {/* Stats Display */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="stat-card group">
              <div className="text-sm text-white/50 mb-1 uppercase tracking-wider group-hover:text-white/70 transition-colors">
                Total Entries
              </div>
              <div className="text-4xl font-bold bg-gradient-to-r from-white to-white/80 bg-clip-text text-transparent">
                {state.totalEntrances.toLocaleString()}
              </div>
            </div>
            
            <div className="stat-card group">
              <div className="text-sm text-white/50 mb-1 uppercase tracking-wider group-hover:text-white/70 transition-colors">
                Players Remaining
              </div>
              <div className="text-4xl font-bold bg-gradient-to-r from-emerald-400 to-teal-400 bg-clip-text text-transparent">
                {state.playersRemaining.toLocaleString()}
              </div>
            </div>
            
            <div className="stat-card group">
              <div className="text-sm text-white/50 mb-1 uppercase tracking-wider group-hover:text-white/70 transition-colors">
                Average Stack
              </div>
              <div className="text-4xl font-bold bg-gradient-to-r from-cyan-400 to-blue-400 bg-clip-text text-transparent">
                {averageStack.toLocaleString()}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

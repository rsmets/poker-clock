import { useState } from 'react';
import { TournamentState } from '../types';
import { TournamentActions } from '../hooks/useTournament';

interface TournamentControlsProps {
  state: TournamentState;
  actions: TournamentActions;
}

export function TournamentControls({ state, actions }: TournamentControlsProps) {
  const [showJumpDialog, setShowJumpDialog] = useState(false);
  const [jumpToIndex, setJumpToIndex] = useState(0);
  
  const handleJumpToLevel = () => {
    if (window.confirm(`Jump to Level ${jumpToIndex + 1}? This will reset the level timer.`)) {
      actions.jumpToLevel(jumpToIndex);
      setShowJumpDialog(false);
    }
  };
  
  const handleReset = async () => {
    if (window.confirm('Reset tournament? This will clear all state and create a new demo tournament.')) {
      await actions.reset();
    }
  };
  
  return (
    <div className="glass-card p-6">
      <h2 className="text-2xl font-bold mb-6 flex items-center gap-3">
        <span className="w-10 h-10 rounded-xl bg-gradient-to-br from-indigo-500 to-purple-500 flex items-center justify-center">
          🎮
        </span>
        Tournament Controls
      </h2>
      
      {/* Main control buttons */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
        {state.status === 'setup' && (
          <button onClick={actions.start} className="btn-success text-lg">
            <span className="flex items-center justify-center gap-2">
              <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
                <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM9.555 7.168A1 1 0 008 8v4a1 1 0 001.555.832l3-2a1 1 0 000-1.664l-3-2z" clipRule="evenodd" />
              </svg>
              Start
            </span>
          </button>
        )}
        
        {state.status === 'running' && !state.isPaused && (
          <button onClick={actions.pause} className="btn-warning text-lg">
            <span className="flex items-center justify-center gap-2">
              <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
                <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zM7 8a1 1 0 012 0v4a1 1 0 11-2 0V8zm5-1a1 1 0 00-1 1v4a1 1 0 102 0V8a1 1 0 00-1-1z" clipRule="evenodd" />
              </svg>
              Pause
            </span>
          </button>
        )}
        
        {state.isPaused && (
          <button onClick={actions.resume} className="btn-primary text-lg">
            <span className="flex items-center justify-center gap-2">
              <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
                <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM9.555 7.168A1 1 0 008 8v4a1 1 0 001.555.832l3-2a1 1 0 000-1.664l-3-2z" clipRule="evenodd" />
              </svg>
              Resume
            </span>
          </button>
        )}
        
        <button
          onClick={actions.prevLevel}
          disabled={state.currentLevelIndex === 0}
          className="btn-secondary text-lg disabled:opacity-40 disabled:cursor-not-allowed disabled:hover:transform-none disabled:hover:shadow-none"
        >
          <span className="flex items-center justify-center gap-2">
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
            </svg>
            Previous
          </span>
        </button>
        
        <button
          onClick={actions.nextLevel}
          disabled={state.currentLevelIndex >= state.levels.length - 1}
          className="btn-secondary text-lg disabled:opacity-40 disabled:cursor-not-allowed disabled:hover:transform-none disabled:hover:shadow-none"
        >
          <span className="flex items-center justify-center gap-2">
            Next
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
            </svg>
          </span>
        </button>
        
        <button
          onClick={() => setShowJumpDialog(true)}
          className="btn-primary text-lg bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-500 hover:to-pink-500"
        >
          <span className="flex items-center justify-center gap-2">
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 5l7 7-7 7M5 5l7 7-7 7" />
            </svg>
            Jump
          </span>
        </button>
      </div>
      
      {/* Current level indicator */}
      <div className="text-center mb-6">
        <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white/5 border border-white/10">
          <span className="text-white/60">Currently on</span>
          <span className="font-bold text-white">Level {state.currentLevelIndex + 1}</span>
          <span className="text-white/60">of</span>
          <span className="font-bold text-white">{state.levels.length}</span>
        </div>
      </div>
      
      {/* Secondary actions */}
      <div className="flex justify-center">
        <button onClick={handleReset} className="btn-danger text-sm py-2 px-4">
          <span className="flex items-center gap-2">
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
            </svg>
            Reset Tournament
          </span>
        </button>
      </div>
      
      {/* Jump to level dialog */}
      {showJumpDialog && (
        <div className="modal-backdrop" onClick={() => setShowJumpDialog(false)}>
          <div className="modal-content" onClick={e => e.stopPropagation()}>
            <h3 className="text-2xl font-bold mb-6 gradient-text">Jump to Level</h3>
            <select
              value={jumpToIndex}
              onChange={(e) => setJumpToIndex(parseInt(e.target.value))}
              className="input-modern mb-6"
            >
              {state.levels.map((level, index) => (
                <option key={index} value={index} className="bg-slate-800">
                  Level {level.index}: {level.isBreak ? level.label : `${level.smallBlind}/${level.bigBlind}`}
                </option>
              ))}
            </select>
            <div className="flex gap-4">
              <button onClick={handleJumpToLevel} className="flex-1 btn-primary">
                Jump
              </button>
              <button onClick={() => setShowJumpDialog(false)} className="flex-1 btn-secondary">
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

import { useState, useEffect } from 'react';
import { TournamentState, DerivedValues } from '../types';
import { TournamentActions } from '../hooks/useTournament';

interface EntrantsEditorProps {
  state: TournamentState;
  derived: DerivedValues;
  actions: TournamentActions;
}

export function EntrantsEditor({ state, derived, actions }: EntrantsEditorProps) {
  const [totalEntrancesInput, setTotalEntrancesInput] = useState(state.totalEntrances.toString());
  const [playersRemainingInput, setPlayersRemainingInput] = useState(state.playersRemaining.toString());
  const [showHistory, setShowHistory] = useState(false);
  
  useEffect(() => {
    setTotalEntrancesInput(state.totalEntrances.toString());
  }, [state.totalEntrances]);
  
  useEffect(() => {
    setPlayersRemainingInput(state.playersRemaining.toString());
  }, [state.playersRemaining]);
  
  const handleTotalEntrancesChange = () => {
    const value = parseInt(totalEntrancesInput);
    if (isNaN(value) || value < 1) return;
    
    if (state.registrationClosedAt !== null) {
      const note = window.prompt('Registration is closed. Please provide a reason for this change:');
      if (!note) return;
      actions.updateTotalEntrances(value, note);
    } else {
      actions.updateTotalEntrances(value);
    }
  };
  
  const handlePlayersRemainingChange = () => {
    const value = parseInt(playersRemainingInput);
    if (isNaN(value) || value < 0 || value > state.totalEntrances) {
      alert(`Players remaining must be between 0 and ${state.totalEntrances}`);
      return;
    }
    actions.updatePlayersRemaining(value);
  };
  
  return (
    <div className="glass-card p-6">
      <h2 className="text-2xl font-bold mb-6 flex items-center gap-3">
        <span className="w-10 h-10 rounded-xl bg-gradient-to-br from-emerald-500 to-teal-500 flex items-center justify-center">
          👥
        </span>
        Entrants & Players
      </h2>
      
      {/* Registration status */}
      <div className="mb-6">
        <div className="flex items-center justify-between mb-4">
          <span className="text-white/60 uppercase tracking-wider text-sm">Registration Status</span>
          <span className={derived.isRegistrationOpen ? 'status-badge-success' : 'status-badge-danger'}>
            {derived.isRegistrationOpen ? '✓ Open' : '✕ Closed'}
          </span>
        </div>
        
        {derived.isRegistrationOpen ? (
          <button onClick={actions.closeRegistration} className="w-full btn-danger py-2">
            Close Registration
          </button>
        ) : (
          <button onClick={actions.openRegistration} className="w-full btn-success py-2">
            Reopen Registration
          </button>
        )}
      </div>
      
      {/* Total entrances editor */}
      <div className="mb-5">
        <label className="block text-sm text-white/50 mb-2 uppercase tracking-wider">
          Total Entrances
          {state.registrationClosedAt !== null && (
            <span className="text-amber-400 ml-2 normal-case">(requires note)</span>
          )}
        </label>
        <div className="flex gap-2">
          <input
            type="number"
            value={totalEntrancesInput}
            onChange={(e) => setTotalEntrancesInput(e.target.value)}
            className="input-modern flex-1"
            min="1"
          />
          <button onClick={handleTotalEntrancesChange} className="btn-success py-2 px-4">
            Update
          </button>
        </div>
      </div>
      
      {/* Players remaining editor */}
      <div className="mb-5">
        <label className="block text-sm text-white/50 mb-2 uppercase tracking-wider">Players Remaining</label>
        <div className="flex gap-2">
          <input
            type="number"
            value={playersRemainingInput}
            onChange={(e) => setPlayersRemainingInput(e.target.value)}
            className="input-modern flex-1"
            min="0"
            max={state.totalEntrances}
          />
          <button onClick={handlePlayersRemainingChange} className="btn-success py-2 px-4">
            Update
          </button>
        </div>
        <div className="flex gap-2 mt-3">
          <button
            onClick={actions.eliminatePlayer}
            disabled={state.playersRemaining <= 0}
            className="flex-1 btn-danger py-2 text-sm disabled:opacity-40 disabled:cursor-not-allowed"
          >
            <span className="flex items-center justify-center gap-1">
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20 12H4" />
              </svg>
              Eliminated
            </span>
          </button>
          <button
            onClick={actions.addNewPlayer}
            disabled={!derived.isRegistrationOpen}
            className="flex-1 btn-success py-2 text-sm disabled:opacity-40 disabled:cursor-not-allowed"
          >
            <span className="flex items-center justify-center gap-1">
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
              </svg>
              New Player
            </span>
          </button>
        </div>
      </div>
      
      {/* Average stack display */}
      <div className="glass-card p-5 mb-5 bg-gradient-to-br from-blue-500/10 to-indigo-500/10 border-blue-500/20">
        <div className="text-sm text-white/50 mb-1 uppercase tracking-wider">Average Stack</div>
        <div className="text-4xl font-bold bg-gradient-to-r from-cyan-400 to-blue-400 bg-clip-text text-transparent">
          {derived.averageStack.toLocaleString()}
        </div>
        <div className="text-xs text-white/30 mt-2">
          ({state.startingStack.toLocaleString()} × {state.totalEntrances}) / {state.playersRemaining}
        </div>
      </div>
      
      {/* Entrant history */}
      <div>
        <button
          onClick={() => setShowHistory(!showHistory)}
          className="flex items-center gap-2 text-indigo-400 hover:text-indigo-300 transition-colors mb-3"
        >
          <svg className={`w-4 h-4 transition-transform ${showHistory ? 'rotate-90' : ''}`} fill="currentColor" viewBox="0 0 20 20">
            <path fillRule="evenodd" d="M7.293 14.707a1 1 0 010-1.414L10.586 10 7.293 6.707a1 1 0 011.414-1.414l4 4a1 1 0 010 1.414l-4 4a1 1 0 01-1.414 0z" clipRule="evenodd" />
          </svg>
          View History ({state.entrantHistory.length} changes)
        </button>
        
        {showHistory && (
          <div className="glass-card p-4 max-h-64 overflow-y-auto">
            {state.entrantHistory.length === 0 ? (
              <div className="text-white/40 text-center py-4">No changes yet</div>
            ) : (
              <div className="space-y-3">
                {[...state.entrantHistory].reverse().map((entry, index) => (
                  <div key={index} className="p-3 rounded-lg bg-white/5 border border-white/5 hover:bg-white/10 transition-colors">
                    <div className="flex justify-between items-center">
                      <span className="font-medium text-white/80">
                        {entry.field === 'total_entrances' ? 'Total Entrances' : 'Players Remaining'}
                      </span>
                      <span className={`font-bold ${entry.delta > 0 ? 'text-emerald-400' : 'text-rose-400'}`}>
                        {entry.delta > 0 ? '+' : ''}{entry.delta}
                      </span>
                    </div>
                    <div className="text-white/40 text-xs mt-1">
                      {new Date(entry.timestamp).toLocaleString()}
                    </div>
                    {entry.note && (
                      <div className="text-amber-400/80 text-xs mt-2 p-2 rounded bg-amber-500/10">
                        Note: {entry.note}
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

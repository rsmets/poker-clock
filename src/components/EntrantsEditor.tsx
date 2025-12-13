import { useState, useEffect } from 'react';
import { TournamentState, DerivedValues } from '../types';
import { TournamentActions } from '../hooks/useTournament';

interface EntrantsEditorProps {
  state: TournamentState;
  derived: DerivedValues;
  actions: TournamentActions;
}

/**
 * Entrants and players editor
 * Requirements 3, 4: Entrants Tracking and Registration Management
 */
export function EntrantsEditor({ state, derived, actions }: EntrantsEditorProps) {
  const [totalEntrancesInput, setTotalEntrancesInput] = useState(state.totalEntrances.toString());
  const [playersRemainingInput, setPlayersRemainingInput] = useState(state.playersRemaining.toString());
  
  // Sync input fields when state changes (e.g., from +1/-1 buttons)
  useEffect(() => {
    setTotalEntrancesInput(state.totalEntrances.toString());
  }, [state.totalEntrances]);
  
  useEffect(() => {
    setPlayersRemainingInput(state.playersRemaining.toString());
  }, [state.playersRemaining]);
  const [showHistory, setShowHistory] = useState(false);
  
  const handleTotalEntrancesChange = () => {
    const value = parseInt(totalEntrancesInput);
    if (isNaN(value) || value < 1) return;
    
    // Require note if registration is closed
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
    <div className="bg-gray-800 rounded-lg p-6">
      <h2 className="text-2xl font-bold mb-4">Entrants & Players</h2>
      
      {/* Registration status - Requirement 4 */}
      <div className="mb-6">
        <div className="flex items-center justify-between mb-2">
          <span className="text-lg font-semibold">Registration Status:</span>
          <span className={`px-4 py-2 rounded font-bold ${derived.isRegistrationOpen ? 'bg-green-600' : 'bg-red-600'}`}>
            {derived.isRegistrationOpen ? 'Open' : 'Closed'}
          </span>
        </div>
        
        {derived.isRegistrationOpen ? (
          <button
            onClick={actions.closeRegistration}
            className="w-full bg-red-600 hover:bg-red-700 text-white font-bold py-2 px-4 rounded"
          >
            Close Registration
          </button>
        ) : (
          <button
            onClick={actions.openRegistration}
            className="w-full bg-green-600 hover:bg-green-700 text-white font-bold py-2 px-4 rounded"
          >
            Reopen Registration
          </button>
        )}
      </div>
      
      {/* Quick add buttons - Requirement 4.4 */}
      {derived.isRegistrationOpen && (
        <div className="mb-6">
          <label className="block text-sm font-medium mb-2">Quick Add Entrants</label>
          <div className="flex gap-2">
            <button
              onClick={() => actions.addEntrances(1)}
              className="flex-1 bg-blue-600 hover:bg-blue-700 text-white font-bold py-2 px-4 rounded"
            >
              +1
            </button>
            <button
              onClick={() => actions.addEntrances(5)}
              className="flex-1 bg-blue-600 hover:bg-blue-700 text-white font-bold py-2 px-4 rounded"
            >
              +5
            </button>
            <button
              onClick={() => actions.addEntrances(10)}
              className="flex-1 bg-blue-600 hover:bg-blue-700 text-white font-bold py-2 px-4 rounded"
            >
              +10
            </button>
          </div>
        </div>
      )}
      
      {/* Total entrances editor - Requirement 3 */}
      <div className="mb-4">
        <label className="block text-sm font-medium mb-2">
          Total Entrances
          {state.registrationClosedAt !== null && (
            <span className="text-yellow-400 ml-2">(Locked - requires note)</span>
          )}
        </label>
        <div className="flex gap-2">
          <input
            type="number"
            value={totalEntrancesInput}
            onChange={(e) => setTotalEntrancesInput(e.target.value)}
            className="flex-1 bg-gray-700 text-white rounded px-3 py-2"
            min="1"
          />
          <button
            onClick={handleTotalEntrancesChange}
            className="bg-green-600 hover:bg-green-700 text-white font-bold py-2 px-4 rounded"
          >
            Update
          </button>
        </div>
      </div>
      
      {/* Players remaining editor - Requirement 3 */}
      <div className="mb-4">
        <label className="block text-sm font-medium mb-2">Players Remaining</label>
        <div className="flex gap-2">
          <input
            type="number"
            value={playersRemainingInput}
            onChange={(e) => setPlayersRemainingInput(e.target.value)}
            className="flex-1 bg-gray-700 text-white rounded px-3 py-2"
            min="0"
            max={state.totalEntrances}
          />
          <button
            onClick={handlePlayersRemainingChange}
            className="bg-green-600 hover:bg-green-700 text-white font-bold py-2 px-4 rounded"
          >
            Update
          </button>
        </div>
        <div className="flex gap-2 mt-2">
          <button
            onClick={() => actions.updatePlayersRemaining(Math.max(0, state.playersRemaining - 1))}
            className="flex-1 bg-gray-600 hover:bg-gray-700 text-white font-bold py-2 px-4 rounded"
          >
            -1
          </button>
          <button
            onClick={() => actions.updatePlayersRemaining(Math.min(state.totalEntrances, state.playersRemaining + 1))}
            className="flex-1 bg-gray-600 hover:bg-gray-700 text-white font-bold py-2 px-4 rounded"
          >
            +1
          </button>
        </div>
      </div>
      
      {/* Average stack display - Requirement 3.3 */}
      <div className="bg-gray-700 rounded p-4 mb-4">
        <div className="text-sm text-gray-400 mb-1">Average Stack (computed)</div>
        <div className="text-3xl font-bold text-blue-400">
          {derived.averageStack.toLocaleString()}
        </div>
        <div className="text-xs text-gray-500 mt-1">
          ({state.startingStack.toLocaleString()} × {state.totalEntrances}) / {state.playersRemaining}
        </div>
      </div>
      
      {/* Entrant history - Requirement 3.1 */}
      <div>
        <button
          onClick={() => setShowHistory(!showHistory)}
          className="text-blue-400 hover:text-blue-300 mb-2"
        >
          {showHistory ? '▼' : '▶'} View Entrant History ({state.entrantHistory.length} changes)
        </button>
        
        {showHistory && (
          <div className="bg-gray-700 rounded p-4 max-h-64 overflow-y-auto">
            {state.entrantHistory.length === 0 ? (
              <div className="text-gray-400 text-center">No changes yet</div>
            ) : (
              <div className="space-y-2">
                {[...state.entrantHistory].reverse().map((entry, index) => (
                  <div key={index} className="text-sm border-b border-gray-600 pb-2">
                    <div className="flex justify-between">
                      <span className="font-medium">
                        {entry.field === 'total_entrances' ? 'Total Entrances' : 'Players Remaining'}
                      </span>
                      <span className={entry.delta > 0 ? 'text-green-400' : 'text-red-400'}>
                        {entry.delta > 0 ? '+' : ''}{entry.delta}
                      </span>
                    </div>
                    <div className="text-gray-400 text-xs">
                      {new Date(entry.timestamp).toLocaleString()}
                    </div>
                    {entry.note && (
                      <div className="text-yellow-400 text-xs mt-1">Note: {entry.note}</div>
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

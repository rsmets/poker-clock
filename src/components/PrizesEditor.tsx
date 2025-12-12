import { useState } from 'react';
import { TournamentState, DerivedValues, Payout } from '../types';
import { TournamentActions } from '../hooks/useTournament';

interface PrizesEditorProps {
  state: TournamentState;
  derived: DerivedValues;
  actions: TournamentActions;
}

/**
 * Prize pool management editor
 * Requirement 5: Prize Pool Management
 */
export function PrizesEditor({ state, derived, actions }: PrizesEditorProps) {
  const [editingPayouts, setEditingPayouts] = useState<Payout[]>(state.payouts);
  const [itmInput, setItmInput] = useState(state.itmPlaces.toString());
  
  // Calculate expected total pool (example: entry fee * entries)
  // This is just a warning/guidance feature
  const entryFeeGuess = 100; // Could be made configurable
  const expectedPool = state.totalEntrances * entryFeeGuess;
  const payoutDifference = Math.abs(derived.totalPayout - expectedPool);
  const showWarning = state.prizesEnabled && payoutDifference > expectedPool * 0.1;
  
  const handleEnablePrizes = () => {
    if (state.registrationClosedAt === null) {
      alert('Cannot enable prizes while registration is open. Please close registration first.');
      return;
    }
    actions.enablePrizes();
  };
  
  const handleUpdateItm = () => {
    const value = parseInt(itmInput);
    if (isNaN(value) || value < 0) return;
    actions.setItmPlaces(value);
  };
  
  const handleAddPayout = () => {
    const newPayout: Payout = {
      placeStart: editingPayouts.length > 0 ? editingPayouts[editingPayouts.length - 1].placeEnd + 1 : 1,
      placeEnd: editingPayouts.length > 0 ? editingPayouts[editingPayouts.length - 1].placeEnd + 1 : 1,
      amount: 0,
    };
    setEditingPayouts([...editingPayouts, newPayout]);
  };
  
  const handleRemovePayout = (index: number) => {
    setEditingPayouts(editingPayouts.filter((_, i) => i !== index));
  };
  
  const handleUpdatePayout = (index: number, field: keyof Payout, value: number) => {
    const newPayouts = [...editingPayouts];
    newPayouts[index] = { ...newPayouts[index], [field]: value };
    setEditingPayouts(newPayouts);
  };
  
  const handleSavePayouts = () => {
    actions.updatePayouts(editingPayouts);
  };
  
  // Calculate total from editing payouts
  const editingTotal = editingPayouts.reduce((sum, payout) => {
    const count = payout.placeEnd - payout.placeStart + 1;
    return sum + (payout.amount * count);
  }, 0);
  
  return (
    <div className="bg-gray-800 rounded-lg p-6">
      <h2 className="text-2xl font-bold mb-4">Prize Pool Management</h2>
      
      {/* Enable prizes button - Property 10 guard */}
      {!state.prizesEnabled && (
        <div className="mb-6">
          {derived.isRegistrationOpen ? (
            <div className="bg-yellow-900 border border-yellow-600 rounded p-4 mb-4">
              <p className="text-yellow-200">
                ⚠️ Prizes cannot be enabled while registration is open. Close registration first.
              </p>
            </div>
          ) : (
            <button
              onClick={handleEnablePrizes}
              className="w-full bg-green-600 hover:bg-green-700 text-white font-bold py-3 px-4 rounded"
            >
              Enable Prize Pool
            </button>
          )}
        </div>
      )}
      
      {state.prizesEnabled && (
        <>
          <button
            onClick={actions.disablePrizes}
            className="w-full bg-red-600 hover:bg-red-700 text-white font-bold py-2 px-4 rounded mb-6"
          >
            Disable Prize Pool
          </button>
          
          {/* ITM places */}
          <div className="mb-6">
            <label className="block text-sm font-medium mb-2">In The Money (ITM) Places</label>
            <div className="flex gap-2">
              <input
                type="number"
                value={itmInput}
                onChange={(e) => setItmInput(e.target.value)}
                className="flex-1 bg-gray-700 text-white rounded px-3 py-2"
                min="0"
              />
              <button
                onClick={handleUpdateItm}
                className="bg-green-600 hover:bg-green-700 text-white font-bold py-2 px-4 rounded"
              >
                Update
              </button>
            </div>
          </div>
          
          {/* Payout structure */}
          <div className="mb-6">
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-xl font-semibold">Payout Structure</h3>
              <button
                onClick={handleAddPayout}
                className="bg-blue-600 hover:bg-blue-700 text-white font-bold py-1 px-3 rounded text-sm"
              >
                + Add Row
              </button>
            </div>
            
            <div className="space-y-2 mb-4">
              {editingPayouts.map((payout, index) => (
                <div key={index} className="flex gap-2 items-center">
                  <div className="flex-1 flex gap-2 items-center">
                    <span className="text-sm">Place:</span>
                    <input
                      type="number"
                      value={payout.placeStart}
                      onChange={(e) => handleUpdatePayout(index, 'placeStart', parseInt(e.target.value))}
                      className="w-20 bg-gray-700 rounded px-2 py-1 text-sm"
                      min="1"
                    />
                    <span className="text-sm">to</span>
                    <input
                      type="number"
                      value={payout.placeEnd}
                      onChange={(e) => handleUpdatePayout(index, 'placeEnd', parseInt(e.target.value))}
                      className="w-20 bg-gray-700 rounded px-2 py-1 text-sm"
                      min="1"
                    />
                    <span className="text-sm">Amount:</span>
                    <input
                      type="number"
                      value={payout.amount}
                      onChange={(e) => handleUpdatePayout(index, 'amount', parseInt(e.target.value))}
                      className="flex-1 bg-gray-700 rounded px-2 py-1 text-sm"
                      min="0"
                    />
                  </div>
                  <button
                    onClick={() => handleRemovePayout(index)}
                    className="bg-red-600 hover:bg-red-700 text-white py-1 px-2 rounded text-sm"
                  >
                    Remove
                  </button>
                </div>
              ))}
            </div>
            
            {editingPayouts.length === 0 && (
              <div className="text-gray-400 text-center py-4">
                No payout structure defined. Click "Add Row" to add payouts.
              </div>
            )}
            
            <button
              onClick={handleSavePayouts}
              className="w-full bg-green-600 hover:bg-green-700 text-white font-bold py-2 px-4 rounded"
            >
              Save Payout Structure
            </button>
          </div>
          
          {/* Total payout display - Property 11 */}
          <div className="bg-gray-700 rounded p-4">
            <div className="text-sm text-gray-400 mb-1">Total Payout</div>
            <div className="text-3xl font-bold text-green-400">
              ${editingTotal.toLocaleString()}
            </div>
            
            {/* Warning for inconsistent payout - Requirement 5.5 */}
            {showWarning && (
              <div className="mt-4 bg-yellow-900 border border-yellow-600 rounded p-3">
                <p className="text-yellow-200 text-sm">
                  ⚠️ Warning: Total payout (${derived.totalPayout.toLocaleString()}) seems inconsistent 
                  with expected pool based on {state.totalEntrances} entries. Please verify.
                </p>
              </div>
            )}
          </div>
        </>
      )}
    </div>
  );
}

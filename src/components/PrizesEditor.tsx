import { useState } from 'react';
import { TournamentState, DerivedValues, Payout } from '../types';
import { TournamentActions } from '../hooks/useTournament';

interface PrizesEditorProps {
  state: TournamentState;
  derived: DerivedValues;
  actions: TournamentActions;
}

export function PrizesEditor({ state, derived, actions }: PrizesEditorProps) {
  const [editingPayouts, setEditingPayouts] = useState<Payout[]>(state.payouts);
  const [itmInput, setItmInput] = useState(state.itmPlaces.toString());
  
  const entryFeeGuess = 100;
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
  
  const editingTotal = editingPayouts.reduce((sum, payout) => {
    const count = payout.placeEnd - payout.placeStart + 1;
    return sum + (payout.amount * count);
  }, 0);
  
  return (
    <div className="glass-card p-6">
      <h2 className="text-2xl font-bold mb-6 flex items-center gap-3">
        <span className="w-10 h-10 rounded-xl bg-gradient-to-br from-amber-500 to-orange-500 flex items-center justify-center">
          🏆
        </span>
        Prize Pool
      </h2>
      
      {/* Enable prizes button */}
      {!state.prizesEnabled && (
        <div className="mb-6">
          {derived.isRegistrationOpen ? (
            <div className="p-4 rounded-xl bg-amber-500/10 border border-amber-500/20 mb-4">
              <p className="text-amber-400 flex items-center gap-2">
                <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
                  <path fillRule="evenodd" d="M8.257 3.099c.765-1.36 2.722-1.36 3.486 0l5.58 9.92c.75 1.334-.213 2.98-1.742 2.98H4.42c-1.53 0-2.493-1.646-1.743-2.98l5.58-9.92zM11 13a1 1 0 11-2 0 1 1 0 012 0zm-1-8a1 1 0 00-1 1v3a1 1 0 002 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
                </svg>
                Close registration first to enable prizes
              </p>
            </div>
          ) : (
            <button onClick={handleEnablePrizes} className="w-full btn-success">
              <span className="flex items-center justify-center gap-2">
                <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
                  <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                </svg>
                Enable Prize Pool
              </span>
            </button>
          )}
        </div>
      )}
      
      {state.prizesEnabled && (
        <>
          <button onClick={actions.disablePrizes} className="w-full btn-danger py-2 mb-6 text-sm">
            Disable Prize Pool
          </button>
          
          {/* ITM places */}
          <div className="mb-6">
            <label className="block text-sm text-white/50 mb-2 uppercase tracking-wider">ITM Places</label>
            <div className="flex gap-2">
              <input
                type="number"
                value={itmInput}
                onChange={(e) => setItmInput(e.target.value)}
                className="input-modern flex-1"
                min="0"
              />
              <button onClick={handleUpdateItm} className="btn-success py-2 px-4">
                Update
              </button>
            </div>
          </div>
          
          {/* Payout structure */}
          <div className="mb-6">
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-lg font-semibold text-white/80">Payout Structure</h3>
              <button onClick={handleAddPayout} className="btn-primary py-1 px-3 text-sm">
                + Add Row
              </button>
            </div>
            
            <div className="space-y-3 mb-4">
              {editingPayouts.map((payout, index) => (
                <div key={index} className="flex gap-2 items-center p-3 rounded-xl bg-white/5 border border-white/5 hover:bg-white/10 transition-colors">
                  <div className="flex-1 grid grid-cols-3 gap-2 items-center text-sm">
                    <div>
                      <span className="text-white/40 text-xs">Place</span>
                      <div className="flex items-center gap-1">
                        <input
                          type="number"
                          value={payout.placeStart}
                          onChange={(e) => handleUpdatePayout(index, 'placeStart', parseInt(e.target.value))}
                          className="w-14 bg-white/10 border border-white/10 rounded-lg px-2 py-1 text-center focus:outline-none focus:border-indigo-500/50"
                          min="1"
                        />
                        <span className="text-white/40">-</span>
                        <input
                          type="number"
                          value={payout.placeEnd}
                          onChange={(e) => handleUpdatePayout(index, 'placeEnd', parseInt(e.target.value))}
                          className="w-14 bg-white/10 border border-white/10 rounded-lg px-2 py-1 text-center focus:outline-none focus:border-indigo-500/50"
                          min="1"
                        />
                      </div>
                    </div>
                    <div className="col-span-2">
                      <span className="text-white/40 text-xs">Amount</span>
                      <input
                        type="number"
                        value={payout.amount}
                        onChange={(e) => handleUpdatePayout(index, 'amount', parseInt(e.target.value))}
                        className="w-full bg-white/10 border border-white/10 rounded-lg px-3 py-1 focus:outline-none focus:border-indigo-500/50"
                        min="0"
                      />
                    </div>
                  </div>
                  <button
                    onClick={() => handleRemovePayout(index)}
                    className="p-2 rounded-lg bg-rose-500/20 text-rose-400 hover:bg-rose-500/30 transition-colors"
                  >
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                    </svg>
                  </button>
                </div>
              ))}
            </div>
            
            {editingPayouts.length === 0 && (
              <div className="text-white/40 text-center py-6 border border-dashed border-white/10 rounded-xl">
                No payout structure defined
              </div>
            )}
            
            <button onClick={handleSavePayouts} className="w-full btn-success py-2">
              Save Payout Structure
            </button>
          </div>
          
          {/* Total payout display */}
          <div className="glass-card p-5 bg-gradient-to-br from-emerald-500/10 to-teal-500/10 border-emerald-500/20">
            <div className="text-sm text-white/50 mb-1 uppercase tracking-wider">Total Payout</div>
            <div className="text-4xl font-bold bg-gradient-to-r from-emerald-400 to-teal-400 bg-clip-text text-transparent">
              ${editingTotal.toLocaleString()}
            </div>
            
            {showWarning && (
              <div className="mt-4 p-3 rounded-lg bg-amber-500/10 border border-amber-500/20">
                <p className="text-amber-400 text-sm flex items-start gap-2">
                  <svg className="w-5 h-5 flex-shrink-0 mt-0.5" fill="currentColor" viewBox="0 0 20 20">
                    <path fillRule="evenodd" d="M8.257 3.099c.765-1.36 2.722-1.36 3.486 0l5.58 9.92c.75 1.334-.213 2.98-1.742 2.98H4.42c-1.53 0-2.493-1.646-1.743-2.98l5.58-9.92zM11 13a1 1 0 11-2 0 1 1 0 012 0zm-1-8a1 1 0 00-1 1v3a1 1 0 002 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
                  </svg>
                  Total payout seems inconsistent with {state.totalEntrances} entries
                </p>
              </div>
            )}
          </div>
        </>
      )}
    </div>
  );
}

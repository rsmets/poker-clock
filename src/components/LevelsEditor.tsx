import { useState } from 'react';
import { TournamentState } from '../types';
import { TournamentActions } from '../hooks/useTournament';
import { Level } from '../types';
import { validateBlindProgression } from '../utils/validation';
import { formatBlind } from '../utils/formatting';

interface LevelsEditorProps {
  state: TournamentState;
  actions: TournamentActions;
}

/**
 * Level structure editor
 * Requirement 6: Level Structure Editor
 */
export function LevelsEditor({ state, actions }: LevelsEditorProps) {
  const [editingIndex, setEditingIndex] = useState<number | null>(null);
  const [editForm, setEditForm] = useState<Partial<Level>>({});
  const [showAddDialog, setShowAddDialog] = useState(false);
  
  const handleEdit = (index: number) => {
    setEditingIndex(index);
    setEditForm({ ...state.levels[index] });
  };
  
  const handleSave = () => {
    if (editingIndex === null) return;
    
    const newLevels = [...state.levels];
    newLevels[editingIndex] = {
      ...newLevels[editingIndex],
      ...editForm,
    };
    
    // Validate blind progression
    const validation = validateBlindProgression(newLevels);
    if (!validation.isValid) {
      const proceed = window.confirm(
        `Warning: Blind progression issues detected:\n${validation.errors.join('\n')}\n\nProceed anyway?`
      );
      if (!proceed) return;
    }
    
    actions.updateLevels(newLevels);
    setEditingIndex(null);
    setEditForm({});
  };
  
  const handleDelete = (index: number) => {
    if (!window.confirm(`Delete Level ${state.levels[index].index}?`)) return;
    
    const newLevels = state.levels.filter((_, i) => i !== index);
    actions.updateLevels(newLevels);
  };
  
  const handleAdd = () => {
    const lastLevel = state.levels[state.levels.length - 1];
    const newLevel: Level = {
      index: state.levels.length + 1,
      durationSeconds: lastLevel?.durationSeconds || 1200,
      smallBlind: lastLevel?.isBreak ? 100 : (lastLevel.smallBlind * 1.5),
      bigBlind: lastLevel?.isBreak ? 200 : (lastLevel.bigBlind * 1.5),
      ante: lastLevel?.ante,
      isBreak: false,
    };
    
    setEditForm(newLevel);
    setShowAddDialog(true);
  };
  
  const handleAddSave = () => {
    const newLevel: Level = {
      index: state.levels.length + 1,
      durationSeconds: Number(editForm.durationSeconds) || 1200,
      smallBlind: Number(editForm.smallBlind) || 0,
      bigBlind: Number(editForm.bigBlind) || 0,
      ante: editForm.ante ? Number(editForm.ante) : undefined,
      isBreak: editForm.isBreak || false,
      label: editForm.label,
    };
    
    const newLevels = [...state.levels, newLevel];
    
    // Validate blind progression
    const validation = validateBlindProgression(newLevels);
    if (!validation.isValid) {
      const proceed = window.confirm(
        `Warning: Blind progression issues detected:\n${validation.errors.join('\n')}\n\nProceed anyway?`
      );
      if (!proceed) return;
    }
    
    actions.updateLevels(newLevels);
    setShowAddDialog(false);
    setEditForm({});
  };
  
  const handleMoveUp = (index: number) => {
    if (index === 0) return;
    const newLevels = [...state.levels];
    [newLevels[index - 1], newLevels[index]] = [newLevels[index], newLevels[index - 1]];
    actions.updateLevels(newLevels);
  };
  
  const handleMoveDown = (index: number) => {
    if (index === state.levels.length - 1) return;
    const newLevels = [...state.levels];
    [newLevels[index], newLevels[index + 1]] = [newLevels[index + 1], newLevels[index]];
    actions.updateLevels(newLevels);
  };
  
  return (
    <div className="bg-gray-800 rounded-lg p-6">
      <div className="flex justify-between items-center mb-4">
        <h2 className="text-2xl font-bold">Level Structure</h2>
        <button
          onClick={handleAdd}
          className="bg-green-600 hover:bg-green-700 text-white font-bold py-2 px-4 rounded"
        >
          + Add Level
        </button>
      </div>
      
      <div className="overflow-x-auto">
        <table className="w-full text-left">
          <thead>
            <tr className="border-b border-gray-700">
              <th className="py-2 px-3">Level</th>
              <th className="py-2 px-3">Duration</th>
              <th className="py-2 px-3">Small Blind</th>
              <th className="py-2 px-3">Big Blind</th>
              <th className="py-2 px-3">Ante</th>
              <th className="py-2 px-3">Type</th>
              <th className="py-2 px-3">Actions</th>
            </tr>
          </thead>
          <tbody>
            {state.levels.map((level, index) => (
              <tr key={index} className={`border-b border-gray-700 ${state.currentLevelIndex === index ? 'bg-blue-900 bg-opacity-30' : ''}`}>
                {editingIndex === index ? (
                  <>
                    <td className="py-2 px-3">{level.index}</td>
                    <td className="py-2 px-3">
                      <input
                        type="number"
                        value={editForm.durationSeconds}
                        onChange={(e) => setEditForm({ ...editForm, durationSeconds: parseInt(e.target.value) })}
                        className="w-20 bg-gray-700 rounded px-2 py-1 text-sm"
                      />
                    </td>
                    <td className="py-2 px-3">
                      <input
                        type="number"
                        value={editForm.smallBlind}
                        onChange={(e) => setEditForm({ ...editForm, smallBlind: parseInt(e.target.value) })}
                        className="w-20 bg-gray-700 rounded px-2 py-1 text-sm"
                        disabled={editForm.isBreak}
                      />
                    </td>
                    <td className="py-2 px-3">
                      <input
                        type="number"
                        value={editForm.bigBlind}
                        onChange={(e) => setEditForm({ ...editForm, bigBlind: parseInt(e.target.value) })}
                        className="w-20 bg-gray-700 rounded px-2 py-1 text-sm"
                        disabled={editForm.isBreak}
                      />
                    </td>
                    <td className="py-2 px-3">
                      <input
                        type="number"
                        value={editForm.ante || ''}
                        onChange={(e) => setEditForm({ ...editForm, ante: e.target.value ? parseInt(e.target.value) : undefined })}
                        className="w-20 bg-gray-700 rounded px-2 py-1 text-sm"
                        disabled={editForm.isBreak}
                      />
                    </td>
                    <td className="py-2 px-3">
                      <label className="flex items-center">
                        <input
                          type="checkbox"
                          checked={editForm.isBreak}
                          onChange={(e) => setEditForm({ ...editForm, isBreak: e.target.checked })}
                          className="mr-2"
                        />
                        Break
                      </label>
                      {editForm.isBreak && (
                        <input
                          type="text"
                          value={editForm.label || ''}
                          onChange={(e) => setEditForm({ ...editForm, label: e.target.value })}
                          placeholder="Label"
                          className="w-full bg-gray-700 rounded px-2 py-1 text-sm mt-1"
                        />
                      )}
                    </td>
                    <td className="py-2 px-3">
                      <button
                        onClick={handleSave}
                        className="bg-green-600 hover:bg-green-700 text-white text-sm py-1 px-2 rounded mr-1"
                      >
                        Save
                      </button>
                      <button
                        onClick={() => {
                          setEditingIndex(null);
                          setEditForm({});
                        }}
                        className="bg-gray-600 hover:bg-gray-700 text-white text-sm py-1 px-2 rounded"
                      >
                        Cancel
                      </button>
                    </td>
                  </>
                ) : (
                  <>
                    <td className="py-2 px-3 font-bold">{level.index}</td>
                    <td className="py-2 px-3">{Math.floor(level.durationSeconds / 60)}m</td>
                    <td className="py-2 px-3">{level.isBreak ? '-' : formatBlind(level.smallBlind)}</td>
                    <td className="py-2 px-3">{level.isBreak ? '-' : formatBlind(level.bigBlind)}</td>
                    <td className="py-2 px-3">{level.ante ? formatBlind(level.ante) : '-'}</td>
                    <td className="py-2 px-3">
                      {level.isBreak ? (
                        <span className="text-purple-400">{level.label || 'Break'}</span>
                      ) : (
                        'Play'
                      )}
                    </td>
                    <td className="py-2 px-3">
                      <div className="flex gap-1">
                        <button
                          onClick={() => handleMoveUp(index)}
                          disabled={index === 0}
                          className="bg-gray-600 hover:bg-gray-700 disabled:opacity-50 text-white text-sm py-1 px-2 rounded"
                          title="Move up"
                        >
                          ↑
                        </button>
                        <button
                          onClick={() => handleMoveDown(index)}
                          disabled={index === state.levels.length - 1}
                          className="bg-gray-600 hover:bg-gray-700 disabled:opacity-50 text-white text-sm py-1 px-2 rounded"
                          title="Move down"
                        >
                          ↓
                        </button>
                        <button
                          onClick={() => handleEdit(index)}
                          className="bg-blue-600 hover:bg-blue-700 text-white text-sm py-1 px-2 rounded"
                        >
                          Edit
                        </button>
                        <button
                          onClick={() => handleDelete(index)}
                          className="bg-red-600 hover:bg-red-700 text-white text-sm py-1 px-2 rounded"
                        >
                          Del
                        </button>
                      </div>
                    </td>
                  </>
                )}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      
      {/* Add level dialog */}
      {showAddDialog && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-gray-800 rounded-lg p-6 max-w-md w-full mx-4">
            <h3 className="text-xl font-bold mb-4">Add New Level</h3>
            
            <div className="space-y-4">
              <div>
                <label className="block text-sm mb-1">Duration (seconds)</label>
                <input
                  type="number"
                  value={editForm.durationSeconds || 1200}
                  onChange={(e) => setEditForm({ ...editForm, durationSeconds: parseInt(e.target.value) })}
                  className="w-full bg-gray-700 rounded px-3 py-2"
                />
              </div>
              
              <div>
                <label className="flex items-center">
                  <input
                    type="checkbox"
                    checked={editForm.isBreak || false}
                    onChange={(e) => setEditForm({ ...editForm, isBreak: e.target.checked })}
                    className="mr-2"
                  />
                  This is a break
                </label>
              </div>
              
              {editForm.isBreak ? (
                <div>
                  <label className="block text-sm mb-1">Break Label</label>
                  <input
                    type="text"
                    value={editForm.label || ''}
                    onChange={(e) => setEditForm({ ...editForm, label: e.target.value })}
                    placeholder="Break"
                    className="w-full bg-gray-700 rounded px-3 py-2"
                  />
                </div>
              ) : (
                <>
                  <div>
                    <label className="block text-sm mb-1">Small Blind</label>
                    <input
                      type="number"
                      value={editForm.smallBlind || 0}
                      onChange={(e) => setEditForm({ ...editForm, smallBlind: parseInt(e.target.value) })}
                      className="w-full bg-gray-700 rounded px-3 py-2"
                    />
                  </div>
                  
                  <div>
                    <label className="block text-sm mb-1">Big Blind</label>
                    <input
                      type="number"
                      value={editForm.bigBlind || 0}
                      onChange={(e) => setEditForm({ ...editForm, bigBlind: parseInt(e.target.value) })}
                      className="w-full bg-gray-700 rounded px-3 py-2"
                    />
                  </div>
                  
                  <div>
                    <label className="block text-sm mb-1">Ante (optional)</label>
                    <input
                      type="number"
                      value={editForm.ante || ''}
                      onChange={(e) => setEditForm({ ...editForm, ante: e.target.value ? parseInt(e.target.value) : undefined })}
                      className="w-full bg-gray-700 rounded px-3 py-2"
                    />
                  </div>
                </>
              )}
            </div>
            
            <div className="flex gap-4 mt-6">
              <button
                onClick={handleAddSave}
                className="flex-1 bg-green-600 hover:bg-green-700 text-white font-bold py-2 px-4 rounded"
              >
                Add Level
              </button>
              <button
                onClick={() => {
                  setShowAddDialog(false);
                  setEditForm({});
                }}
                className="flex-1 bg-gray-600 hover:bg-gray-700 text-white font-bold py-2 px-4 rounded"
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

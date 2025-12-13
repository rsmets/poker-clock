import { useState, useRef } from 'react';
import { TournamentState } from '../types';
import { TournamentActions } from '../hooks/useTournament';
import { Level } from '../types';
import { validateBlindProgression } from '../utils/validation';
import { formatBlind } from '../utils/formatting';

interface LevelsEditorProps {
  state: TournamentState;
  actions: TournamentActions;
}

function parseBlindValue(str: string): number {
  // Handle k/K suffix (e.g., "1k" = 1000, "1.2k" = 1200)
  const kMatch = str.match(/^([\d.]+)k$/i);
  if (kMatch) {
    return Math.round(parseFloat(kMatch[1]) * 1000);
  }
  return parseInt(str, 10);
}

function parseLevelsFromText(text: string, defaultDuration: number = 20): { levels: Level[]; errors: string[] } {
  const lines = text.split('\n').filter(line => line.trim());
  const levels: Level[] = [];
  const errors: string[] = [];
  let currentDuration = defaultDuration; // Track duration changes
  
  lines.forEach((line, lineIndex) => {
    let trimmed = line.trim();
    if (!trimmed) return;
    
    // Skip comment lines (lines starting with // or wrapped in (( )))
    if (trimmed.startsWith('//') || trimmed.match(/^\(\(.*\)\)$/)) return;
    
    // Skip lines that are just annotations like ((REMOVE 5 Chips))
    if (trimmed.startsWith('((') || trimmed.startsWith('-') && trimmed.includes('((')) {
      // Check for duration change annotations like "15min LEVELS"
      const durationChange = trimmed.match(/(\d+)\s*min\s*LEVELS/i);
      if (durationChange) {
        currentDuration = parseInt(durationChange[1], 10);
      }
      return;
    }
    
    // Remove leading dash and timestamp if present (e.g., "- 0:00 - L01:" or "0:00 - L01:")
    trimmed = trimmed.replace(/^-?\s*\d+:\d+\s*-\s*/, '');
    
    // Extract any trailing notes in parentheses
    const noteMatch = trimmed.match(/\(([^)]+)\)\s*$/);
    const note = noteMatch ? noteMatch[1].trim() : undefined;
    trimmed = trimmed.replace(/\s*\([^)]+\)\s*$/, '');
    
    // Check for duration change in the note
    if (note) {
      const durationInNote = note.match(/(\d+)\s*min/i);
      if (durationInNote) {
        currentDuration = parseInt(durationInNote[1], 10);
      }
    }
    
    // Break format: "BREAK: duration [Label]"
    const breakMatch = trimmed.match(/^BREAK:\s*(\d+)(?:\s+(.+))?$/i);
    if (breakMatch) {
      const duration = parseInt(breakMatch[1], 10);
      const label = breakMatch[2]?.trim() || 'Break';
      levels.push({
        index: levels.length + 1,
        durationSeconds: duration * 60,
        smallBlind: 0,
        bigBlind: 0,
        isBreak: true,
        label,
      });
      return;
    }
    
    // Level format 1: "L##: duration/small/big[/ante]" (explicit duration)
    const levelMatch1 = trimmed.match(/^L(\d+):\s*(\d+)\/([\d.]+k?)\/([\d.]+k?)(?:\/([\d.]+k?))?$/i);
    if (levelMatch1) {
      const duration = parseInt(levelMatch1[2], 10);
      const smallBlind = parseBlindValue(levelMatch1[3]);
      const bigBlind = parseBlindValue(levelMatch1[4]);
      const ante = levelMatch1[5] ? parseBlindValue(levelMatch1[5]) : undefined;
      
      levels.push({
        index: levels.length + 1,
        durationSeconds: duration * 60,
        smallBlind,
        bigBlind,
        ante,
        isBreak: false,
        label: note,
      });
      return;
    }
    
    // Level format 2: "L##: small/big/ante" (uses current duration, ante = big blind style)
    const levelMatch2 = trimmed.match(/^L(\d+):\s*([\d.]+k?)\/([\d.]+k?)\/([\d.]+k?)$/i);
    if (levelMatch2) {
      const smallBlind = parseBlindValue(levelMatch2[2]);
      const bigBlind = parseBlindValue(levelMatch2[3]);
      const ante = parseBlindValue(levelMatch2[4]);
      
      levels.push({
        index: levels.length + 1,
        durationSeconds: currentDuration * 60,
        smallBlind,
        bigBlind,
        ante,
        isBreak: false,
        label: note,
      });
      return;
    }
    
    // Level format 3: "L##: small/big" (no ante)
    const levelMatch3 = trimmed.match(/^L(\d+):\s*([\d.]+k?)\/([\d.]+k?)$/i);
    if (levelMatch3) {
      const smallBlind = parseBlindValue(levelMatch3[2]);
      const bigBlind = parseBlindValue(levelMatch3[3]);
      
      levels.push({
        index: levels.length + 1,
        durationSeconds: currentDuration * 60,
        smallBlind,
        bigBlind,
        isBreak: false,
        label: note,
      });
      return;
    }
    
    // Only add error if line looks like it should be a level
    if (trimmed.match(/^L\d+/i) || trimmed.match(/^BREAK/i)) {
      errors.push(`Line ${lineIndex + 1}: Invalid format "${trimmed}"`);
    }
  });
  
  return { levels, errors };
}

export function LevelsEditor({ state, actions }: LevelsEditorProps) {
  const [editingIndex, setEditingIndex] = useState<number | null>(null);
  const [editForm, setEditForm] = useState<Partial<Level>>({});
  const [showAddDialog, setShowAddDialog] = useState(false);
  const [showImportDialog, setShowImportDialog] = useState(false);
  const [importText, setImportText] = useState('');
  const [importErrors, setImportErrors] = useState<string[]>([]);
  const fileInputRef = useRef<HTMLInputElement>(null);
  
  const handleEdit = (index: number) => {
    setEditingIndex(index);
    setEditForm({ ...state.levels[index] });
  };
  
  const handleSave = () => {
    if (editingIndex === null) return;
    
    const newLevels = [...state.levels];
    newLevels[editingIndex] = { ...newLevels[editingIndex], ...editForm };
    
    const validation = validateBlindProgression(newLevels);
    if (!validation.isValid) {
      const proceed = window.confirm(`Warning: Blind progression issues:\n${validation.errors.join('\n')}\n\nProceed anyway?`);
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
    const validation = validateBlindProgression(newLevels);
    if (!validation.isValid) {
      const proceed = window.confirm(`Warning: Blind progression issues:\n${validation.errors.join('\n')}\n\nProceed anyway?`);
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
  
  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    
    const reader = new FileReader();
    reader.onload = (event) => {
      const text = event.target?.result as string;
      setImportText(text);
      setImportErrors([]);
      setShowImportDialog(true);
    };
    reader.readAsText(file);
    if (fileInputRef.current) fileInputRef.current.value = '';
  };
  
  const handleImportPreview = () => {
    const { levels, errors } = parseLevelsFromText(importText);
    setImportErrors(errors);
    return { levels, errors };
  };
  
  const handleImportConfirm = (replace: boolean) => {
    const { levels } = parseLevelsFromText(importText);
    if (levels.length === 0) {
      setImportErrors(['No valid levels found']);
      return;
    }
    
    let newLevels: Level[];
    if (replace) {
      newLevels = levels;
    } else {
      newLevels = [...state.levels, ...levels].map((level, i) => ({ ...level, index: i + 1 }));
    }
    
    const validation = validateBlindProgression(newLevels);
    if (!validation.isValid) {
      const proceed = window.confirm(`Warning: Blind progression issues:\n${validation.errors.join('\n')}\n\nProceed anyway?`);
      if (!proceed) return;
    }
    
    actions.updateLevels(newLevels);
    setShowImportDialog(false);
    setImportText('');
    setImportErrors([]);
  };
  
  return (
    <div className="glass-card p-6">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-6">
        <h2 className="text-2xl font-bold flex items-center gap-3">
          <span className="w-10 h-10 rounded-xl bg-gradient-to-br from-violet-500 to-purple-500 flex items-center justify-center">
            📊
          </span>
          Level Structure
        </h2>
        <div className="flex gap-2 flex-wrap">
          <input type="file" ref={fileInputRef} onChange={handleFileSelect} accept=".txt,.csv" className="hidden" />
          <button onClick={() => fileInputRef.current?.click()} className="btn-secondary py-2 px-3 text-sm">
            <span className="flex items-center gap-1">
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12" />
              </svg>
              File
            </span>
          </button>
          <button onClick={() => { setImportText(''); setImportErrors([]); setShowImportDialog(true); }} className="btn-primary py-2 px-3 text-sm">
            <span className="flex items-center gap-1">
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
              </svg>
              Text
            </span>
          </button>
          <button onClick={handleAdd} className="btn-success py-2 px-3 text-sm">
            <span className="flex items-center gap-1">
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
              </svg>
              Add
            </span>
          </button>
        </div>
      </div>
      
      <div className="overflow-x-auto">
        <table className="modern-table">
          <thead>
            <tr>
              <th>Level</th>
              <th>Duration</th>
              <th>Small</th>
              <th>Big</th>
              <th>Ante</th>
              <th>Type</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {state.levels.map((level, index) => (
              <tr key={index} className={state.currentLevelIndex === index ? 'bg-indigo-500/10 border-l-2 border-l-indigo-500' : ''}>
                {editingIndex === index ? (
                  <>
                    <td className="font-bold">{level.index}</td>
                    <td>
                      <input type="number" value={editForm.durationSeconds} onChange={(e) => setEditForm({ ...editForm, durationSeconds: parseInt(e.target.value) })}
                        className="w-20 bg-white/10 border border-white/20 rounded-lg px-2 py-1 text-sm focus:outline-none focus:border-indigo-500" />
                    </td>
                    <td>
                      <input type="number" value={editForm.smallBlind} onChange={(e) => setEditForm({ ...editForm, smallBlind: parseInt(e.target.value) })}
                        className="w-20 bg-white/10 border border-white/20 rounded-lg px-2 py-1 text-sm focus:outline-none focus:border-indigo-500" disabled={editForm.isBreak} />
                    </td>
                    <td>
                      <input type="number" value={editForm.bigBlind} onChange={(e) => setEditForm({ ...editForm, bigBlind: parseInt(e.target.value) })}
                        className="w-20 bg-white/10 border border-white/20 rounded-lg px-2 py-1 text-sm focus:outline-none focus:border-indigo-500" disabled={editForm.isBreak} />
                    </td>
                    <td>
                      <input type="number" value={editForm.ante || ''} onChange={(e) => setEditForm({ ...editForm, ante: e.target.value ? parseInt(e.target.value) : undefined })}
                        className="w-20 bg-white/10 border border-white/20 rounded-lg px-2 py-1 text-sm focus:outline-none focus:border-indigo-500" disabled={editForm.isBreak} />
                    </td>
                    <td>
                      <label className="flex items-center gap-2 cursor-pointer">
                        <input type="checkbox" checked={editForm.isBreak} onChange={(e) => setEditForm({ ...editForm, isBreak: e.target.checked })}
                          className="w-4 h-4 rounded border-white/20 bg-white/10 text-indigo-500 focus:ring-indigo-500" />
                        <span className="text-sm">Break</span>
                      </label>
                      {editForm.isBreak && (
                        <input type="text" value={editForm.label || ''} onChange={(e) => setEditForm({ ...editForm, label: e.target.value })} placeholder="Label"
                          className="w-full mt-1 bg-white/10 border border-white/20 rounded-lg px-2 py-1 text-sm focus:outline-none focus:border-indigo-500" />
                      )}
                    </td>
                    <td>
                      <div className="flex gap-1">
                        <button onClick={handleSave} className="p-2 rounded-lg bg-emerald-500/20 text-emerald-400 hover:bg-emerald-500/30 transition-colors">
                          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" /></svg>
                        </button>
                        <button onClick={() => { setEditingIndex(null); setEditForm({}); }} className="p-2 rounded-lg bg-white/10 text-white/60 hover:bg-white/20 transition-colors">
                          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" /></svg>
                        </button>
                      </div>
                    </td>
                  </>
                ) : (
                  <>
                    <td className="font-bold">{level.index}</td>
                    <td>{Math.floor(level.durationSeconds / 60)}m</td>
                    <td>{level.isBreak ? '-' : formatBlind(level.smallBlind)}</td>
                    <td>{level.isBreak ? '-' : formatBlind(level.bigBlind)}</td>
                    <td>{level.ante ? formatBlind(level.ante) : '-'}</td>
                    <td>
                      {level.isBreak ? (
                        <span className="status-badge-purple text-xs py-1 px-2">{level.label || 'Break'}</span>
                      ) : (
                        <span className="text-white/60">Play</span>
                      )}
                    </td>
                    <td>
                      <div className="flex gap-1">
                        <button onClick={() => handleMoveUp(index)} disabled={index === 0}
                          className="p-2 rounded-lg bg-white/5 text-white/40 hover:bg-white/10 hover:text-white/60 disabled:opacity-30 transition-colors">
                          <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 15l7-7 7 7" /></svg>
                        </button>
                        <button onClick={() => handleMoveDown(index)} disabled={index === state.levels.length - 1}
                          className="p-2 rounded-lg bg-white/5 text-white/40 hover:bg-white/10 hover:text-white/60 disabled:opacity-30 transition-colors">
                          <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" /></svg>
                        </button>
                        <button onClick={() => handleEdit(index)} className="p-2 rounded-lg bg-indigo-500/20 text-indigo-400 hover:bg-indigo-500/30 transition-colors">
                          <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" /></svg>
                        </button>
                        <button onClick={() => handleDelete(index)} className="p-2 rounded-lg bg-rose-500/20 text-rose-400 hover:bg-rose-500/30 transition-colors">
                          <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" /></svg>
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
        <div className="modal-backdrop" onClick={() => setShowAddDialog(false)}>
          <div className="modal-content max-w-lg" onClick={e => e.stopPropagation()}>
            <h3 className="text-2xl font-bold mb-6 gradient-text">Add New Level</h3>
            <div className="space-y-4">
              <div>
                <label className="block text-sm text-white/50 mb-2">Duration (seconds)</label>
                <input type="number" value={editForm.durationSeconds || 1200} onChange={(e) => setEditForm({ ...editForm, durationSeconds: parseInt(e.target.value) })} className="input-modern" />
              </div>
              <label className="flex items-center gap-3 cursor-pointer p-3 rounded-xl bg-white/5 hover:bg-white/10 transition-colors">
                <input type="checkbox" checked={editForm.isBreak || false} onChange={(e) => setEditForm({ ...editForm, isBreak: e.target.checked })}
                  className="w-5 h-5 rounded border-white/20 bg-white/10 text-indigo-500 focus:ring-indigo-500" />
                <span>This is a break</span>
              </label>
              {editForm.isBreak ? (
                <div>
                  <label className="block text-sm text-white/50 mb-2">Break Label</label>
                  <input type="text" value={editForm.label || ''} onChange={(e) => setEditForm({ ...editForm, label: e.target.value })} placeholder="Break" className="input-modern" />
                </div>
              ) : (
                <>
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm text-white/50 mb-2">Small Blind</label>
                      <input type="number" value={editForm.smallBlind || 0} onChange={(e) => setEditForm({ ...editForm, smallBlind: parseInt(e.target.value) })} className="input-modern" />
                    </div>
                    <div>
                      <label className="block text-sm text-white/50 mb-2">Big Blind</label>
                      <input type="number" value={editForm.bigBlind || 0} onChange={(e) => setEditForm({ ...editForm, bigBlind: parseInt(e.target.value) })} className="input-modern" />
                    </div>
                  </div>
                  <div>
                    <label className="block text-sm text-white/50 mb-2">Ante (optional)</label>
                    <input type="number" value={editForm.ante || ''} onChange={(e) => setEditForm({ ...editForm, ante: e.target.value ? parseInt(e.target.value) : undefined })} className="input-modern" />
                  </div>
                </>
              )}
            </div>
            <div className="flex gap-4 mt-6">
              <button onClick={handleAddSave} className="flex-1 btn-success">Add Level</button>
              <button onClick={() => { setShowAddDialog(false); setEditForm({}); }} className="flex-1 btn-secondary">Cancel</button>
            </div>
          </div>
        </div>
      )}
      
      {/* Import levels dialog */}
      {showImportDialog && (
        <div className="modal-backdrop" onClick={() => setShowImportDialog(false)}>
          <div className="modal-content max-w-2xl max-h-[90vh] overflow-y-auto" onClick={e => e.stopPropagation()}>
            <h3 className="text-2xl font-bold mb-4 gradient-text">Import Levels</h3>
            <div className="mb-4 p-4 rounded-xl bg-white/5 text-sm text-white/60">
              <p className="mb-2">Formats supported:</p>
              <p className="mb-1"><code className="px-2 py-0.5 rounded bg-white/10 text-indigo-400">L##: small/big/ante</code> (uses default 20min)</p>
              <p className="mb-1"><code className="px-2 py-0.5 rounded bg-white/10 text-indigo-400">L##: duration/small/big/ante</code> (explicit duration)</p>
              <p className="mb-2"><code className="px-2 py-0.5 rounded bg-white/10 text-purple-400">BREAK: duration [Label]</code></p>
              <pre className="mt-3 p-3 rounded-lg bg-black/30 text-xs overflow-x-auto">
{`0:00 - L01: 5/10/10
0:20 - L02: 5/15/15
BREAK: 10 Chip Up
- L03: 10/15/15
((15min LEVELS))
L22: 600/1.2k/1.2k
L23: 1k/1.5k/1.5k`}
              </pre>
              <p className="mt-2 text-xs text-white/40">Timestamps optional. Supports k notation (1k=1000). Lines with (( )) are skipped.</p>
            </div>
            <textarea value={importText} onChange={(e) => { setImportText(e.target.value); setImportErrors([]); }} placeholder="Paste your level structure here..."
              className="input-modern h-48 font-mono text-sm" />
            {importErrors.length > 0 && (
              <div className="mt-3 p-3 rounded-lg bg-rose-500/10 border border-rose-500/20 text-rose-400 text-sm">
                {importErrors.map((err, i) => <p key={i}>{err}</p>)}
              </div>
            )}
            {importText && (
              <button onClick={handleImportPreview} className="mt-3 text-indigo-400 hover:text-indigo-300 text-sm transition-colors">
                Preview ({parseLevelsFromText(importText).levels.length} levels found)
              </button>
            )}
            <div className="flex gap-3 mt-6">
              <button onClick={() => handleImportConfirm(true)} className="flex-1 btn-danger">Replace All</button>
              <button onClick={() => handleImportConfirm(false)} className="flex-1 btn-success">Append</button>
              <button onClick={() => { setShowImportDialog(false); setImportText(''); setImportErrors([]); }} className="flex-1 btn-secondary">Cancel</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

import { TournamentState } from '../types';

const DB_NAME = 'mtt-clock-db';
const DB_VERSION = 1;
const STORE_NAME = 'tournament-state';
const STATE_KEY = 'current-tournament';
const LOCALSTORAGE_KEY = 'mtt-clock-state';

/**
 * Initialize IndexedDB
 */
function openDatabase(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open(DB_NAME, DB_VERSION);
    
    request.onerror = () => reject(request.error);
    request.onsuccess = () => resolve(request.result);
    
    request.onupgradeneeded = (event) => {
      const db = (event.target as IDBOpenDBRequest).result;
      
      if (!db.objectStoreNames.contains(STORE_NAME)) {
        db.createObjectStore(STORE_NAME);
      }
    };
  });
}

/**
 * Save state to IndexedDB
 * Requirement 8: Local Persistence
 * Property 14: State Persistence Round-Trip
 */
async function saveToIndexedDB(state: TournamentState): Promise<void> {
  try {
    const db = await openDatabase();
    
    return new Promise((resolve, reject) => {
      const transaction = db.transaction([STORE_NAME], 'readwrite');
      const store = transaction.objectStore(STORE_NAME);
      const request = store.put(state, STATE_KEY);
      
      request.onsuccess = () => resolve();
      request.onerror = () => reject(request.error);
      
      transaction.oncomplete = () => db.close();
    });
  } catch (error) {
    console.error('IndexedDB save failed:', error);
    throw error;
  }
}

/**
 * Load state from IndexedDB
 */
async function loadFromIndexedDB(): Promise<TournamentState | null> {
  try {
    const db = await openDatabase();
    
    return new Promise((resolve, reject) => {
      const transaction = db.transaction([STORE_NAME], 'readonly');
      const store = transaction.objectStore(STORE_NAME);
      const request = store.get(STATE_KEY);
      
      request.onsuccess = () => resolve(request.result || null);
      request.onerror = () => reject(request.error);
      
      transaction.oncomplete = () => db.close();
    });
  } catch (error) {
    console.error('IndexedDB load failed:', error);
    return null;
  }
}

/**
 * Clear state from IndexedDB
 */
async function clearIndexedDB(): Promise<void> {
  try {
    const db = await openDatabase();
    
    return new Promise((resolve, reject) => {
      const transaction = db.transaction([STORE_NAME], 'readwrite');
      const store = transaction.objectStore(STORE_NAME);
      const request = store.delete(STATE_KEY);
      
      request.onsuccess = () => resolve();
      request.onerror = () => reject(request.error);
      
      transaction.oncomplete = () => db.close();
    });
  } catch (error) {
    console.error('IndexedDB clear failed:', error);
    throw error;
  }
}

/**
 * Save state to localStorage (fallback)
 */
function saveToLocalStorage(state: TournamentState): void {
  try {
    const json = JSON.stringify(state);
    localStorage.setItem(LOCALSTORAGE_KEY, json);
  } catch (error) {
    console.error('localStorage save failed:', error);
    throw error;
  }
}

/**
 * Load state from localStorage
 */
function loadFromLocalStorage(): TournamentState | null {
  try {
    const json = localStorage.getItem(LOCALSTORAGE_KEY);
    if (!json) return null;
    
    return JSON.parse(json) as TournamentState;
  } catch (error) {
    console.error('localStorage load failed:', error);
    return null;
  }
}

/**
 * Clear state from localStorage
 */
function clearLocalStorage(): void {
  try {
    localStorage.removeItem(LOCALSTORAGE_KEY);
  } catch (error) {
    console.error('localStorage clear failed:', error);
  }
}

/**
 * Check if IndexedDB is available
 */
function isIndexedDBAvailable(): boolean {
  try {
    return typeof indexedDB !== 'undefined';
  } catch {
    return false;
  }
}

/**
 * Save tournament state
 * Uses IndexedDB if available, falls back to localStorage
 */
export async function saveState(state: TournamentState): Promise<void> {
  if (isIndexedDBAvailable()) {
    try {
      await saveToIndexedDB(state);
      return;
    } catch (error) {
      console.warn('IndexedDB unavailable, using localStorage fallback');
    }
  }
  
  saveToLocalStorage(state);
}

/**
 * Load tournament state
 * Tries IndexedDB first, falls back to localStorage
 */
export async function loadState(): Promise<TournamentState | null> {
  if (isIndexedDBAvailable()) {
    const state = await loadFromIndexedDB();
    if (state) return state;
  }
  
  return loadFromLocalStorage();
}

/**
 * Clear tournament state
 */
export async function clearState(): Promise<void> {
  if (isIndexedDBAvailable()) {
    try {
      await clearIndexedDB();
    } catch (error) {
      console.warn('IndexedDB clear failed:', error);
    }
  }
  
  clearLocalStorage();
}

/**
 * Export state as JSON file download
 * Requirement 11: State Serialization
 * Property 15: Export/Import Round-Trip
 */
export function exportState(state: TournamentState): void {
  const json = JSON.stringify(state, null, 2);
  const blob = new Blob([json], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  
  const link = document.createElement('a');
  link.href = url;
  link.download = `mtt-clock-${state.name}-${Date.now()}.json`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  
  URL.revokeObjectURL(url);
}

/**
 * Import state from JSON file
 * Property 15: Export/Import Round-Trip
 */
export function importState(file: File): Promise<TournamentState> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    
    reader.onload = (e) => {
      try {
        const json = e.target?.result as string;
        const state = JSON.parse(json) as TournamentState;
        
        // Basic validation
        if (!state.version || !state.name || !state.levels) {
          reject(new Error('Invalid tournament state structure'));
          return;
        }
        
        resolve(state);
      } catch (error) {
        reject(new Error('Failed to parse JSON file'));
      }
    };
    
    reader.onerror = () => reject(new Error('Failed to read file'));
    reader.readAsText(file);
  });
}

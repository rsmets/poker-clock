import { Level } from '../types';

/**
 * Validate blind progression
 * Property 12: Blind Progression Validation
 * For any sequence of non-break levels, the blinds (smallBlind, bigBlind)
 * SHALL be non-decreasing, unless explicitly overridden with confirmation.
 */
export function validateBlindProgression(levels: Level[]): { isValid: boolean; errors: string[] } {
  const errors: string[] = [];
  const playableLevels = levels.filter(l => !l.isBreak);
  
  for (let i = 1; i < playableLevels.length; i++) {
    const prev = playableLevels[i - 1];
    const curr = playableLevels[i];
    
    if (curr.smallBlind < prev.smallBlind) {
      errors.push(`Level ${curr.index}: Small blind (${curr.smallBlind}) is less than previous level (${prev.smallBlind})`);
    }
    
    if (curr.bigBlind < prev.bigBlind) {
      errors.push(`Level ${curr.index}: Big blind (${curr.bigBlind}) is less than previous level (${prev.bigBlind})`);
    }
  }
  
  return {
    isValid: errors.length === 0,
    errors,
  };
}

/**
 * Validate player counts
 * Property 8: Player Count Bounds
 */
export function validatePlayerCounts(playersRemaining: number, totalEntrances: number): string | null {
  if (playersRemaining < 0) {
    return 'Players remaining cannot be negative';
  }
  
  if (playersRemaining > totalEntrances) {
    return 'Players remaining cannot exceed total entrances';
  }
  
  return null;
}

/**
 * Validate level array integrity
 * Property 13: Level Array Integrity
 */
export function validateLevelArray(levels: Level[]): { isValid: boolean; errors: string[] } {
  const errors: string[] = [];
  
  if (levels.length === 0) {
    errors.push('At least one level is required');
    return { isValid: false, errors };
  }
  
  // Check for consecutive indices starting from 1
  for (let i = 0; i < levels.length; i++) {
    if (levels[i].index !== i + 1) {
      errors.push(`Level at position ${i} has index ${levels[i].index}, expected ${i + 1}`);
    }
  }
  
  // Check for valid durations
  for (const level of levels) {
    if (level.durationSeconds <= 0) {
      errors.push(`Level ${level.index}: Duration must be positive`);
    }
  }
  
  // Check break levels
  for (const level of levels) {
    if (level.isBreak && !level.label) {
      errors.push(`Level ${level.index}: Break levels should have a label`);
    }
  }
  
  return {
    isValid: errors.length === 0,
    errors,
  };
}

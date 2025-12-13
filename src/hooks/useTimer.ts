import { useState, useEffect, useRef } from 'react';
import { TournamentState } from '../types';
import { formatTime } from '../utils/formatting';
import { playGong, playBeep } from '../utils/sound';

/**
 * Calculate time remaining in current level
 * Property 3: Timer Calculation Determinism
 * For any valid combination of levelStartedAt timestamp, accumulatedPauseMs,
 * levelDurationSeconds, and current time, the calculated time remaining SHALL equal:
 * (levelDurationSeconds * 1000) - (now - levelStartedAt - accumulatedPauseMs)
 * 
 * Requirement 2: Timestamp-Based Timer Calculation
 */
export function calculateTimeRemaining(
  levelStartedAt: number | null,
  levelDurationSeconds: number,
  accumulatedPauseMs: number,
  isPaused: boolean,
  pausedAt: number | null
): number {
  // If not started, return full duration
  if (levelStartedAt === null) {
    return levelDurationSeconds * 1000;
  }
  
  const now = Date.now();
  
  // Calculate elapsed time
  let elapsed = now - levelStartedAt - accumulatedPauseMs;
  
  // If paused, don't count time since pause started
  if (isPaused && pausedAt !== null) {
    elapsed -= (now - pausedAt);
  }
  
  // Calculate remaining time
  const remaining = (levelDurationSeconds * 1000) - elapsed;
  
  // Cap at 0 and level duration
  return Math.max(0, Math.min(remaining, levelDurationSeconds * 1000));
}

export interface TimerResult {
  timeRemainingMs: number;
  timeRemainingFormatted: string;
  isExpired: boolean;
}

/**
 * Hook for timer logic with 100ms tick interval
 * Requirement 2: Timestamp-Based Timer Calculation
 */
export function useTimer(
  state: TournamentState,
  onLevelExpired: () => void
): TimerResult {
  const [timeRemainingMs, setTimeRemainingMs] = useState(() => {
    const currentLevel = state.levels[state.currentLevelIndex];
    if (!currentLevel) return 0;
    
    return calculateTimeRemaining(
      state.levelStartedAt,
      currentLevel.durationSeconds,
      state.accumulatedPauseMs,
      state.isPaused,
      state.pausedAt
    );
  });
  
  // Track which seconds in the final 3-second countdown have been played
  // This prevents the sound from playing multiple times for the same second
  // Set contains the whole second values (3, 2, 1) that have been played
  // Note: Sounds can overlap across different seconds (4-second decay allows this)
  const playedSecondsRef = useRef<Set<number>>(new Set());
  const currentLevelIndexRef = useRef<number>(state.currentLevelIndex);
  
  useEffect(() => {
    const currentLevel = state.levels[state.currentLevelIndex];
    if (!currentLevel) return;
    
    // Reset the played seconds set when level changes
    if (currentLevelIndexRef.current !== state.currentLevelIndex) {
      playedSecondsRef.current.clear();
      currentLevelIndexRef.current = state.currentLevelIndex;
    }
    
    // Update immediately
    const remaining = calculateTimeRemaining(
      state.levelStartedAt,
      currentLevel.durationSeconds,
      state.accumulatedPauseMs,
      state.isPaused,
      state.pausedAt
    );
    setTimeRemainingMs(remaining);
    
    // Set up 100ms tick interval
    const interval = setInterval(() => {
      const newRemaining = calculateTimeRemaining(
        state.levelStartedAt,
        currentLevel.durationSeconds,
        state.accumulatedPauseMs,
        state.isPaused,
        state.pausedAt
      );
      
      setTimeRemainingMs(newRemaining);
      
      // Play sound alert for each second in the final 3 seconds
      // Only play if:
      // - Tournament is running
      // - Not paused
      // - Time remaining is in the final 3 seconds (0-3000ms)
      // Note: Sounds can overlap since each gong has a 4-second decay
      if (
        newRemaining > 0 &&
        newRemaining <= 3000 &&
        state.status === 'running' &&
        !state.isPaused
      ) {
        // Calculate which whole second we're in (3, 2, or 1)
        // Math.ceil gives us: 3000ms->3, 2000ms->2, 1000ms->1, 500ms->1
        const currentSecond = Math.ceil(newRemaining / 1000);
        
        // Only play if we haven't played for this second yet
        // (Sounds will overlap across different seconds due to 4-second decay for gong)
        if (!playedSecondsRef.current.has(currentSecond)) {
          // Play sound based on tournament admin's preference
          // Higher frequencies for brighter, more alerting sound
          // 3 seconds: 450Hz
          // 2 seconds: 550Hz
          // 1 second: 650Hz
          const frequencies = { 3: 450, 2: 550, 1: 650 };
          const frequency = frequencies[currentSecond as keyof typeof frequencies] || 500;
          
          if (state.endOfLevelSound === 'gong') {
            // Play ceremonial gong: soft attack, inharmonic overtones, 4-second decay
            // Sounds can overlap as each gong rings out for 4 seconds
            // Increased volume to 0.6 for better audibility
            playGong(frequency, 4000, 0.6);
          } else {
            // Play beep: simple, clean alert sound
            // Shorter duration (200ms) for crisp beep, volume 0.5 for good audibility
            playBeep(frequency, 200, 0.5);
          }
          playedSecondsRef.current.add(currentSecond);
        }
      }
      
      // Check if level expired
      // Property 5: Level Advancement State Reset
      if (newRemaining <= 0 && state.status === 'running' && !state.isPaused) {
        onLevelExpired();
      }
    }, 100);
    
    return () => clearInterval(interval);
  }, [
    state.currentLevelIndex,
    state.levelStartedAt,
    state.accumulatedPauseMs,
    state.isPaused,
    state.pausedAt,
    state.status,
    state.levels,
    state.endOfLevelSound,
    onLevelExpired,
  ]);
  
  const timeRemainingFormatted = formatTime(timeRemainingMs);
  const isExpired = timeRemainingMs <= 0;
  
  return {
    timeRemainingMs,
    timeRemainingFormatted,
    isExpired,
  };
}

// Formatting utilities for the MTT Clock

/**
 * Format blind values with k-notation
 * Property 1: Blind Formatting Correctness
 * For any positive integer representing a blind value, produce correct k-notation
 * where values ≥1000 are displayed with 'k' suffix (1000→1k, 1500→1.5k, 10000→10k)
 * and values <1000 are displayed as-is.
 */
export function formatBlind(value: number): string {
  if (value < 1000) {
    return value.toString();
  }
  
  const kValue = value / 1000;
  
  // If it's a whole number, display without decimals
  if (kValue === Math.floor(kValue)) {
    return `${kValue}k`;
  }
  
  // Otherwise, show one decimal place
  return `${kValue.toFixed(1)}k`;
}

/**
 * Format time in mm:ss format
 * Property 2: Time Formatting Correctness
 * For any non-negative number of milliseconds, produce a valid mm:ss string
 * where minutes and seconds are zero-padded to two digits.
 */
export function formatTime(milliseconds: number): string {
  // Ensure non-negative
  const ms = Math.max(0, milliseconds);
  
  const totalSeconds = Math.floor(ms / 1000);
  const minutes = Math.floor(totalSeconds / 60);
  const seconds = totalSeconds % 60;
  
  // Zero-pad to 2 digits
  const minutesStr = minutes.toString().padStart(2, '0');
  const secondsStr = seconds.toString().padStart(2, '0');
  
  return `${minutesStr}:${secondsStr}`;
}

/**
 * Sound alert utility for tournament timer
 * Generates sounds using Web Audio API
 */

/**
 * Plays a ceremonial gong strike sound
 * A large bronze ceremonial gong struck with a padded mallet near the edge.
 * Soft, rounded attack with low fundamental pitch and complex inharmonic overtones
 * that slowly emerge and shimmer. The sound blooms after impact and decays gradually.
 * @param frequency - Base frequency of the gong in Hz (default: 400 for higher pitch)
 * @param duration - Duration of the gong in milliseconds (default: 4000 for 4 seconds)
 * @param maxVolume - Maximum volume level between 0 and 1 (default: 0.4 for calm, ceremonial feel)
 */
export function playGong(
  frequency: number = 400,
  duration: number = 4000,
  maxVolume: number = 0.6
): void {
  try {
    // Create audio context (fallback for older browsers)
    const AudioContext = window.AudioContext || (window as any).webkitAudioContext;
    if (!AudioContext) {
      console.warn('Web Audio API not supported');
      return;
    }

    const audioContext = new AudioContext();
    
    // Resume AudioContext if suspended (required for browser autoplay policies)
    // This ensures sound plays even if the context was created before user interaction
    const resumePromise = audioContext.state === 'suspended' 
      ? audioContext.resume().catch((err) => {
          console.warn('Failed to resume AudioContext:', err);
        })
      : Promise.resolve();
    
    // Wait for context to be ready, then start the sound
    resumePromise.then(() => {
      const now = audioContext.currentTime;
      const durationSeconds = duration / 1000;
      
      // Create a master gain node to control overall volume
      const masterGain = audioContext.createGain();
      masterGain.connect(audioContext.destination);
      
      // Define inharmonic overtones (not harmonic ratios - creates shimmering, complex sound)
      // These ratios are based on actual gong physics - inharmonic partials
      // Add organic variations: slight detuning, timing variations, volume variations
      const baseRatios = [1.0, 1.47, 2.31, 3.68, 5.12];
      const baseVolumes = [1.0, 0.35, 0.25, 0.18, 0.12];
      const baseDelays = [0.0, 0.2, 0.4, 0.6, 0.8];
      
      // Create partials with organic variations
      const partials = baseRatios.map((ratio, index) => {
        // Add slight random detuning (±1.5%) for organic feel - each strike sounds slightly different
        const detuneFactor = 1.0 + (Math.random() * 0.03 - 0.015); // ±1.5% variation
        
        // Slight variation in delay timing (±10%) for more natural emergence
        const delayVariation = baseDelays[index] * (1.0 + (Math.random() * 0.2 - 0.1));
        
        // Slight variation in volume (±15%) for organic character
        const volumeVariation = baseVolumes[index] * (1.0 + (Math.random() * 0.3 - 0.15));
        
        return {
          freq: frequency * ratio * detuneFactor,
          volume: volumeVariation,
          delay: Math.max(0, delayVariation), // Ensure delay is never negative
        };
      });
      
      // Create oscillators for each partial
      const oscillators: { osc: OscillatorNode; gain: GainNode }[] = [];
      
      partials.forEach((partial, index) => {
        const oscillator = audioContext.createOscillator();
        const gainNode = audioContext.createGain();
        
        // Connect oscillator -> gain -> master gain -> destination
        oscillator.connect(gainNode);
        gainNode.connect(masterGain);
        
        // Configure oscillator - use sine wave for smooth, rounded tone
        // Add slight detuning variation for more organic character
        const finalFreq = partial.freq * (1.0 + (Math.random() * 0.01 - 0.005)); // Additional ±0.5% micro-variation
        oscillator.frequency.value = finalFreq;
        oscillator.type = 'sine';
        
        // Soft, rounded attack - not sharp or metallic
        // The fundamental starts immediately, overtones emerge gradually with organic timing
        const startTime = now + partial.delay;
        // Add organic variation to bloom and peak times (±20%)
        const bloomVariation = 0.1 * (1.0 + (Math.random() * 0.4 - 0.2));
        const peakVariation = 0.2 * (1.0 + (Math.random() * 0.4 - 0.2));
        const bloomTime = startTime + bloomVariation;
        const peakTime = startTime + peakVariation;
        const endTime = now + durationSeconds;
        
        // Start completely silent
        gainNode.gain.setValueAtTime(0.0, now);
        
        // Soft, rounded attack - gradual rise (not sharp)
        if (partial.delay > 0) {
          // For overtones: start silent, then gradually emerge
          gainNode.gain.setValueAtTime(0.0, startTime);
        } else {
          // For fundamental: very soft start
          gainNode.gain.setValueAtTime(0.0, now);
        }
        
        // Soft bloom - gentle rise to peak (rounded, not sharp)
        // Add organic variation to bloom level
        const bloomLevel = 0.55 + (Math.random() * 0.1); // 55-65% of peak
        gainNode.gain.linearRampToValueAtTime(
          partial.volume * maxVolume * bloomLevel,
          bloomTime
        );
        
        // Continue to peak (the "bloom" effect) with slight organic variation
        const peakLevel = 0.95 + (Math.random() * 0.1); // 95-105% of target (slight variation)
        gainNode.gain.exponentialRampToValueAtTime(
          partial.volume * maxVolume * peakLevel,
          peakTime
        );
        
        // Add subtle amplitude modulation for organic vibration feel
        // Create a gentle, slow vibrato-like effect during sustain
        if (index === 0) {
          // Only on fundamental to avoid too much complexity
          const vibratoDepth = 0.02; // 2% variation
          const vibratoRate = 2.5; // 2.5 Hz vibrato rate
          const sustainStart = peakTime;
          const sustainEnd = peakTime + (durationSeconds * 0.2);
          
          // Add a few vibrato cycles during sustain
          for (let i = 0; i < 3; i++) {
            const cycleTime = sustainStart + (i * (1 / vibratoRate));
            if (cycleTime < sustainEnd) {
              const modAmount = Math.sin((cycleTime - sustainStart) * vibratoRate * Math.PI * 2) * vibratoDepth;
              gainNode.gain.setValueAtTime(
                partial.volume * maxVolume * peakLevel * (1 + modAmount),
                cycleTime
              );
            }
          }
        }
        
        // Gradual decay over remaining time with organic variation
        // Use multiple decay stages for more natural sound
        const decayStart = peakTime + (durationSeconds * 0.15);
        const midDecay = decayStart + (durationSeconds * 0.3);
        
        // First decay stage - faster initial decay
        gainNode.gain.exponentialRampToValueAtTime(
          partial.volume * maxVolume * peakLevel * 0.4,
          midDecay
        );
        
        // Second decay stage - slower final decay
        gainNode.gain.exponentialRampToValueAtTime(
          0.0001, // Very quiet end
          endTime
        );
        
        // Add organic frequency shimmer for overtones (creates that "shimmer" effect)
        if (index > 0) {
          // More complex frequency modulation with multiple shimmer points
          const shimmerAmount = 0.004 * index; // Slightly more variation
          const shimmerTime1 = peakTime + (durationSeconds * 0.2);
          const shimmerTime2 = peakTime + (durationSeconds * 0.5);
          
          oscillator.frequency.setValueAtTime(finalFreq, startTime);
          
          // First shimmer point
          oscillator.frequency.linearRampToValueAtTime(
            finalFreq * (1 + shimmerAmount * 0.7),
            shimmerTime1
          );
          
          // Second shimmer point (opposite direction for more organic feel)
          oscillator.frequency.linearRampToValueAtTime(
            finalFreq * (1 - shimmerAmount * 0.5),
            shimmerTime2
          );
          
          // Return to base with slight variation
          oscillator.frequency.linearRampToValueAtTime(
            finalFreq * (1 + shimmerAmount * 0.2),
            endTime
          );
        }
        
        oscillators.push({ osc: oscillator, gain: gainNode });
        
        // Start and stop the oscillator
        oscillator.start(startTime);
        oscillator.stop(endTime);
      });
      
      // Clean up after all sounds finish
      setTimeout(() => {
        oscillators.forEach(({ osc }) => {
          try {
            osc.disconnect();
          } catch (e) {
            // Ignore disconnect errors
          }
        });
        try {
          masterGain.disconnect();
          audioContext.close();
        } catch (e) {
          // Ignore cleanup errors
        }
      }, duration + 100);
    }).catch((error) => {
      console.error('Error playing gong sound:', error);
    });
  } catch (error) {
    console.error('Error playing gong sound:', error);
  }
}

/**
 * Plays a beep sound alert
 * @param frequency - Frequency of the beep in Hz (default: 800)
 * @param duration - Duration of the beep in milliseconds (default: 200)
 * @param volume - Volume level between 0 and 1 (default: 0.3)
 */
export function playBeep(
  frequency: number = 800,
  duration: number = 200,
  volume: number = 0.3
): void {
  try {
    // Create audio context (fallback for older browsers)
    const AudioContext = window.AudioContext || (window as any).webkitAudioContext;
    if (!AudioContext) {
      console.warn('Web Audio API not supported');
      return;
    }

    const audioContext = new AudioContext();
    
    // Create oscillator for the beep tone
    const oscillator = audioContext.createOscillator();
    const gainNode = audioContext.createGain();
    
    // Connect oscillator to gain node, then to destination
    oscillator.connect(gainNode);
    gainNode.connect(audioContext.destination);
    
    // Configure the beep sound
    oscillator.frequency.value = frequency;
    oscillator.type = 'sine'; // Sine wave for a smooth beep
    
    // Set volume (gain)
    gainNode.gain.setValueAtTime(volume, audioContext.currentTime);
    
    // Fade out at the end for a smoother sound
    gainNode.gain.exponentialRampToValueAtTime(
      0.01,
      audioContext.currentTime + duration / 1000
    );
    
    // Start and stop the oscillator
    oscillator.start(audioContext.currentTime);
    oscillator.stop(audioContext.currentTime + duration / 1000);
    
    // Clean up after the sound finishes
    oscillator.onended = () => {
      audioContext.close().catch(() => {
        // Ignore errors when closing context
      });
    };
  } catch (error) {
    console.error('Error playing beep sound:', error);
  }
}

/**
 * Plays a countdown alert sound (three quick beeps)
 * Typically used for final seconds warning
 */
export function playCountdownAlert(): void {
  // Play three quick beeps with slight delay between them
  playBeep(800, 150, 0.3);
  setTimeout(() => {
    playBeep(800, 150, 0.3);
  }, 200);
  setTimeout(() => {
    playBeep(800, 150, 0.3);
  }, 400);
}


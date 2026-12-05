type Pattern = { inhaleTime: number; holdTime?: number; exhaleTime: number; restTime?: number };

export function breathingPosition(pattern: Pattern, elapsedSeconds: number) {
  const phases = [
    ['inhale', pattern.inhaleTime], ['hold', pattern.holdTime ?? 0],
    ['exhale', pattern.exhaleTime], ['rest', pattern.restTime ?? 0],
  ] as const;
  const duration = phases.reduce((sum, [, seconds]) => sum + seconds, 0);
  let offset = Math.max(0, Math.floor(elapsedSeconds)) % duration;
  for (const [phase, seconds] of phases) {
    if (offset < seconds) return { phase, remaining: seconds - offset };
    offset -= seconds;
  }
  throw new RangeError('A breathing cycle must have positive duration.');
}

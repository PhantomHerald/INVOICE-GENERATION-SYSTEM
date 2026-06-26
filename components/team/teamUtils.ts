/** Deterministic accent for member avatars from email or name. */
export function memberAvatarStyle(seed: string): { background: string; color: string } {
  let hash = 0;
  for (let i = 0; i < seed.length; i++) hash = seed.charCodeAt(i) + ((hash << 5) - hash);
  const hue = Math.abs(hash) % 360;
  return {
    background: `hsl(${hue} 62% 94%)`,
    color: `hsl(${hue} 48% 32%)`,
  };
}

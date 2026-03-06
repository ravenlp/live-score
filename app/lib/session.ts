const CHARS = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";

export function generateCode(length = 4): string {
  return Array.from(
    { length },
    () => CHARS[Math.floor(Math.random() * CHARS.length)]
  ).join("");
}

/** Returns a stable player ID for this browser + room combo, creating one if needed. */
export function getOrCreatePlayerId(roomCode: string): string {
  const key = `player-id:${roomCode}`;
  const existing = sessionStorage.getItem(key);
  if (existing) return existing;
  const id = Math.random().toString(36).slice(2, 9);
  sessionStorage.setItem(key, id);
  return id;
}

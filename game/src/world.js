// Sheet geometry and match state for Sheep Curling.
export const SHEET = { w: 520, h: 760, houseX: 260, houseY: 170, hackY: 680, hogY: 560, backY: 60 };
export const RINGS = [
  { r: 118, color: '#2b6cb0' }, { r: 86, color: '#ffffff' },
  { r: 54, color: '#c53030' }, { r: 22, color: '#ffffff' },
];
export const STONE_R = 17;
export function newMatch() {
  return {
    end: 1, maxEnds: 4, hammer: 'red', turn: 'red', thrown: 0, stonesPerEnd: 8,
    score: { red: 0, blue: 0 }, stones: [], moving: null, phase: 'aim',
    message: 'Red to throw — drag back and release!',
  };
}
export function other(team) { return team === 'red' ? 'blue' : 'red'; }
export function distToButton(s) { return Math.hypot(s.x - SHEET.houseX, s.y - SHEET.houseY); }
export function scoreEnd(state) {
  const inHouse = state.stones.filter(s => distToButton(s) < RINGS[0].r + STONE_R)
    .sort((a, b) => distToButton(a) - distToButton(b));
  if (!inHouse.length) return { team: null, points: 0 };
  const team = inHouse[0].team;
  let points = 0;
  for (const s of inHouse) { if (s.team !== team) break; points++; }
  return { team, points };
}

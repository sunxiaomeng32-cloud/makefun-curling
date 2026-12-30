// Stone physics: friction, curl, sweeping and elastic collisions.
import { SHEET, STONE_R } from './world.js';
export function stepStone(state, input) {
  const s = state.moving;
  if (!s) return false;
  const speed = Math.hypot(s.vx, s.vy);
  if (speed < 0.08) { s.vx = s.vy = 0; return false; }
  const swept = input.sweeping;
  const friction = swept ? 0.992 : 0.984;          // brushing melts pebble, stone glides farther
  const curl = (input.curl || 0) * (swept ? 0.012 : 0.006); // sweeping bends the line
  s.vx += curl * speed * 0.02;
  s.vx *= friction; s.vy *= friction;
  s.x += s.vx; s.y += s.vy; s.spin += speed * 0.02;
  if (swept) state.brushTrail.push({ x: s.x, y: s.y + STONE_R + 6, life: 40 });
  for (const o of state.stones) collide(s, o);
  if (s.x < STONE_R || s.x > SHEET.w - STONE_R) { s.x = Math.max(STONE_R, Math.min(SHEET.w - STONE_R, s.x)); s.vx *= -0.4; }
  return true;
}
function collide(a, b) {
  const dx = b.x - a.x, dy = b.y - a.y, d = Math.hypot(dx, dy), min = STONE_R * 2;
  if (d === 0 || d >= min) return;
  const nx = dx / d, ny = dy / d, overlap = (min - d) / 2;
  a.x -= nx * overlap; a.y -= ny * overlap; b.x += nx * overlap; b.y += ny * overlap;
  const p = (a.vx - b.vx) * nx + (a.vy - b.vy) * ny; // elastic exchange along normal: take-outs!
  if (p <= 0) return;
  a.vx -= p * nx * 0.92; a.vy -= p * ny * 0.92;
  b.vx += p * nx * 0.92; b.vy += p * ny * 0.92;
  b.hit = 12;
}
export function settleStones(state) {
  // Stones knocked into motion keep sliding briefly, then rest where physics leaves them.
  let any = false;
  for (const s of state.stones) {
    if (Math.hypot(s.vx, s.vy) > 0.08) { s.x += s.vx; s.y += s.vy; s.vx *= 0.96; s.vy *= 0.96; any = true; }
    else { s.vx = s.vy = 0; }
  }
  return any;
}

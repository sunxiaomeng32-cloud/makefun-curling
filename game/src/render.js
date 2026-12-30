// Top-down rendering: pebbled ice, house rings, stones, brush trail, scoreboard.
import { SHEET, RINGS, STONE_R } from './world.js';
export function draw(ctx, state, aim) {
  ctx.clearRect(0, 0, SHEET.w, SHEET.h);
  ice(ctx); lines(ctx); house(ctx);
  for (const t of state.brushTrail) brushMark(ctx, t);
  for (const s of state.stones) stone(ctx, s);
  if (state.moving) stone(ctx, state.moving);
  if (aim) aimArrow(ctx, aim);
  scoreboard(ctx, state);
}
function ice(ctx) {
  const g = ctx.createLinearGradient(0, 0, 0, SHEET.h);
  g.addColorStop(0, '#f4fbff'); g.addColorStop(1, '#d8eefb');
  ctx.fillStyle = g; ctx.fillRect(0, 0, SHEET.w, SHEET.h);
  ctx.fillStyle = '#ffffff88';
  for (let i = 0; i < 260; i++) { // deterministic pebble sparkle
    const x = (i * 197) % SHEET.w, y = (i * 311) % SHEET.h;
    ctx.fillRect(x, y, 2, 2);
  }
}
function lines(ctx) {
  ctx.strokeStyle = '#5b8db8'; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.moveTo(0, SHEET.hogY); ctx.lineTo(SHEET.w, SHEET.hogY); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(0, SHEET.backY); ctx.lineTo(SHEET.w, SHEET.backY); ctx.stroke();
  ctx.strokeStyle = '#9fc6e2'; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(SHEET.houseX, 0); ctx.lineTo(SHEET.houseX, SHEET.h); ctx.stroke();
  ctx.fillStyle = '#345'; ctx.font = '13px Georgia';
  ctx.fillText('hog line', 8, SHEET.hogY - 6); ctx.fillText('back line', 8, SHEET.backY - 6);
}
function house(ctx) {
  for (const ring of RINGS) {
    ctx.fillStyle = ring.color; ctx.beginPath();
    ctx.arc(SHEET.houseX, SHEET.houseY, ring.r, 0, Math.PI * 2); ctx.fill();
  }
  ctx.fillStyle = '#12324a'; ctx.beginPath();
  ctx.arc(SHEET.houseX, SHEET.houseY, 4, 0, Math.PI * 2); ctx.fill();
}
function stone(ctx, s) {
  ctx.fillStyle = '#0003'; ctx.beginPath(); ctx.arc(s.x + 3, s.y + 4, STONE_R, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#8d99ae'; ctx.beginPath(); ctx.arc(s.x, s.y, STONE_R, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = s.team === 'red' ? '#c53030' : '#2b6cb0';
  ctx.beginPath(); ctx.arc(s.x, s.y, STONE_R - 5, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#fff'; ctx.lineWidth = 3; ctx.beginPath(); // handle, turning with spin
  ctx.moveTo(s.x - Math.cos(s.spin || 0) * 8, s.y - Math.sin(s.spin || 0) * 8);
  ctx.lineTo(s.x + Math.cos(s.spin || 0) * 8, s.y + Math.sin(s.spin || 0) * 8); ctx.stroke();
  ctx.font = '11px serif'; ctx.fillText('🐑', s.x - 6, s.y - STONE_R - 3);
}
function brushMark(ctx, t) {
  ctx.strokeStyle = `rgba(255,183,3,${Math.min(0.85, t.life / 40)})`; ctx.lineWidth = 7;
  ctx.beginPath(); ctx.moveTo(t.x - 14, t.y); ctx.lineTo(t.x + 14, t.y); ctx.stroke();
}
function aimArrow(ctx, aim) {
  ctx.strokeStyle = '#ffb703'; ctx.lineWidth = 5; ctx.setLineDash([8, 6]);
  ctx.beginPath(); ctx.moveTo(SHEET.houseX, SHEET.hackY);
  ctx.lineTo(SHEET.houseX + aim.vx * 26, SHEET.hackY + aim.vy * 26); ctx.stroke(); ctx.setLineDash([]);
  ctx.fillStyle = '#12324a'; ctx.font = 'bold 15px Georgia';
  ctx.fillText('weight ' + Math.round(Math.hypot(aim.vx, aim.vy) * 10) + '%', SHEET.houseX + 24, SHEET.hackY + 30);
}
function scoreboard(ctx, state) {
  ctx.fillStyle = '#12324ae6'; roundRect(ctx, 12, 12, 496, 46, 8); ctx.fill();
  ctx.fillStyle = '#fff'; ctx.font = 'bold 17px Georgia';
  const hammer = state.hammer === 'red' ? '🔨 Red hammer' : '🔨 Blue hammer';
  ctx.fillText(`End ${state.end}/${state.maxEnds}   🔴 ${state.score.red} — ${state.score.blue} 🔵   ${hammer}`, 24, 41);
  ctx.font = '15px Georgia'; ctx.fillStyle = '#12324a';
  ctx.fillText(state.message, 14, SHEET.h - 14);
  ctx.fillText(`Stones left this end: ${state.stonesPerEnd - state.thrown}`, 330, SHEET.h - 14);
}
function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath(); ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r); ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r); ctx.closePath();
}

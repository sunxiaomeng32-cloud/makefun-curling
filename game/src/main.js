// Sheep Curling: two teams alternate throws, hammer = last stone, 4 ends.
import { SHEET, newMatch, other, scoreEnd } from './world.js';
import { stepStone, settleStones } from './physics.js';
import { draw } from './render.js';

const canvas = document.getElementById('ice');
const ctx = canvas.getContext('2d');
const hud = document.getElementById('hud');
let state = fresh();
let drag = null;
const input = { sweeping: false, curl: 0 };

function fresh() { const s = newMatch(); s.brushTrail = []; return s; }
document.getElementById('restart').onclick = () => { state = fresh(); };
const sweepBtn = document.getElementById('sweep');
sweepBtn.onpointerdown = () => input.sweeping = true;
sweepBtn.onpointerup = sweepBtn.onpointerleave = () => input.sweeping = false;
addEventListener('keydown', e => {
  if (e.code === 'Space') input.sweeping = true;
  if (e.key === 'ArrowLeft') input.curl = -1;
  if (e.key === 'ArrowRight') input.curl = 1;
});
addEventListener('keyup', e => {
  if (e.code === 'Space') input.sweeping = false;
  if (e.key.startsWith('Arrow')) input.curl = 0;
});
canvas.onpointerdown = e => { if (state.phase === 'aim') drag = pos(e); };
canvas.onpointermove = e => { if (drag) drag = pos(e); };
canvas.onpointerup = e => {
  if (!drag || state.phase !== 'aim') return;
  const p = pos(e);
  const vx = (SHEET.houseX - p.x) / 34, vy = (SHEET.hackY - p.y) / 34;
  drag = null;
  if (vy > -1.2) { state.message = 'Too soft — drag farther back!'; return; }
  state.moving = { x: SHEET.houseX, y: SHEET.hackY, vx, vy, team: state.turn, spin: 0 };
  state.phase = 'slide';
  state.message = (state.turn === 'red' ? '🔴' : '🔵') + ' sliding… sweep to bend the line!';
};
function pos(e) { const r = canvas.getBoundingClientRect(); return { x: e.clientX - r.left, y: e.clientY - r.top }; }
function aim() {
  if (!drag) return null;
  return { vx: (SHEET.houseX - drag.x) / 34, vy: (SHEET.hackY - drag.y) / 34 };
}
function finishThrow() {
  const s = state.moving; state.moving = null;
  if (s.y > SHEET.hogY + 10 || s.y < SHEET.backY - 30) state.message = 'Stone removed (hog/back line). ';
  else { state.stones.push(s); state.message = ''; }
  state.thrown++;
  if (state.thrown >= state.stonesPerEnd) return finishEnd();
  state.turn = other(state.turn);
  // Hammer team throws last: order is set so hammer's stones close the end.
  state.phase = 'aim';
  state.message += (state.turn === 'red' ? '🔴 Red' : '🔵 Blue') + ' to throw' +
    (state.thrown === state.stonesPerEnd - 1 ? ' — hammer stone!' : '');
}
function finishEnd() {
  const { team, points } = scoreEnd(state);
  if (team) { state.score[team] += points; state.hammer = other(team); }
  const note = team ? `${team === 'red' ? '🔴 Red' : '🔵 Blue'} scores ${points}!` : 'Blank end — hammer stays.';
  if (state.end >= state.maxEnds) {
    state.phase = 'over';
    const winner = state.score.red === state.score.blue ? 'A tie on the meadow!' :
      (state.score.red > state.score.blue ? '🔴 Red sheep win the match!' : '🔵 Blue sheep win the match!');
    state.message = note + ' ' + winner + ' Press Restart.';
    return;
  }
  state.end++; state.thrown = 0; state.stones = []; state.brushTrail = [];
  state.turn = other(state.hammer); state.phase = 'aim';
  state.message = note + ` End ${state.end}: ${state.turn} leads off.`;
}
// Demo scene for screenshots: ?shot=play shows a live end with brush trail.
const shot = new URLSearchParams(location.search).get('shot');
if (shot) demoScene(shot);
function demoScene(kind) {
  state.score = { red: 3, blue: 2 }; state.end = 3; state.hammer = 'blue'; state.thrown = 5;
  const put = (x, y, team) => state.stones.push({ x, y, vx: 0, vy: 0, team, spin: x / 40 });
  put(248, 158, 'red'); put(292, 196, 'blue'); put(214, 214, 'red'); put(318, 128, 'blue'); put(262, 238, 'red');
  if (kind !== 'end') {
    state.moving = { x: 244, y: 360, vx: 0.4, vy: -5, team: 'blue', spin: 2 };
    for (let i = 0; i < 26; i++) state.brushTrail.push({ x: 250 - i * 0.4, y: 392 + i * 9, life: 40 - i });
    state.phase = 'slide'; state.message = '🔵 sliding… sweep to bend the line!';
  } else {
    state.phase = 'aim'; state.turn = 'blue';
    state.message = '🔵 Blue to throw — hammer stone!';
  }
}
function frame() {
  if (state.phase === 'slide' && !shot) {
    const moving = stepStone(state, input);
    const settling = settleStones(state);
    if (!moving && !settling) finishThrow();
  }
  state.brushTrail = state.brushTrail.filter(t => --t.life > 0 || shot);
  draw(ctx, state, aim());
  hud.textContent = `End ${state.end} · Red ${state.score.red} — Blue ${state.score.blue} · ${state.message}`;
  requestAnimationFrame(frame);
}
frame();

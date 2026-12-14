import { renderPos } from './player.js';
import { ALGO_INFO } from '../algorithms/index.js';

export const MAX_W = 840, MAX_H = 560;
const key = (n) => `${n.x},${n.y}`;

/** Replay the recorded steps up to viz.idx to know which tiles to colour. */
function vizState(viz) {
  const visited = new Set(), back = new Set();
  for (let i = 0; i <= viz.idx; i++) {
    const s = viz.result.steps[i];
    (s.type === 'visit' ? visited : back).add(key(s.node));
  }
  return { visited, back, step: viz.result.steps[viz.idx] };
}

export function draw(ctx, cv, eng, viz, now) {
  const { w, h, cells } = eng.grid;
  const T = Math.floor(Math.min(MAX_W / w, MAX_H / h));
  if (cv.width !== w * T || cv.height !== h * T) { cv.width = w * T; cv.height = h * T; }
  const tile = (x, y, inset = 0) => ctx.fillRect(x * T + inset, y * T + inset, T - inset * 2, T - inset * 2);

  ctx.save();
  if (eng.shake > 0) ctx.translate((Math.random() - 0.5) * 7, (Math.random() - 0.5) * 7);
  ctx.fillStyle = '#080a14';
  ctx.fillRect(0, 0, cv.width, cv.height);

  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const c = cells[y][x];
      if (c === 0) { ctx.fillStyle = (x + y) % 2 ? '#0d1122' : '#0b0f1d'; tile(x, y); }
      else if (c === 1) {
        ctx.fillStyle = '#171c45'; tile(x, y);
        ctx.strokeStyle = 'rgba(0,212,255,.35)'; ctx.lineWidth = 1;
        ctx.strokeRect(x * T + 1.5, y * T + 1.5, T - 3, T - 3);
      } else {
        ctx.fillStyle = '#2d1d0c'; tile(x, y, 4);
        ctx.strokeStyle = '#ff9d2e'; ctx.lineWidth = 2;
        ctx.strokeRect(x * T + 5, y * T + 5, T - 10, T - 10);
        ctx.beginPath();
        ctx.moveTo(x * T + 5, y * T + 5); ctx.lineTo((x + 1) * T - 5, (y + 1) * T - 5);
        ctx.moveTo((x + 1) * T - 5, y * T + 5); ctx.lineTo(x * T + 5, (y + 1) * T - 5);
        ctx.stroke();
      }
    }
  }

  // Exit portal
  const ex = eng.level.exit, pulse = 0.5 + 0.5 * Math.sin(now / 300);
  ctx.fillStyle = `rgba(34,255,136,${0.18 + pulse * 0.2})`; tile(ex.x, ex.y);
  ctx.strokeStyle = '#22ff88'; ctx.lineWidth = 2;
  ctx.shadowColor = '#22ff88'; ctx.shadowBlur = 14;
  ctx.strokeRect(ex.x * T + 4, ex.y * T + 4, T - 8, T - 8);
  ctx.shadowBlur = 0;

  // Coins
  ctx.fillStyle = '#ffd23f';
  for (const k of eng.coins) {
    const cx = (k % w) + 0.5, cy = Math.floor(k / w) + 0.5;
    ctx.beginPath(); ctx.arc(cx * T, cy * T, T * (0.17 + pulse * 0.03), 0, 7); ctx.fill();
  }

  // Algorithm visualisation overlay
  if (viz) {
    const { visited, back, step } = vizState(viz);
    const isBfs = viz.algo === 'bfs';
    ctx.fillStyle = isBfs ? 'rgba(30,140,255,.5)' : 'rgba(168,85,247,.5)';
    for (const k of visited) { const [x, y] = k.split(',').map(Number); tile(x, y, 2); }
    if (!isBfs) {
      ctx.fillStyle = 'rgba(255,70,190,.3)';
      for (const k of back) { const [x, y] = k.split(',').map(Number); tile(x, y, 2); }
    }
    ctx.fillStyle = isBfs ? 'rgba(130,215,255,.55)' : 'rgba(215,150,255,.85)'; // queue / stack contents
    for (const n of step.frontier) tile(n.x, n.y, 6);
    if (!isBfs) {
      ctx.strokeStyle = 'rgba(255,70,190,.9)'; ctx.lineWidth = 2;
      for (const k of back) {
        if (visited.has(k) && !step.frontier.some((n) => key(n) === k)) {
          const [x, y] = k.split(',').map(Number);
          ctx.beginPath();
          ctx.moveTo(x * T + 12, y * T + 12); ctx.lineTo((x + 1) * T - 12, (y + 1) * T - 12);
          ctx.moveTo((x + 1) * T - 12, y * T + 12); ctx.lineTo(x * T + 12, (y + 1) * T - 12);
          ctx.stroke();
        }
      }
    }
    if (viz.idx >= viz.result.steps.length - 1 && viz.result.found) {
      ctx.fillStyle = 'rgba(34,255,136,.8)';
      for (const n of viz.result.path) tile(n.x, n.y, 8);
    }
    ctx.strokeStyle = '#fff'; ctx.lineWidth = 3;
    ctx.strokeRect(step.current.x * T + 2, step.current.y * T + 2, T - 4, T - 4);
  } else {
    // Show how each chasing guard plans to reach the player
    for (const e of eng.enemies) {
      if (!e.alive || e.state !== 'chase' || !e.path.length) continue;
      ctx.strokeStyle = ALGO_INFO[eng.algo].color + '99'; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo((e.x + 0.5) * T, (e.y + 0.5) * T);
      for (const n of e.path) ctx.lineTo((n.x + 0.5) * T, (n.y + 0.5) * T);
      ctx.stroke();
    }
  }

  // Guards
  for (const e of eng.enemies) {
    if (!e.alive) continue;
    const p = renderPos(e), cx = (p.x + 0.5) * T, cy = (p.y + 0.5) * T;
    const chase = e.state === 'chase';
    const ang = Math.atan2(e.dir.y, e.dir.x);
    ctx.fillStyle = chase ? 'rgba(255,60,80,.10)' : 'rgba(255,214,64,.07)';
    ctx.beginPath(); ctx.moveTo(cx, cy);
    ctx.arc(cx, cy, e.vision * T, chase ? 0 : ang - Math.PI / 2, chase ? Math.PI * 2 : ang + Math.PI / 2);
    ctx.closePath(); ctx.fill();
    ctx.shadowColor = '#ff3355'; ctx.shadowBlur = 12;
    ctx.fillStyle = chase ? '#ff3355' : '#c4324a';
    ctx.beginPath(); ctx.arc(cx, cy, T * 0.33, 0, 7); ctx.fill();
    ctx.shadowBlur = 0;
    ctx.fillStyle = '#fff';
    ctx.beginPath(); ctx.arc(cx + e.dir.x * T * 0.18, cy + e.dir.y * T * 0.18, T * 0.08, 0, 7); ctx.fill();
    if (e.aware > 0.02 || chase) {
      const bw = T * 0.8, bx = cx - bw / 2, by = cy - T * 0.55;
      ctx.fillStyle = 'rgba(0,0,0,.6)'; ctx.fillRect(bx, by, bw, 4);
      ctx.fillStyle = chase ? '#ff3355' : '#ffd23f'; ctx.fillRect(bx, by, bw * (chase ? 1 : e.aware), 4);
    }
  }

  // Player
  const pl = eng.player, pp = renderPos(pl), px = (pp.x + 0.5) * T, py = (pp.y + 0.5) * T;
  if (!(pl.invuln > 0 && Math.floor(now / 80) % 2)) {
    ctx.shadowColor = '#00d4ff'; ctx.shadowBlur = 16;
    ctx.fillStyle = '#00d4ff';
    ctx.beginPath(); ctx.arc(px, py, T * 0.3, 0, 7); ctx.fill();
    ctx.shadowBlur = 0;
    ctx.fillStyle = '#04121c';
    ctx.beginPath(); ctx.arc(px + pl.dir.x * T * 0.14, py + pl.dir.y * T * 0.14, T * 0.09, 0, 7); ctx.fill();
  }
  if (pl.atk > 0) {
    ctx.strokeStyle = '#22ff88'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.arc(px, py, T * (1.1 - pl.atk / 400), 0, 7); ctx.stroke();
  }
  ctx.restore();
}

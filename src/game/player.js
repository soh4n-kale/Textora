import { isOpen } from '../algorithms/graph.js';

export const DIR = {
  up: { x: 0, y: -1 },
  right: { x: 1, y: 0 },
  down: { x: 0, y: 1 },
  left: { x: -1, y: 0 },
};

// px,py = tile we came from, x,y = tile we are moving to, t = progress timer (ms).
export const createPlayer = (s) => ({
  x: s.x, y: s.y, px: s.x, py: s.y, t: 999, step: 130,
  health: 100, invuln: 0, atk: 0, path: [], dir: { x: 0, y: 1 },
});

/** Smooth on-screen position between the previous and the current tile. */
export function renderPos(e) {
  const k = Math.min(1, e.t / e.step);
  return { x: e.px + (e.x - e.px) * k, y: e.py + (e.y - e.py) * k };
}

export function updatePlayer(p, dt, eng) {
  p.t += dt;
  p.invuln = Math.max(0, p.invuln - dt);
  p.atk = Math.max(0, p.atk - dt);
  if (p.t < p.step) return; // still sliding to the current tile

  let d = null;
  const key = eng.keys[eng.keys.length - 1];
  if (key) { d = DIR[key]; p.path = []; } // keyboard cancels a mouse route
  else if (p.path.length) {
    const n = p.path.shift(); // follow the BFS/DFS route chosen by mouse click
    d = { x: n.x - p.x, y: n.y - p.y };
  }
  if (!d || !isOpen(eng.grid, p.x + d.x, p.y + d.y)) return;
  p.px = p.x; p.py = p.y;
  p.x += d.x; p.y += d.y;
  p.t = 0; p.dir = d;
  eng.emit('move');
}

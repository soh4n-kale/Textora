import { ALGOS } from '../algorithms/index.js';
import { lineOfSight } from '../algorithms/graph.js';

// Guard states:  patrol -> (sees player long enough) -> chase -> (loses player 3.5s) -> patrol
export function createEnemy(def) {
  return {
    x: def.x, y: def.y, px: def.x, py: def.y, t: 999, step: 330,
    patrol: def.patrol, wp: 1, vision: def.vision,
    state: 'patrol', aware: 0, lost: 0, stun: 0, alive: true,
    path: [], pathKey: '', dir: { x: 1, y: 0 },
  };
}

/** Vision: close enough, in front of the guard (unless chasing) and no wall in between. */
export function canSee(e, p, grid, cone) {
  const dx = p.x - e.x, dy = p.y - e.y;
  const dist = Math.hypot(dx, dy);
  if (dist > e.vision) return false;
  if (cone && dist > 0.01 && (dx * e.dir.x + dy * e.dir.y) / dist < -0.1) return false;
  return lineOfSight(grid, e.x, e.y, p.x, p.y);
}

export function updateEnemy(e, dt, eng) {
  if (!e.alive) return;
  const p = eng.player;
  e.t += dt;
  e.stun = Math.max(0, e.stun - dt);

  // Detection meter (awareness) fills while the player is visible.
  const chasing = e.state === 'chase';
  const see = canSee(e, p, eng.grid, !chasing);
  e.aware = see ? Math.min(1, e.aware + dt / 700) : Math.max(0, e.aware - dt / 2500);
  if (!chasing && e.aware >= 1) {
    e.state = 'chase'; e.lost = 0; e.path = []; e.pathKey = '';
    eng.emit('detect');
  } else if (chasing) {
    e.lost = see ? 0 : e.lost + dt;
    if (e.lost > 3500) { e.state = 'patrol'; e.path = []; e.pathKey = ''; e.aware = 0; }
  }

  if (e.t < e.step || e.stun > 0) return;
  e.step = e.state === 'chase' ? 200 : 330;

  const target = e.state === 'chase' ? { x: eng.player.x, y: eng.player.y } : e.patrol[e.wp];
  if (e.x === target.x && e.y === target.y) {
    if (e.state === 'patrol') e.wp = 1 - e.wp; // reached a patrol point: turn around
    return;
  }

  // Graph pathfinding. Chasing uses the algorithm picked by the player (BFS or DFS).
  // BFS re-plans whenever the target moves (always the shortest way).
  // DFS keeps following its long winding route until it ends, then plans again.
  const key = `${target.x},${target.y}`;
  const stale = e.pathKey !== key;
  if (!e.path.length || (stale && (e.state !== 'chase' || eng.algo === 'bfs'))) {
    const algo = e.state === 'chase' ? eng.algo : 'bfs';
    e.path = ALGOS[algo](eng.grid, { x: e.x, y: e.y }, target, false).path.slice(1);
    e.pathKey = key;
  }
  const n = e.path.shift();
  if (!n) return;
  e.dir = { x: n.x - e.x, y: n.y - e.y };
  e.px = e.x; e.py = e.y;
  e.x = n.x; e.y = n.y;
  e.t = 0;
}

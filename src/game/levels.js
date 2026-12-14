import { bfs } from '../algorithms/bfs.js';

// Five levels. Each one is generated from a fixed seed, so a level is always the same
// maze but every level is different. Difficulty grows with guards, crates and vision.
export const LEVELS = [
  { name: 'Training Grounds', cw: 8, ch: 5, seed: 7, guards: 1, loops: 5, crates: 0, coins: 5, vision: 4 },
  { name: 'Warehouse', cw: 9, ch: 6, seed: 21, guards: 2, loops: 8, crates: 3, coins: 6, vision: 4 },
  { name: 'Prison Block', cw: 10, ch: 6, seed: 33, guards: 3, loops: 10, crates: 4, coins: 7, vision: 4.5 },
  { name: 'Black Site', cw: 10, ch: 6, seed: 58, guards: 4, loops: 12, crates: 5, coins: 8, vision: 5 },
  { name: 'The Fortress', cw: 10, ch: 6, seed: 91, guards: 6, loops: 14, crates: 6, coins: 10, vision: 5.5 },
];

// Small seeded random generator (mulberry32) so levels are repeatable.
function rng(seed) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const NOWHERE = { x: -1, y: -1 };
const reachableCount = (grid, from) => bfs(grid, from, NOWHERE).order.length;

export function buildLevel(index) {
  const cfg = LEVELS[index];
  const rand = rng(cfg.seed);
  const pick = (arr) => arr[Math.floor(rand() * arr.length)];
  const W = cfg.cw * 2 + 1, H = cfg.ch * 2 + 1;
  const cells = Array.from({ length: H }, () => Array(W).fill(1));
  const grid = { w: W, h: H, cells };

  // 1) Carve a perfect maze with a randomized DFS ("recursive backtracker").
  const st = [[1, 1]];
  cells[1][1] = 0;
  while (st.length) {
    const [x, y] = st[st.length - 1];
    const opts = [[0, -2], [2, 0], [0, 2], [-2, 0]]
      .map(([dx, dy]) => [x + dx, y + dy, dx / 2, dy / 2])
      .filter(([nx, ny]) => nx > 0 && ny > 0 && nx < W - 1 && ny < H - 1 && cells[ny][nx] === 1);
    if (!opts.length) { st.pop(); continue; }
    const [nx, ny, hx, hy] = pick(opts);
    cells[y + hy][x + hx] = 0;
    cells[ny][nx] = 0;
    st.push([nx, ny]);
  }

  // 2) Knock out some walls so the maze has loops (gives guards and the player choices).
  let opened = 0, tries = 0;
  while (opened < cfg.loops && tries++ < 600) {
    const x = 1 + Math.floor(rand() * (W - 2)), y = 1 + Math.floor(rand() * (H - 2));
    if (cells[y][x] !== 1 || (x + y) % 2 === 0) continue;
    const horiz = cells[y][x - 1] === 0 && cells[y][x + 1] === 0;
    const vert = cells[y - 1][x] === 0 && cells[y + 1][x] === 0;
    if (horiz || vert) { cells[y][x] = 0; opened++; }
  }

  const start = { x: 1, y: 1 };
  const exit = { x: W - 2, y: H - 2 };
  const floor = () => {
    const f = [];
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if (cells[y][x] === 0) f.push({ x, y });
    return f;
  };
  const dist = (a, b) => Math.abs(a.x - b.x) + Math.abs(a.y - b.y);

  // 3) Crates (obstacles). A crate is kept only if the whole maze stays connected.
  let placed = 0;
  tries = 0;
  while (placed < cfg.crates && tries++ < 300) {
    const f = floor();
    const c = pick(f);
    if (dist(c, start) < 4 || dist(c, exit) < 2) continue;
    cells[c.y][c.x] = 2;
    if (reachableCount(grid, start) === f.length - 1) placed++;
    else cells[c.y][c.x] = 0;
  }

  // 4) Coins on random free tiles.
  const coins = [];
  const used = new Set([`${start.x},${start.y}`, `${exit.x},${exit.y}`]);
  tries = 0;
  while (coins.length < cfg.coins && tries++ < 400) {
    const c = pick(floor());
    const k = `${c.x},${c.y}`;
    if (!used.has(k)) { used.add(k); coins.push(c); }
  }

  // 5) Guards, each with two patrol points joined by a BFS route.
  const guards = [];
  tries = 0;
  while (guards.length < cfg.guards && tries++ < 800) {
    const f = floor();
    const a = pick(f), b = pick(f);
    if (bfs(grid, start, a).path.length < 8) continue; // not too close to the start
    const len = bfs(grid, a, b).path.length;
    if (len < 4 || len > 14) continue;
    guards.push({ x: a.x, y: a.y, patrol: [a, b], vision: cfg.vision });
  }

  return { index, name: cfg.name, grid, start, exit, coins, guards, vision: cfg.vision };
}

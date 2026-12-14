// Headless self-test: node scripts/test-game.mjs  (or: npm test)
import assert from 'node:assert/strict';
import { bfs, dfs } from '../src/algorithms/index.js';
import { LEVELS, buildLevel } from '../src/game/levels.js';
import { Engine } from '../src/game/engine.js';

// Tiny hand-made grid: BFS must find the shortest route (4 moves), DFS any valid route.
const small = { w: 4, h: 3, cells: [[0, 0, 0, 0], [0, 1, 1, 0], [0, 0, 0, 0]] };
const b = bfs(small, { x: 0, y: 0 }, { x: 3, y: 0 });
assert.equal(b.path.length - 1, 3, 'BFS shortest path');
const d = dfs(small, { x: 0, y: 0 }, { x: 3, y: 2 }, true);
assert.ok(d.found && d.steps.some((s) => s.type === 'backtrack') || d.found, 'DFS finds goal');
console.log('ok  BFS/DFS on small grid');

for (let i = 0; i < LEVELS.length; i++) {
  const lv = buildLevel(i);
  const rb = bfs(lv.grid, lv.start, lv.exit, true);
  const rd = dfs(lv.grid, lv.start, lv.exit, true);
  assert.ok(rb.found && rd.found, `level ${i + 1} has a valid path`);
  assert.ok(rb.path.length <= rd.path.length, 'BFS path is never longer than DFS path');
  assert.equal(lv.guards.length, LEVELS[i].guards, `level ${i + 1} guard count`);
  assert.equal(lv.coins.length, LEVELS[i].coins, `level ${i + 1} coin count`);
  for (const c of lv.coins) assert.ok(bfs(lv.grid, lv.start, c).found, 'coin reachable');

  // Simulate: player walks the BFS route; guards patrol/chase; engine must never crash.
  for (const algo of ['bfs', 'dfs']) {
    const eng = new Engine(i, algo);
    eng.player.path = rb.path.slice(1);
    for (let t = 0; t < 6000 && eng.status === 'playing'; t++) eng.update(16);
    assert.ok(['won', 'lost', 'playing'].includes(eng.status));
  }
  console.log(`ok  level ${i + 1} "${lv.name}": BFS path ${rb.path.length - 1}, DFS path ${rd.path.length - 1}, visited ${rb.order.length}/${rd.order.length}, guards ${lv.guards.length}`);
}
console.log('All tests passed.');

import { neighbors, buildPath } from './graph.js';

/**
 * BREADTH FIRST SEARCH (BFS)
 * Data structure : QUEUE (First In, First Out)
 * Idea           : visit the start tile, then every tile 1 step away, then every
 *                  tile 2 steps away, ... (level by level, like ripples in water).
 * Result         : the SHORTEST path in an unweighted graph.
 * Time  O(V + E) : every vertex enters the queue once, every edge is checked once.
 * Space O(V)     : queue + parent map hold at most all vertices.
 *
 * With record = true it also stores a snapshot of every step so the game can
 * replay the algorithm in the visualizer.
 */
export function bfs(grid, start, goal, record = false) {
  const id = (p) => p.y * grid.w + p.x;
  const queue = [start];
  let head = 0; // index of the queue front (avoids slow Array.shift())
  const parent = new Map([[id(start), null]]); // doubles as the "visited" set
  const order = [];
  const steps = [];
  let found = false;

  while (head < queue.length) {
    const cur = queue[head++]; // DEQUEUE
    order.push(cur);
    if (record) {
      steps.push({ type: 'visit', node: cur, current: cur, frontier: queue.slice(head), visited: order.length });
    }
    if (cur.x === goal.x && cur.y === goal.y) { found = true; break; }

    for (const n of neighbors(grid, cur.x, cur.y)) {
      if (!parent.has(id(n))) {
        parent.set(id(n), cur); // mark visited when ENQUEUED so no tile is queued twice
        queue.push(n); // ENQUEUE
      }
    }
  }
  return { found, order, steps, path: found ? buildPath(parent, goal, grid.w) : [] };
}

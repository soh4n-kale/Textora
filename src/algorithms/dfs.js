import { neighbors, buildPath } from './graph.js';

/**
 * DEPTH FIRST SEARCH (DFS)
 * Data structure : STACK (Last In, First Out) - written explicitly instead of recursion.
 * Idea           : follow one corridor as deep as possible. At a dead end, BACKTRACK
 *                  (pop the stack) to the last tile that still has unexplored neighbours.
 * Result         : A path (not necessarily the shortest one!).
 * Time  O(V + E), Space O(V) (the stack can hold a whole corridor of the maze).
 *
 * Each stack frame remembers which neighbour it will try next (i), which is
 * exactly what the call stack does in the recursive version.
 */
export function dfs(grid, start, goal, record = false) {
  const id = (p) => p.y * grid.w + p.x;
  const visited = new Set([id(start)]);
  const order = [start];
  const stack = [{ node: start, nb: neighbors(grid, start.x, start.y), i: 0 }];
  const steps = [];
  let found = start.x === goal.x && start.y === goal.y;

  const snap = (type, node, current) => {
    if (record) steps.push({ type, node, current, frontier: stack.map((f) => f.node), visited: order.length });
  };
  snap('visit', start, start);

  while (stack.length && !found) {
    const top = stack[stack.length - 1];
    if (top.i < top.nb.length) {
      const n = top.nb[top.i++]; // try the next neighbour of the top tile
      if (visited.has(id(n))) continue;
      visited.add(id(n));
      order.push(n);
      stack.push({ node: n, nb: neighbors(grid, n.x, n.y), i: 0 }); // PUSH (go deeper)
      snap('visit', n, n);
      if (n.x === goal.x && n.y === goal.y) found = true;
    } else {
      const dead = stack.pop(); // POP = BACKTRACK
      snap('backtrack', dead.node, stack.length ? stack[stack.length - 1].node : dead.node);
    }
  }
  // The tiles still on the stack form the path from start to goal.
  const path = found ? stack.map((f) => ({ x: f.node.x, y: f.node.y })) : [];
  return { found, order, steps, path };
}

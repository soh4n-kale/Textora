// Shared grid-graph helpers.
// The maze is treated as an UNWEIGHTED GRAPH: every walkable tile is a vertex,
// and two tiles are joined by an edge if they touch up/right/down/left.
// grid = { w, h, cells } where cells[y][x] === 0 means walkable (1 = wall, 2 = crate).

export const DIRS = [
  [0, -1], // up
  [1, 0], // right
  [0, 1], // down
  [-1, 0], // left
];

export const isOpen = (grid, x, y) =>
  x >= 0 && y >= 0 && x < grid.w && y < grid.h && grid.cells[y][x] === 0;

/** Adjacency list of one vertex (its edges). */
export function neighbors(grid, x, y) {
  const out = [];
  for (const [dx, dy] of DIRS) {
    if (isOpen(grid, x + dx, y + dy)) out.push({ x: x + dx, y: y + dy });
  }
  return out;
}

/** Walk the parent links backwards from goal to start to rebuild the path. */
export function buildPath(parent, goal, w) {
  const path = [];
  let cur = goal;
  while (cur) {
    path.push({ x: cur.x, y: cur.y });
    cur = parent.get(cur.y * w + cur.x);
  }
  return path.reverse();
}

/** Bresenham line: true if no wall/crate lies between two tiles (line of sight). */
export function lineOfSight(grid, x0, y0, x1, y1) {
  let dx = Math.abs(x1 - x0), dy = -Math.abs(y1 - y0);
  const sx = x0 < x1 ? 1 : -1, sy = y0 < y1 ? 1 : -1;
  let err = dx + dy;
  for (;;) {
    if (grid.cells[y0][x0] !== 0) return false;
    if (x0 === x1 && y0 === y1) return true;
    const e2 = 2 * err;
    if (e2 >= dy) { err += dy; x0 += sx; }
    if (e2 <= dx) { err += dx; y0 += sy; }
  }
}

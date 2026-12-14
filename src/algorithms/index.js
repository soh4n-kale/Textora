import { bfs } from './bfs.js';
import { dfs } from './dfs.js';

export { bfs, dfs };
export const ALGOS = { bfs, dfs };
export const ALGO_INFO = {
  bfs: { name: 'BFS', long: 'Breadth First Search', structure: 'Queue', color: '#00d4ff' },
  dfs: { name: 'DFS', long: 'Depth First Search', structure: 'Stack', color: '#a855f7' },
};

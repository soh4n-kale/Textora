# Hunter Assassin – DSA Maze Adventure

A 2D stealth maze game (inspired by Hunter Assassin) built for a Data Structures and Algorithms activity.
**BFS and DFS are not just explained, they run inside the game**: guards chase you with them, your mouse-click
route uses them, and a visualizer replays them step by step.

Stack: React 18, Vite, JavaScript, HTML5 Canvas, CSS3, Lucide React. No paid APIs or assets. All sounds are generated in code.

## Run locally (Windows, macOS, Linux)

Install Node.js 18 or newer from https://nodejs.org, then in this folder:

```
npm install
npm run dev
```

Open the address Vite prints (usually http://localhost:5173). Other commands: `npm run build`, `npm test` (headless self-test of BFS, DFS, all levels and the engine).

## Controls

| Action | Key / mouse |
| --- | --- |
| Move | WASD or arrow keys |
| Move to a tile | Click it (route found by the selected algorithm) |
| Attack a guard next to you | Space |
| Visualize algorithm | V or the "Visualize Algorithm" button |
| Switch BFS / DFS | 1 / 2 or the toggle |
| Pause / Restart | P or Esc / R |

## How to play

Reach the green exit. Collect coins. Guards patrol; stay in their view and the yellow detection bar fills, then they chase.
Touching a guard costs 34 health (you have 100). Five levels, each a different maze with more guards, crates and vision range.

## BFS (Breadth First Search)

- Uses a **queue** (first in, first out). Explores level by level.
- Finds the **shortest path** in an unweighted graph.
- Time O(V + E), space O(V).
- In the game: visited tiles are **blue**, the final path is **green**. BFS guards always take the shortest way to you.

## DFS (Depth First Search)

- Uses a **stack** (last in, first out). Goes deep, then **backtracks** at dead ends.
- Finds *a* path, not always the shortest.
- Time O(V + E), space O(V).
- In the game: visited tiles are **purple**, backtracked tiles are **pink with a cross**, the final path is **green**. DFS guards wander along long routes.
- Every maze is also generated with a randomized DFS (recursive backtracker).

## Features

Main menu, level select, HUD (health, detection, coins, score, timer), pause, mission complete and game over screens,
DSA learning panel, how-to-play, settings (music, effects, volume, unlock levels), algorithm panel (current node, queue/stack,
nodes visited, explored total, path length, execution steps, speed slider), 5 levels, procedural sound effects and music.

## Project structure

```
src/algorithms/   bfs.js, dfs.js, graph.js (grid graph helpers), index.js
src/game/         engine.js, player.js, enemy.js, levels.js, render.js, audio.js  (no React here)
src/components/   Menu, LevelSelect, Game, AlgoPanel, Learn, Settings, AlgoToggle
scripts/          test-game.mjs
```

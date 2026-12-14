import { ArrowLeft } from 'lucide-react';

const Code = ({ children }) => <pre className="code">{children}</pre>;

function HowToPlay() {
  return (
    <>
      <h2 className="h2">How to play</h2>
      <div className="cards">
        <section className="card"><h3>Goal</h3><p>Reach the green exit portal. Pick up coins on the way. Do not get caught.</p></section>
        <section className="card"><h3>Move</h3><p>WASD or arrow keys. Or click any tile: the assassin walks there using the route found by the algorithm you picked (BFS or DFS).</p></section>
        <section className="card"><h3>Attack</h3><p>Press SPACE next to a guard to take it out. Kills give bonus points.</p></section>
        <section className="card"><h3>Guards</h3><p>Guards patrol. If you stay in their view the yellow bar fills. When it is full they chase you. Touching a guard costs 34 health.</p></section>
        <section className="card"><h3>Visualize</h3><p>Press V or the "Visualize Algorithm" button to freeze the game and watch BFS or DFS search from you to the exit, step by step.</p></section>
        <section className="card"><h3>Keys</h3><p>1 = BFS, 2 = DFS, V = visualize, P or Esc = pause, R = restart.</p></section>
      </div>
    </>
  );
}

function DsaExplain() {
  return (
    <>
      <h2 className="h2">DSA explanation</h2>
      <p className="muted">A maze is a graph. Every open tile is a node. Two tiles that touch are joined by an edge.</p>
      <div className="cards two">
        <section className="card bfs-card">
          <h3>BFS: Breadth First Search</h3>
          <ul>
            <li>Uses a <b>queue</b> (first in, first out).</li>
            <li>Explores level by level: all tiles 1 step away, then 2 steps away, and so on.</li>
            <li>Finds the <b>shortest path</b> in an unweighted graph.</li>
            <li>Time: <b>O(V + E)</b>. Space: <b>O(V)</b>.</li>
          </ul>
          <Code>{`queue = [start]
while queue not empty:
  node = queue.dequeue()
  if node == goal: stop
  for each neighbour not visited:
    mark visited, queue.enqueue(it)`}</Code>
        </section>
        <section className="card dfs-card">
          <h3>DFS: Depth First Search</h3>
          <ul>
            <li>Uses a <b>stack</b> (last in, first out) or recursion.</li>
            <li>Goes deep along one corridor first, then <b>backtracks</b> at a dead end.</li>
            <li>Finds <i>a</i> path, but not always the shortest.</li>
            <li>Time: <b>O(V + E)</b>. Space: <b>O(V)</b>.</li>
          </ul>
          <Code>{`stack = [start]
while stack not empty:
  node = stack.top()
  if node == goal: stop
  if node has unvisited neighbour:
    mark it, stack.push(it)
  else: stack.pop()   // backtrack`}</Code>
        </section>
      </div>
      <div className="cards two">
        <section className="card">
          <h3>How the game uses them</h3>
          <ul>
            <li>Guards chase you by running BFS or DFS from their tile to yours.</li>
            <li>BFS guards take the shortest way and catch you fast. DFS guards take long winding routes.</li>
            <li>Mouse click movement uses the same algorithm, so you can see the difference.</li>
            <li>Every maze is built with a randomized DFS (the recursive backtracker).</li>
          </ul>
        </section>
        <section className="card">
          <h3>Compare</h3>
          <table className="tbl">
            <thead><tr><th></th><th>BFS</th><th>DFS</th></tr></thead>
            <tbody>
              <tr><td>Structure</td><td>Queue</td><td>Stack</td></tr>
              <tr><td>Shortest path</td><td>Yes</td><td>No</td></tr>
              <tr><td>Time</td><td>O(V + E)</td><td>O(V + E)</td></tr>
              <tr><td>Space</td><td>O(V)</td><td>O(V)</td></tr>
              <tr><td>Colour in game</td><td>Blue</td><td>Purple</td></tr>
            </tbody>
          </table>
        </section>
      </div>
    </>
  );
}

export default function Learn({ mode, go }) {
  return (
    <div className="screen scroll">
      <div className="grid-bg" />
      <div className="panel-wide">
        <button className="btn small" onClick={() => go('menu')}><ArrowLeft size={16} /> Menu</button>
        {mode === 'how' ? <HowToPlay /> : <DsaExplain />}
      </div>
    </div>
  );
}

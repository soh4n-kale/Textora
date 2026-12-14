import { Eye, SkipForward, X } from 'lucide-react';
import { ALGO_INFO } from '../algorithms/index.js';
import AlgoToggle from './AlgoToggle.jsx';

const fmt = (n) => `(${n.x},${n.y})`;

function describe(algo, s, i) {
  if (algo === 'bfs') return `${i + 1}. Dequeue ${fmt(s.node)}, enqueue its new neighbours`;
  return s.type === 'visit' ? `${i + 1}. Go deeper: push ${fmt(s.node)}` : `${i + 1}. Dead end at ${fmt(s.node)}: pop and backtrack`;
}

export default function AlgoPanel({ algo, onAlgo, viz, onVisualize, onStep, onClose, speed, setSpeed }) {
  const info = ALGO_INFO[algo];
  const isBfs = algo === 'bfs';
  const step = viz ? viz.result.steps[viz.idx] : null;
  const done = viz && viz.idx >= viz.result.steps.length - 1;
  const items = step ? step.frontier : [];
  const log = viz ? viz.result.steps.slice(Math.max(0, viz.idx - 7), viz.idx + 1).map((s, k) => describe(viz.algo, s, Math.max(0, viz.idx - 7) + k)) : [];

  return (
    <aside className={`algo-panel ${algo}`}>
      <h3>Algorithm panel</h3>
      <AlgoToggle algo={algo} onChange={onAlgo} />
      <div className="row gap wrap">
        <button className="btn primary small" onClick={onVisualize}><Eye size={16} /> Visualize Algorithm</button>
        <button className="btn small" onClick={onStep}><SkipForward size={16} /> Step</button>
        {viz && <button className="btn small" onClick={onClose}><X size={16} /> Close</button>}
      </div>
      <label className="speed">Speed <input type="range" min="1" max="30" value={speed} onChange={(e) => setSpeed(Number(e.target.value))} /></label>

      <dl className="stats">
        <dt>Current algorithm</dt><dd>{info.long} ({info.structure})</dd>
        <dt>Nodes visited</dt><dd>{step ? step.visited : '-'}</dd>
        <dt>Current node</dt><dd>{step ? fmt(step.current) : '-'}</dd>
        <dt>Total nodes explored</dt><dd>{done ? viz.result.order.length : '-'}</dd>
        <dt>Path length</dt><dd>{done && viz.result.found ? `${viz.result.path.length - 1} moves` : '-'}</dd>
      </dl>

      <h4>{isBfs ? 'Queue (front to back)' : 'Stack (bottom to top)'}</h4>
      <div className="chips">
        {!viz && <span className="muted">Press Visualize to see it.</span>}
        {viz && items.length === 0 && <span className="muted">empty</span>}
        {(isBfs ? items.slice(0, 14) : items.slice(-14)).map((n, i) => <span key={i} className="chip">{fmt(n)}</span>)}
        {items.length > 14 && <span className="chip more">{items.length} total</span>}
      </div>

      <h4>Execution steps</h4>
      <ol className="log">
        {!viz && <li className="muted">Guards use {info.name} to chase you. Click Visualize to freeze the game and watch it search from you to the exit.</li>}
        {log.map((l, i) => <li key={i} className={i === log.length - 1 ? 'now' : ''}>{l}</li>)}
        {done && <li className="now">{viz.result.found ? 'Goal reached. Green tiles show the final path.' : 'No path found.'}</li>}
      </ol>

      <div className="legend">
        {isBfs ? <><i style={{ background: '#1e8cff' }} /> visited <i style={{ background: '#82d7ff' }} /> in queue</>
               : <><i style={{ background: '#a855f7' }} /> visited <i style={{ background: '#d796ff' }} /> on stack <i style={{ background: '#ff46be' }} /> backtracked</>}
        <i style={{ background: '#22ff88' }} /> final path
      </div>
    </aside>
  );
}

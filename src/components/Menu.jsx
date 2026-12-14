import { Gamepad2, Network, Layers, BookOpen, Binary, Settings } from 'lucide-react';

export default function Menu({ go, setAlgo }) {
  const mode = (a) => { setAlgo(a); go('levels'); };
  return (
    <div className="screen menu">
      <div className="grid-bg" />
      <div className="menu-inner">
        <p className="tagline">A DSA stealth maze</p>
        <h1 className="title">
          <span>HUNTER</span>
          <span className="glow-purple">ASSASSIN</span>
        </h1>
        <p className="sub">Sneak through the maze. Guards chase you with BFS or DFS. You choose which.</p>
        <div className="menu-buttons">
          <button className="btn primary" onClick={() => go('levels')}><Gamepad2 size={20} /> PLAY</button>
          <button className="btn blue" onClick={() => mode('bfs')}><Network size={20} /> BFS MODE</button>
          <button className="btn purple" onClick={() => mode('dfs')}><Layers size={20} /> DFS MODE</button>
          <button className="btn" onClick={() => go('how')}><BookOpen size={20} /> HOW TO PLAY</button>
          <button className="btn" onClick={() => go('dsa')}><Binary size={20} /> DSA EXPLANATION</button>
          <button className="btn" onClick={() => go('settings')}><Settings size={20} /> SETTINGS</button>
        </div>
      </div>
    </div>
  );
}

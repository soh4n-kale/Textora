import { Lock, ArrowLeft, Skull, Coins } from 'lucide-react';
import { LEVELS } from '../game/levels.js';
import AlgoToggle from './AlgoToggle.jsx';

export default function LevelSelect({ algo, setAlgo, unlocked, onPick, onBack }) {
  return (
    <div className="screen levels">
      <div className="grid-bg" />
      <div className="panel-wide">
        <div className="row between">
          <button className="btn small" onClick={onBack}><ArrowLeft size={16} /> Menu</button>
          <AlgoToggle algo={algo} onChange={setAlgo} />
        </div>
        <h2 className="h2">Select mission</h2>
        <p className="muted">Guards will chase you using {algo.toUpperCase()}. Switch any time in-game.</p>
        <div className="level-grid">
          {LEVELS.map((l, i) => {
            const locked = i + 1 > unlocked;
            return (
              <button key={l.name} className={`level-card ${locked ? 'locked' : ''}`} disabled={locked} onClick={() => onPick(i)}>
                <span className="lv-num">Level {i + 1}</span>
                <strong>{l.name}</strong>
                <span className="lv-meta">
                  <span><Skull size={14} /> {l.guards} guards</span>
                  <span><Coins size={14} /> {l.coins} coins</span>
                </span>
                <span className="lv-size">{l.cw * 2 + 1} × {l.ch * 2 + 1} maze, {l.crates} crates</span>
                {locked && <Lock className="lv-lock" size={22} />}
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}

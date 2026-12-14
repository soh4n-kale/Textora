import { useEffect, useRef, useState } from 'react';
import { Pause, Play, RotateCcw, Home, Heart, Coins, Trophy, Skull, Timer, Eye, ArrowRight, Star } from 'lucide-react';
import { Engine } from '../game/engine.js';
import { draw } from '../game/render.js';
import { ALGOS } from '../algorithms/index.js';
import { sfx } from '../game/audio.js';
import { LEVELS } from '../game/levels.js';
import AlgoPanel from './AlgoPanel.jsx';

const KEYS = {
  ArrowUp: 'up', w: 'up', W: 'up', ArrowDown: 'down', s: 'down', S: 'down',
  ArrowLeft: 'left', a: 'left', A: 'left', ArrowRight: 'right', d: 'right', D: 'right',
};

const snapshot = (e) => ({
  health: e.player.health, coins: e.collected, total: e.totalCoins, score: e.score,
  detect: e.detection, status: e.status, time: e.time, kills: e.kills,
});

export default function Game({ levelIndex, algo, setAlgo, hasNext, onWin, onNext, onExit }) {
  const canvasRef = useRef(null);
  const engRef = useRef(null);
  const vizRef = useRef(null);
  const pausedRef = useRef(false);
  const [hud, setHud] = useState({ health: 100, coins: 0, total: 0, score: 0, detect: 0, status: 'playing', time: 0, kills: 0 });
  const [paused, setPaused] = useState(false);
  const [viz, setViz] = useState(null); // { result, idx, playing, algo }
  const [speed, setSpeed] = useState(6);
  const [runId, setRunId] = useState(0);
  vizRef.current = viz;
  pausedRef.current = paused;

  // (Re)create the game engine for this level.
  useEffect(() => {
    const eng = new Engine(levelIndex, algo, (ev) => sfx[ev] && sfx[ev]());
    engRef.current = eng;
    setViz(null);
    setPaused(false);
    setHud(snapshot(eng));
  }, [levelIndex, runId]); // eslint-disable-line

  useEffect(() => { if (engRef.current) engRef.current.algo = algo; }, [algo]);

  // Main loop: update logic, draw canvas, refresh HUD ~10 times a second.
  useEffect(() => {
    const cv = canvasRef.current, ctx = cv.getContext('2d');
    let raf, last = performance.now(), acc = 0;
    const loop = (now) => {
      const dt = Math.min(50, now - last);
      last = now;
      const eng = engRef.current;
      if (eng) {
        if (!pausedRef.current && !vizRef.current) eng.update(dt);
        draw(ctx, cv, eng, vizRef.current, now);
        acc += dt;
        if (acc > 100) { acc = 0; setHud(snapshot(eng)); }
      }
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, []);

  useEffect(() => {
    if (hud.status === 'won') onWin(levelIndex);
  }, [hud.status]); // eslint-disable-line

  const startViz = (a = algo, playing = true) => {
    const eng = engRef.current;
    if (!eng || eng.status !== 'playing') return;
    const result = ALGOS[a](eng.grid, { x: eng.player.x, y: eng.player.y }, eng.level.exit, true);
    eng.keys.length = 0;
    setViz({ result, idx: 0, playing, algo: a });
  };
  const stepViz = () => {
    if (!viz) return startViz(algo, false);
    setViz((v) => ({ ...v, playing: false, idx: Math.min(v.result.steps.length - 1, v.idx + 1) }));
  };
  const changeAlgo = (a) => { setAlgo(a); if (viz) startViz(a, true); };
  const togglePause = () => { engRef.current.keys.length = 0; setPaused((p) => !p); };
  const restart = () => setRunId((n) => n + 1);

  // Animate the visualization.
  useEffect(() => {
    if (!viz?.playing) return;
    const id = setInterval(() => {
      setViz((v) => {
        if (!v) return v;
        if (v.idx >= v.result.steps.length - 1) return { ...v, playing: false };
        return { ...v, idx: v.idx + 1 };
      });
    }, Math.max(15, 700 / speed));
    return () => clearInterval(id);
  }, [viz?.playing, speed]);

  // Keyboard
  const handlers = useRef({});
  handlers.current = { startViz, togglePause, restart, changeAlgo };
  useEffect(() => {
    const down = (e) => {
      const eng = engRef.current;
      if (!eng) return;
      const dir = KEYS[e.key];
      if (dir) { e.preventDefault(); if (!eng.keys.includes(dir)) eng.keys.push(dir); return; }
      if (e.key === ' ') { e.preventDefault(); if (!pausedRef.current && !vizRef.current) eng.attack(); }
      else if (e.key === 'p' || e.key === 'P' || e.key === 'Escape') handlers.current.togglePause();
      else if (e.key === 'r' || e.key === 'R') handlers.current.restart();
      else if (e.key === 'v' || e.key === 'V') handlers.current.startViz();
      else if (e.key === '1') handlers.current.changeAlgo('bfs');
      else if (e.key === '2') handlers.current.changeAlgo('dfs');
    };
    const up = (e) => {
      const dir = KEYS[e.key], eng = engRef.current;
      if (dir && eng) eng.keys = eng.keys.filter((k) => k !== dir);
    };
    const blur = () => { if (engRef.current) engRef.current.keys.length = 0; };
    window.addEventListener('keydown', down);
    window.addEventListener('keyup', up);
    window.addEventListener('blur', blur);
    return () => { window.removeEventListener('keydown', down); window.removeEventListener('keyup', up); window.removeEventListener('blur', blur); };
  }, []);

  // Click a tile: walk there using the selected algorithm's path.
  const onCanvasClick = (e) => {
    const eng = engRef.current, cv = canvasRef.current;
    if (!eng || eng.status !== 'playing' || paused || viz) return;
    const r = cv.getBoundingClientRect();
    const x = Math.floor(((e.clientX - r.left) / r.width) * eng.grid.w);
    const y = Math.floor(((e.clientY - r.top) / r.height) * eng.grid.h);
    if (eng.grid.cells[y]?.[x] !== 0) return;
    eng.keys.length = 0;
    eng.player.path = eng.findPath({ x: eng.player.x, y: eng.player.y }, { x, y }).slice(1);
  };

  const secs = Math.floor(hud.time / 1000);
  const stars = hud.total ? Math.max(1, Math.round((hud.coins / hud.total) * 3)) : 3;

  return (
    <div className="screen game">
      <div className="game-main">
        <div className="hud">
          <div className="hud-left">
            <button className="icon-btn" onClick={() => togglePause()} aria-label="Pause"><Pause size={18} /></button>
            <button className="icon-btn" onClick={restart} aria-label="Restart"><RotateCcw size={18} /></button>
            <span className="lvl">Level {levelIndex + 1}: {LEVELS[levelIndex].name}</span>
          </div>
          <div className="hud-stats">
            <span className="stat"><Heart size={16} color="#ff3355" />
              <span className="bar"><i style={{ width: `${hud.health}%`, background: hud.health > 40 ? '#22ff88' : '#ff3355' }} /></span>
            </span>
            <span className="stat" title="Detection"><Eye size={16} color="#ffd23f" />
              <span className="bar"><i style={{ width: `${hud.detect * 100}%`, background: '#ffd23f' }} /></span>
            </span>
            <span className="stat"><Coins size={16} color="#ffd23f" /> {hud.coins}/{hud.total}</span>
            <span className="stat"><Trophy size={16} color="#a855f7" /> {hud.score}</span>
            <span className="stat"><Timer size={16} /> {secs}s</span>
          </div>
        </div>

        <div className="canvas-wrap">
          <canvas ref={canvasRef} onClick={onCanvasClick} />
          {paused && hud.status === 'playing' && (
            <div className="overlay">
              <h2 className="h2">Paused</h2>
              <button className="btn primary" onClick={togglePause}><Play size={18} /> Resume</button>
              <button className="btn" onClick={restart}><RotateCcw size={18} /> Restart</button>
              <button className="btn" onClick={onExit}><Home size={18} /> Level select</button>
            </div>
          )}
          {hud.status === 'won' && (
            <div className="overlay win">
              <h2 className="h2 glow-green">Mission complete</h2>
              <div className="stars">{[0, 1, 2].map((i) => <Star key={i} size={34} fill={i < stars ? '#ffd23f' : 'none'} color="#ffd23f" />)}</div>
              <p>Score {hud.score} &middot; Coins {hud.coins}/{hud.total} &middot; Guards out {hud.kills} &middot; {secs}s</p>
              {hasNext && <button className="btn primary" onClick={onNext}>Next level <ArrowRight size={18} /></button>}
              <button className="btn" onClick={restart}><RotateCcw size={18} /> Replay</button>
              <button className="btn" onClick={onExit}><Home size={18} /> Level select</button>
              {!hasNext && <p className="muted">You cleared every level!</p>}
            </div>
          )}
          {hud.status === 'lost' && (
            <div className="overlay lose">
              <Skull size={46} color="#ff3355" />
              <h2 className="h2 glow-red">Game over</h2>
              <p>The guards caught you. Score {hud.score}.</p>
              <button className="btn primary" onClick={restart}><RotateCcw size={18} /> Try again</button>
              <button className="btn" onClick={onExit}><Home size={18} /> Level select</button>
            </div>
          )}
        </div>
        <p className="hint">WASD / arrows or click a tile to move &middot; Space attack &middot; V visualize &middot; 1 BFS &middot; 2 DFS &middot; P pause</p>
      </div>

      <AlgoPanel
        algo={algo}
        onAlgo={changeAlgo}
        viz={viz}
        onVisualize={() => startViz()}
        onStep={stepViz}
        onClose={() => setViz(null)}
        speed={speed}
        setSpeed={setSpeed}
      />
    </div>
  );
}

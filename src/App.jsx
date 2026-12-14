import { useEffect, useState } from 'react';
import Menu from './components/Menu.jsx';
import LevelSelect from './components/LevelSelect.jsx';
import Game from './components/Game.jsx';
import Learn from './components/Learn.jsx';
import Settings from './components/Settings.jsx';
import { LEVELS } from './game/levels.js';
import { armAudio, setAudio, sfx } from './game/audio.js';

// Progress is saved in the browser; fall back gracefully if storage is blocked.
const load = () => {
  try { return Number(localStorage.getItem('hads_unlocked')) || 1; } catch { return 1; }
};

export default function App() {
  const [screen, setScreen] = useState('menu'); // menu | levels | game | how | dsa | settings
  const [algo, setAlgo] = useState('bfs');
  const [level, setLevel] = useState(0);
  const [unlocked, setUnlocked] = useState(load);
  const [settings, setSettings] = useState({ music: true, sfx: true, volume: 0.5 });

  useEffect(() => setAudio(settings), [settings]);
  useEffect(() => {
    const first = () => armAudio();
    window.addEventListener('pointerdown', first, { once: true });
    window.addEventListener('keydown', first, { once: true });
    return () => { window.removeEventListener('pointerdown', first); window.removeEventListener('keydown', first); };
  }, []);

  const go = (s) => { sfx.click(); setScreen(s); };
  const saveUnlocked = (n) => {
    setUnlocked(n);
    try { localStorage.setItem('hads_unlocked', String(n)); } catch { /* storage blocked: progress just won't persist */ }
  };
  const play = (i) => { sfx.click(); setLevel(i); setScreen('game'); };
  const onWin = (i) => { if (i + 2 > unlocked) saveUnlocked(Math.min(LEVELS.length, i + 2)); };

  return (
    <div className="app">
      {screen === 'menu' && <Menu go={go} setAlgo={setAlgo} />}
      {screen === 'levels' && <LevelSelect algo={algo} setAlgo={setAlgo} unlocked={unlocked} onPick={play} onBack={() => go('menu')} />}
      {screen === 'game' && (
        <Game
          key={level}
          levelIndex={level}
          algo={algo}
          setAlgo={setAlgo}
          hasNext={level + 1 < LEVELS.length}
          onWin={onWin}
          onNext={() => play(level + 1)}
          onExit={() => go('levels')}
        />
      )}
      {(screen === 'how' || screen === 'dsa') && <Learn mode={screen} go={go} />}
      {screen === 'settings' && (
        <Settings
          settings={settings}
          setSettings={setSettings}
          unlockAll={() => saveUnlocked(LEVELS.length)}
          reset={() => saveUnlocked(1)}
          onBack={() => go('menu')}
        />
      )}
    </div>
  );
}

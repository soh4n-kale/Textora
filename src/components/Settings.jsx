import { ArrowLeft, Music, Volume2, Unlock, RotateCcw } from 'lucide-react';
import { sfx } from '../game/audio.js';

export default function Settings({ settings, setSettings, unlockAll, reset, onBack }) {
  const set = (patch) => setSettings({ ...settings, ...patch });
  return (
    <div className="screen">
      <div className="grid-bg" />
      <div className="panel-wide narrow">
        <button className="btn small" onClick={onBack}><ArrowLeft size={16} /> Menu</button>
        <h2 className="h2">Settings</h2>
        <label className="setting"><span><Music size={18} /> Background music</span>
          <input type="checkbox" checked={settings.music} onChange={(e) => set({ music: e.target.checked })} />
        </label>
        <label className="setting"><span><Volume2 size={18} /> Sound effects</span>
          <input type="checkbox" checked={settings.sfx} onChange={(e) => { set({ sfx: e.target.checked }); }} />
        </label>
        <label className="setting"><span>Volume</span>
          <input type="range" min="0" max="1" step="0.05" value={settings.volume}
            onChange={(e) => set({ volume: Number(e.target.value) })} onPointerUp={() => sfx.coin()} />
        </label>
        <div className="row gap">
          <button className="btn small" onClick={unlockAll}><Unlock size={16} /> Unlock all levels</button>
          <button className="btn small" onClick={reset}><RotateCcw size={16} /> Reset progress</button>
        </div>
      </div>
    </div>
  );
}

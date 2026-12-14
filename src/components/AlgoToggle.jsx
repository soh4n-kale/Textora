import { ALGO_INFO } from '../algorithms/index.js';

export default function AlgoToggle({ algo, onChange }) {
  return (
    <div className="algo-toggle" role="group" aria-label="Algorithm">
      {Object.entries(ALGO_INFO).map(([k, v]) => (
        <button key={k} className={`${algo === k ? 'on' : ''} ${k}`} onClick={() => onChange(k)}>
          {v.name} <small>{v.structure}</small>
        </button>
      ))}
    </div>
  );
}

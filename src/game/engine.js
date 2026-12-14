import { ALGOS } from '../algorithms/index.js';
import { buildLevel } from './levels.js';
import { createPlayer, updatePlayer, renderPos } from './player.js';
import { createEnemy, updateEnemy } from './enemy.js';

/** Pure game logic (no React, no canvas). The UI only reads its fields. */
export class Engine {
  constructor(levelIndex, algo = 'bfs', emit = () => {}) {
    this.level = buildLevel(levelIndex);
    this.grid = this.level.grid;
    this.algo = algo;
    this.emit = emit;
    this.player = createPlayer(this.level.start);
    this.enemies = this.level.guards.map(createEnemy);
    this.coins = new Set(this.level.coins.map((c) => c.y * this.grid.w + c.x));
    this.totalCoins = this.level.coins.length;
    this.collected = 0;
    this.kills = 0;
    this.score = 0;
    this.time = 0;
    this.shake = 0;
    this.atkCd = 0;
    this.keys = []; // held direction keys, last one wins
    this.status = 'playing'; // playing | won | lost
  }

  findPath(from, to) {
    return ALGOS[this.algo](this.grid, from, to, false).path;
  }

  /** Highest awareness of any guard (0..1) for the HUD detection bar. */
  get detection() {
    return this.enemies.reduce((m, e) => (e.alive ? Math.max(m, e.aware) : m), 0);
  }

  attack() {
    if (this.status !== 'playing' || this.atkCd > 0) return;
    this.atkCd = 500;
    this.player.atk = 250;
    const p = this.player;
    for (const e of this.enemies) {
      if (e.alive && Math.abs(e.x - p.x) + Math.abs(e.y - p.y) <= 1) {
        e.alive = false;
        this.kills++;
        this.score += 50;
        this.emit('kill');
      }
    }
  }

  update(dt) {
    if (this.status !== 'playing') return;
    const p = this.player;
    this.time += dt;
    this.atkCd = Math.max(0, this.atkCd - dt);
    this.shake = Math.max(0, this.shake - dt);
    updatePlayer(p, dt, this);

    const ck = p.y * this.grid.w + p.x;
    if (this.coins.has(ck)) {
      this.coins.delete(ck);
      this.collected++;
      this.score += 10;
      this.emit('coin');
    }
    if (p.x === this.level.exit.x && p.y === this.level.exit.y) {
      this.score += Math.max(0, Math.round(300 - (this.time / 1000) * 3));
      this.status = 'won';
      this.emit('win');
      return;
    }

    const pp = renderPos(p);
    for (const e of this.enemies) {
      updateEnemy(e, dt, this);
      if (!e.alive || p.invuln > 0) continue;
      const ep = renderPos(e);
      if (Math.hypot(ep.x - pp.x, ep.y - pp.y) < 0.6) {
        p.health -= 34;
        p.invuln = 1300;
        e.stun = 900;
        this.shake = 300;
        this.emit('hit');
        if (p.health <= 0) {
          p.health = 0;
          this.status = 'lost';
          this.emit('lose');
          return;
        }
      }
    }
  }
}

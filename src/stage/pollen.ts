import { Container, Sprite, Texture } from 'pixi.js';
import { createStreams, nextFloat } from '../engine/index.ts';
import type { BloomStage } from '../game/bloom.ts';
import { HEIGHT, WIDTH } from './layout.ts';

// Falling pollen over the battlefield, the Bloom clock's tell in a fight (owner, 27 Nov: subtle
// particle effects instead of more-bloomed backgrounds, never over the top, and a Visual setting
// to turn them off). Pale, warm motes (DESIGN.md "The Bloom") drift down and sway; the later the
// stage, the more of them. Most fall behind the actors, a few larger ones in front.

/** How many motes fall at each stage: none while the Labyrinth is Dormant. */
export const POLLEN: Readonly<Record<BloomStage, number>> = { dormant: 0, seeded: 14, rooted: 26, flowering: 42, fruiting: 60 };

/** One mote in five falls in front of the actors. */
const FRONT_SHARE = 0.2;
/** Petal ivory, pale butter and blush. */
const TINTS = [0xf6e6dc, 0xf5dfa8, 0xf2c4c4];

interface Mote {
  sprite: Sprite;
  /** Its path's centre line; the sprite sways around it. */
  x: number;
  y: number;
  fall: number;
  drift: number;
  sway: number;
  rate: number;
  phase: number;
  alpha: number;
}

/** A soft round dot, bright in the middle and fading to nothing at its edge. */
function moteTexture(): Texture {
  const size = 64;
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = size;
  const g = canvas.getContext('2d')!;
  const glow = g.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2);
  glow.addColorStop(0, 'rgba(255,255,255,1)');
  glow.addColorStop(0.3, 'rgba(255,255,255,0.95)');
  glow.addColorStop(0.6, 'rgba(255,255,255,0.45)');
  glow.addColorStop(1, 'rgba(255,255,255,0)');
  g.fillStyle = glow;
  g.fillRect(0, 0, size, size);
  return Texture.from(canvas);
}

export class Pollen {
  /** Under the actors, over the scene. */
  readonly back = new Container();
  /** Over the actors. */
  readonly front = new Container();
  private readonly motes: Mote[] = [];
  private readonly texture = moteTexture();
  private readonly random = createStreams(11, ['pollen']);
  private time = 0;

  constructor(count: number) {
    for (let i = 0; i < count; i++) {
      const front = i < Math.round(count * FRONT_SHARE);
      const sprite = new Sprite(this.texture);
      sprite.anchor.set(0.5);
      sprite.tint = TINTS[Math.floor(this.next() * TINTS.length)] ?? TINTS[0]!;
      // Diameter in stage pixels: specks behind, larger and softer in front.
      const size = front ? 16 + this.next() * 10 : 8 + this.next() * 8;
      sprite.scale.set(size / 64);
      (front ? this.front : this.back).addChild(sprite);
      const mote: Mote = {
        sprite,
        x: this.next() * WIDTH,
        y: this.next() * HEIGHT,
        fall: (front ? 30 : 16) + this.next() * 18,
        drift: 4 + this.next() * 10,
        sway: 10 + this.next() * 22,
        rate: 0.6 + this.next() * 1.2,
        phase: this.next() * Math.PI * 2,
        alpha: front ? 0.55 + this.next() * 0.25 : 0.5 + this.next() * 0.35,
      };
      this.motes.push(mote);
      this.place(mote);
    }
  }

  /** Moves every mote on by `seconds`; one that leaves the stage starts again above it. */
  update(seconds: number): void {
    const dt = Math.min(seconds, 0.1);
    this.time += dt;
    for (const mote of this.motes) {
      mote.y += mote.fall * dt;
      mote.x += mote.drift * dt;
      if (mote.y > HEIGHT + 20 || mote.x > WIDTH + 40) {
        mote.y = -20;
        mote.x = this.next() * (WIDTH + 200) - 200;
      }
      this.place(mote);
    }
  }

  destroy(): void {
    this.texture.destroy(true);
  }

  private place(mote: Mote): void {
    mote.sprite.x = mote.x + Math.sin(this.time * mote.rate + mote.phase) * mote.sway;
    mote.sprite.y = mote.y;
    // Fades in as it drops in from the top edge.
    mote.sprite.alpha = mote.alpha * Math.min(1, Math.max(0, (mote.y + 20) / 120));
  }

  private next(): number {
    return nextFloat(this.random, 'pollen');
  }
}

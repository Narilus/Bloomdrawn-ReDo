import { Container, Sprite, Texture } from 'pixi.js';
import { createStreams, nextFloat } from '../engine/index.ts';
import type { BloomStage } from '../game/bloom.ts';
import { HEIGHT, WIDTH } from './layout.ts';

// Falling pollen, the Bloom clock's tell (owner, 27 Nov: subtle particle effects instead of
// more-bloomed backgrounds, never over the top, and a Visual setting to turn them off; 4 Dec: on
// the map too, instead of painted marks on the tiles). Pale, warm motes (DESIGN.md "The Bloom")
// drift down and sway; the later the stage, the more of them. Over a fight most fall behind the
// actors, a few larger ones in front (`Pollen`); the map draws them on a canvas (`MapPollen.tsx`).

/** How many motes fall at each stage: none while the Labyrinth is Dormant. */
export const POLLEN: Readonly<Record<BloomStage, number>> = { dormant: 0, seeded: 14, rooted: 26, flowering: 42, fruiting: 60 };

/** One mote in five is a larger one, in front of the actors in a fight. */
const FRONT_SHARE = 0.2;
/** Petal ivory, pale butter and blush. */
export const TINTS = [0xf6e6dc, 0xf5dfa8, 0xf2c4c4];

export interface Mote {
  /** Where it is drawn now, in frame pixels, and how opaque. */
  x: number;
  y: number;
  alpha: number;
  /** Diameter in frame pixels. */
  size: number;
  /** An index into `TINTS`. */
  tint: number;
  front: boolean;
}

interface Path {
  mote: Mote;
  /** Its path's centre line; the mote sways around it. */
  x: number;
  y: number;
  fall: number;
  drift: number;
  sway: number;
  rate: number;
  phase: number;
  alpha: number;
}

/** The motes' motion over a 1920×1080 frame, whatever draws them. */
export class PollenField {
  readonly motes: readonly Mote[];
  private readonly paths: Path[] = [];
  private readonly random = createStreams(11, ['pollen']);
  private time = 0;

  constructor(count: number) {
    for (let i = 0; i < count; i++) {
      const front = i < Math.round(count * FRONT_SHARE);
      const tint = Math.floor(this.next() * TINTS.length);
      // Specks behind, larger and softer in front.
      const size = front ? 16 + this.next() * 10 : 8 + this.next() * 8;
      const path: Path = {
        mote: { x: 0, y: 0, alpha: 0, size, tint, front },
        x: this.next() * WIDTH,
        y: this.next() * HEIGHT,
        fall: (front ? 30 : 16) + this.next() * 18,
        drift: 4 + this.next() * 10,
        sway: 10 + this.next() * 22,
        rate: 0.6 + this.next() * 1.2,
        phase: this.next() * Math.PI * 2,
        alpha: front ? 0.55 + this.next() * 0.25 : 0.5 + this.next() * 0.35,
      };
      this.paths.push(path);
      this.place(path);
    }
    this.motes = this.paths.map((p) => p.mote);
  }

  /** Moves every mote on by `seconds`; one that leaves the frame starts again above it. */
  update(seconds: number): void {
    const dt = Math.min(seconds, 0.1);
    this.time += dt;
    for (const path of this.paths) {
      path.y += path.fall * dt;
      path.x += path.drift * dt;
      if (path.y > HEIGHT + 20 || path.x > WIDTH + 40) {
        path.y = -20;
        path.x = this.next() * (WIDTH + 200) - 200;
      }
      this.place(path);
    }
  }

  private place(path: Path): void {
    path.mote.x = path.x + Math.sin(this.time * path.rate + path.phase) * path.sway;
    path.mote.y = path.y;
    // Fades in as it drops in from the top edge.
    path.mote.alpha = path.alpha * Math.min(1, Math.max(0, (path.y + 20) / 120));
  }

  private next(): number {
    return nextFloat(this.random, 'pollen');
  }
}

/** A soft round dot, white, bright in the middle and fading to nothing at its edge. */
export function moteCanvas(size = 64): HTMLCanvasElement {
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
  return canvas;
}

/** The battlefield's pollen, as Pixi sprites: most under the actors, the larger ones over them. */
export class Pollen {
  /** Under the actors, over the scene. */
  readonly back = new Container();
  /** Over the actors. */
  readonly front = new Container();
  private readonly field: PollenField;
  private readonly sprites: Sprite[];
  private readonly texture = Texture.from(moteCanvas());

  constructor(count: number) {
    this.field = new PollenField(count);
    this.sprites = this.field.motes.map((mote) => {
      const sprite = new Sprite(this.texture);
      sprite.anchor.set(0.5);
      sprite.tint = TINTS[mote.tint]!;
      sprite.scale.set(mote.size / 64);
      (mote.front ? this.front : this.back).addChild(sprite);
      return sprite;
    });
    this.place();
  }

  update(seconds: number): void {
    this.field.update(seconds);
    this.place();
  }

  destroy(): void {
    this.texture.destroy(true);
  }

  private place(): void {
    this.field.motes.forEach((mote, i) => {
      const sprite = this.sprites[i]!;
      sprite.x = mote.x;
      sprite.y = mote.y;
      sprite.alpha = mote.alpha;
    });
  }
}

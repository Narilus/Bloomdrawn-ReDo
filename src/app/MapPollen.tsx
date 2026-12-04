import { useEffect, useRef } from 'react';
import { HEIGHT, WIDTH } from '../stage/layout.ts';
import { moteCanvas, PollenField, TINTS } from '../stage/pollen.ts';

/** Pollen falling over the Labyrinth map (owner, 4 Dec), on a canvas over the tiles and under the plaques; `count` motes, none for 0. */
export function MapPollen({ count }: { count: number }) {
  const canvas = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const g = canvas.current?.getContext('2d');
    if (!g || count === 0) return;
    const field = new PollenField(count);
    const dots = TINTS.map((tint) => {
      const dot = moteCanvas();
      const d = dot.getContext('2d')!;
      d.globalCompositeOperation = 'source-in';
      d.fillStyle = `#${tint.toString(16).padStart(6, '0')}`;
      d.fillRect(0, 0, dot.width, dot.height);
      return dot;
    });
    let frame = 0;
    let last: number | undefined;
    const draw = (now: number) => {
      field.update(last === undefined ? 0 : (now - last) / 1000);
      last = now;
      g.clearRect(0, 0, WIDTH, HEIGHT);
      for (const mote of field.motes) {
        g.globalAlpha = mote.alpha;
        g.drawImage(dots[mote.tint]!, mote.x - mote.size / 2, mote.y - mote.size / 2, mote.size, mote.size);
      }
      frame = requestAnimationFrame(draw);
    };
    frame = requestAnimationFrame(draw);
    return () => {
      cancelAnimationFrame(frame);
      g.clearRect(0, 0, WIDTH, HEIGHT);
    };
  }, [count]);

  if (count === 0) return null;
  return <canvas ref={canvas} className="map-pollen" width={WIDTH} height={HEIGHT} data-motes={count} aria-hidden="true" />;
}

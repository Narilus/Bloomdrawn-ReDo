import { createContext, useContext, useId, useState } from 'react';
import { registry } from '../content/registry.ts';
import { routeTo, visibleKind, type Board, type TileKind } from '../game/board.ts';
import { parseHex, type Hex } from '../game/hex.ts';
import { WIDTH } from '../stage/layout.ts';
import type { BloomStage } from '../game/bloom.ts';
import { bandOf, bloomMark, mapArt, slab, type MapArt } from '../stage/mapArt.ts';

// The Labyrinth board as SVG hexes: only revealed tiles are drawn, hovering one shows the route
// the party would walk, and clicking walks it. The camera keeps the party's tile in the middle, so
// the board's extent never hints where the Boss is (owner). Each hex is a slab of its band's floor,
// and a tile with contents carries its symbol on a gold-rimmed disc (`src/stage/mapArt.ts`); without
// art, drawn colours and labels stand in.

export type Shown = TileKind | 'unknown';

/** The map's art; the dev gallery (`?maptiles`) swaps in options to compare. */
export const MapArtContext = createContext<MapArt>(mapArt);

const LABEL: Readonly<Record<Shown, string>> = {
  entrance: 'Entrance',
  path: '',
  fight: 'Fight',
  elite: 'Elite',
  boss: 'Boss',
  event: 'Event',
  shop: 'Shop',
  camp: 'Camp',
  symptom: 'Symptom',
  collapsing: 'Collapsing',
  ruin: '',
  bloom: 'Bloom',
  unknown: '?',
};

/** Hex radius in frame pixels. */
const SIZE = 56;
/** Where the party's tile sits: the middle of the map area, between the top and bottom plaques. */
const MIDDLE = { x: WIDTH / 2, y: 530 };
/** The Boss marker rides this ellipse around the middle, inside the plaques. */
const EDGE = { x: 840, y: 330 };
const SQRT3 = Math.sqrt(3);

interface Props {
  board: Board;
  /** The run's depth, whose band sets the floor. */
  depth: number;
  /** The Bloom clock's stage, whose marks grow over the tiles. */
  bloom: BloomStage;
  /** While the party walks, the map shows but takes no input. */
  busy: boolean;
  /** The Boss tile, once the Bloom shows the way: a marker points to it while it is fogged or off screen. */
  boss?: string | undefined;
  onPick: (key: string) => void;
}

export function LabyrinthMap({ board, depth, bloom, busy, boss, onPick }: Props) {
  const art = useContext(MapArtContext);
  const floor = art.floor(bandOf(depth));
  const [hover, setHover] = useState<string | null>(null);
  const route = hover && !busy ? routeTo(board, hover) : undefined;
  const steps = new Map(route?.map((key, i) => [key, i + 1]));
  const party = centre(parseHex(board.at));

  return (
    <>
      <svg className={floor ? 'labyrinth-map has-floor' : 'labyrinth-map'} viewBox={`0 0 ${WIDTH} 1080`} onPointerLeave={() => setHover(null)}>
        <HexDefs />
        {/* A style transform, so CSS eases the board under the party as it walks. */}
        <g className="map-camera" style={{ transform: `translate(${MIDDLE.x - party.x}px, ${MIDDLE.y - party.y}px)` }}>
          {board.seen.map((key) => {
            const shown = visibleKind(board, key)!;
            const tile = board.tiles[key]!;
            const { x, y } = centre(parseHex(key));
            const reachable = !busy && key !== board.at && routeTo(board, key) !== undefined;
            const classes = ['hex', `hex-${shown}`, tile.paid ? 'paid' : '', steps.has(key) ? 'on-route' : '', reachable ? 'reachable' : '']
              .filter(Boolean)
              .join(' ');
            return (
              <HexTile
                key={key}
                at={key}
                shown={shown}
                floor={floor}
                bloom={bloomMark(key, bloom)}
                classes={classes}
                x={x}
                y={y}
                paid={tile.paid === true}
                current={key === board.at}
                step={steps.get(key)}
                onPointerEnter={() => setHover(key)}
                onClick={() => reachable && onPick(key)}
              />
            );
          })}
        </g>
        <PartyToken x={MIDDLE.x} y={MIDDLE.y} />
        {boss && <BossMarker board={board} boss={boss} />}
      </svg>
      {hover && <TileInfo board={board} at={hover} steps={route?.length} busy={busy} />}
    </>
  );
}

/** How much of a floor texture one hex spans: the texture is drawn this many hex widths across. */
const FLOOR_SPAN = 4.5;
const FLOOR_SIZE = SQRT3 * SIZE * FLOOR_SPAN;
const HEX_CLIP = 'hex-clip';
/** The warm light on the party's tile, and the lantern's glow around it. */
const LIT = 'hex-lit';
const GLOW = 'lantern-glow';

interface TileProps {
  at: string;
  shown: Shown;
  floor: string | undefined;
  /** The Bloom stage whose marks lie over this tile (`bloomMark`). */
  bloom?: BloomStage | undefined;
  classes: string;
  x: number;
  y: number;
  paid: boolean;
  current: boolean;
  step: number | undefined;
  onPointerEnter?: () => void;
  onClick?: () => void;
}

/** One hex: its slab of floor (or drawn colour), its symbol or label, and its step number on a previewed route. */
export function HexTile({ at, shown, floor, bloom, classes, x, y, paid, current, step, onPointerEnter, onClick }: TileProps) {
  const art = useContext(MapArtContext);
  // A Collapsing tile with cracks painted across it needs no symbol.
  const cracks = floor && shown === 'collapsing' ? art.icon('cracks') : undefined;
  const icon = floor && shown !== 'unknown' && !cracks ? art.icon(shown) : undefined;
  const growth = floor && bloom ? art.icon(bloom) : undefined;
  const cut = slab(at, FLOOR_SIZE);
  // The slab is a pattern fill, not a clipped image, so the tile's box (where a pointer or a test aims) is its hex.
  const pattern = `slab-${useId().replace(/:/g, '')}`;
  return (
    <g className={current ? `${classes} current` : classes} transform={`translate(${x} ${y})`} onPointerEnter={onPointerEnter} onClick={onClick} data-tile={at} data-kind={shown}>
      {floor && (
        <>
          <defs>
            <pattern id={pattern} patternUnits="userSpaceOnUse" width={FLOOR_SIZE} height={FLOOR_SIZE} patternTransform={`rotate(${cut.turn * 60}) translate(${-cut.x} ${-cut.y})`}>
              <image href={floor} width={FLOOR_SIZE} height={FLOOR_SIZE} preserveAspectRatio="none" />
            </pattern>
          </defs>
          <polygon className="hex-slab" points={corners(SIZE * 0.94)} style={{ fill: `url(#${pattern})` }} />
        </>
      )}
      {cracks && (
        <g clipPath={`url(#${HEX_CLIP})`} className="hex-cracks">
          <image href={cracks} x={-SIZE} y={-SIZE} width={SIZE * 2} height={SIZE * 2} transform={`rotate(${cut.turn * 60})`} />
        </g>
      )}
      {growth && (
        <g clipPath={`url(#${HEX_CLIP})`} className={`hex-growth growth-${bloom}`}>
          <image href={growth} x={-SIZE} y={-SIZE} width={SIZE * 2} height={SIZE * 2} transform={`rotate(${((cut.turn + 3) % 6) * 60})`} />
        </g>
      )}
      {/* The party's own tile is lit by its lantern. */}
      {floor && current && <polygon className="hex-lit" points={corners(SIZE * 0.94)} fill={`url(#${LIT})`} />}
      <polygon className="hex-shape" points={corners(SIZE * 0.94)} />
      {floor && <polygon className="hex-bevel" points={corners(SIZE * 0.86)} />}
      {icon && !current && (
        <g className={paid ? 'emblem paid' : 'emblem'}>
          <circle r={EMBLEM} />
          <image href={icon} x={-EMBLEM * 0.82} y={-EMBLEM * 0.82} width={EMBLEM * 1.64} height={EMBLEM * 1.64} />
        </g>
      )}
      {!icon && !cracks && LABEL[shown] && !current && (
        <text className="hex-label" y={5}>
          {paid ? 'Paid' : LABEL[shown]}
        </text>
      )}
      {step !== undefined && (
        <text className="hex-step" y={-SIZE * 0.6}>
          {step}
        </text>
      )}
    </g>
  );
}

/** The emblem disc's radius. */
const EMBLEM = SIZE * 0.46;

/** The clip each slab of floor is cut with and the lantern's light; once per map. */
export function HexDefs() {
  return (
    <defs>
      <clipPath id={HEX_CLIP}>
        <polygon points={corners(SIZE * 0.94)} />
      </clipPath>
      <radialGradient id={LIT}>
        <stop offset="0" stopColor="#ffd9a0" stopOpacity="0.5" />
        <stop offset="1" stopColor="#ffb870" stopOpacity="0.16" />
      </radialGradient>
      <radialGradient id={GLOW}>
        <stop offset="0" stopColor="#ffd08a" stopOpacity="0.55" />
        <stop offset="0.35" stopColor="#f0a860" stopOpacity="0.22" />
        <stop offset="1" stopColor="#e09050" stopOpacity="0" />
      </radialGradient>
    </defs>
  );
}

/** The party: its painted marker in a pool of its own light, or a drawn token. */
export function PartyToken({ x, y }: { x: number; y: number }) {
  const marker = useContext(MapArtContext).icon('party');
  return (
    <g className="party-token" transform={`translate(${x} ${y})`}>
      {marker && <circle className="lantern-glow" r={SIZE * 2.4} fill={`url(#${GLOW})`} />}
      {marker ? <image href={marker} x={-SIZE * 0.62} y={-SIZE * 0.8} width={SIZE * 1.24} height={SIZE * 1.24} /> : <circle r={SIZE * 0.42} />}
    </g>
  );
}

/** A hex's centre on the board. */
export const hexCentre = (key: string) => centre(parseHex(key));

/** An arrow at the edge of the view toward the Boss, unless its tile is revealed and on screen. */
function BossMarker({ board, boss }: { board: Board; boss: string }) {
  const party = centre(parseHex(board.at));
  const at = centre(parseHex(boss));
  const dx = at.x - party.x;
  const dy = at.y - party.y;
  if (board.seen.includes(boss) && (dx / EDGE.x) ** 2 + (dy / EDGE.y) ** 2 <= 1) return null;
  const angle = Math.atan2(dy / EDGE.y, dx / EDGE.x);
  const x = MIDDLE.x + EDGE.x * Math.cos(angle);
  const y = MIDDLE.y + EDGE.y * Math.sin(angle);
  return (
    <g className="boss-marker" transform={`translate(${x.toFixed(1)} ${y.toFixed(1)})`} data-boss-marker>
      <polygon points="22,0 -12,-15 -4,0 -12,15" transform={`rotate(${((Math.atan2(dy, dx) * 180) / Math.PI).toFixed(1)})`} />
      <text y={36}>Boss</text>
    </g>
  );
}

/** What the hovered tile is, and how far. */
function TileInfo({ board, at, steps, busy }: { board: Board; at: string; steps: number | undefined; busy: boolean }) {
  const shown = visibleKind(board, at);
  if (!shown) return null;
  const tile = board.tiles[at]!;
  const encounter = tile.content ? registry.encounters[tile.content] : undefined;
  const enemies = encounter?.enemies.map((e) => registry.enemies[typeof e === 'string' ? e : e.enemy]?.name ?? '?');
  const known = shown !== 'unknown';
  return (
    <div className="tile-info plaque" role="status">
      <strong>{known ? NAME[shown] : 'Unexplored'}</strong>
      {known && enemies && <span>{listOf(enemies)}</span>}
      {known && shown === 'symptom' && (tile.paid ? <span>Paid: free to pass.</span> : tile.card && <span>{registry.cards[tile.card]?.name}</span>)}
      {known && shown === 'event' && tile.content && <span>{registry.events[tile.content]?.name}</span>}
      {known && HELP[shown] && <span className="muted">{HELP[shown]}</span>}
      {!busy && at !== board.at && <span className="muted">{steps === undefined ? 'No way there from here.' : `${steps} ${steps === 1 ? 'step' : 'steps'}`}</span>}
    </div>
  );
}

const NAME: Readonly<Record<Shown, string>> = {
  ...LABEL,
  path: 'Path',
  ruin: 'Collapsed',
  unknown: 'Unexplored',
};

const HELP: Partial<Record<Shown, string>> = {
  collapsing: 'Gone once you step off it.',
  ruin: 'Impassable.',
  symptom: 'Take its card to pass.',
  shop: 'Keeps its stock all run.',
  camp: 'One use: rest now or keep it for later.',
  bloom: 'Choose one: its fight, a gamble on 10% of current HP, or a Symptom.',
};

export function listOf(names: string[]): string {
  const counts = new Map<string, number>();
  for (const n of names) counts.set(n, (counts.get(n) ?? 0) + 1);
  const parts = [...counts].map(([n, c]) => (c > 1 ? `${c} × ${n}` : n));
  return parts.length > 1 ? `${parts.slice(0, -1).join(', ')} and ${parts.at(-1)}` : (parts[0] ?? '');
}

/** Pointy-top hex corners around 0,0. */
function corners(radius: number): string {
  return Array.from({ length: 6 }, (_, i) => {
    const a = (Math.PI / 180) * (60 * i - 30);
    return `${(radius * Math.cos(a)).toFixed(1)},${(radius * Math.sin(a)).toFixed(1)}`;
  }).join(' ');
}

/** A hex's centre on the board, in frame pixels from the board's origin. */
function centre(h: Hex) {
  return { x: SQRT3 * (h.q + h.r / 2) * SIZE, y: 1.5 * h.r * SIZE };
}

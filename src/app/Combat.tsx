import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { registry } from '../content/registry.ts';
import {
  apply,
  characterOf,
  choicesOf,
  forecast,
  GAUGE_MAX,
  previewCard,
  previewUltimate,
  seekTarget,
  startCombat,
  type CombatSetup,
  type CombatState,
  type Command,
  type EngineEvent,
  type EntityId,
  type Vitals,
  vitalsOf,
} from '../engine/index.ts';
import type { Battlefield } from '../stage/Battlefield.ts';
import { enemyHome, enemyUnder } from '../stage/layout.ts';
import { StageView } from '../stage/StageView.tsx';
import { CombatLog } from './CombatLog.tsx';
import { formatLog, type LogBatch } from './combatLog.ts';
import { enemyInfo } from './enemyInfo.ts';
import { useFrame } from './Frame.tsx';
import { Hand, type Aim } from './Hand.tsx';
import { Picker, type PickCommand } from './Picker.tsx';
import { cuesOf, playCues } from './sound.ts';
import { DomainCounters, EnemyInfoPanel, EnemyPlate, PartyBar, Pile, Portraits, RelicBar, UltimatePanel } from './Hud.tsx';
import { sceneUrl } from '../stage/scenes.ts';
import { POLLEN } from '../stage/pollen.ts';
import { BLOOM_STAGES, type BloomStage } from '../game/bloom.ts';
import { pollenShown } from './visual.ts';

/** Dev builds take `?pollen=<stage>` to show a Bloom stage's pollen in any fight. */
const DEV_POLLEN = import.meta.env.DEV ? BLOOM_STAGES.find((s) => s.id === new URLSearchParams(window.location.search).get('pollen'))?.id : undefined;

interface Props {
  /** Read once at mount; remount (change `key`) for the next fight. */
  setup: CombatSetup;
  /** Shown beside the turn, e.g. "Fight 2 of 3". */
  label?: string;
  /** A saved fight to go on with instead of starting `setup`'s. */
  resume?: CombatState;
  /** Called with the fight as it stands: once at the start, then after every command that resolves. */
  onChange?: (state: CombatState) => void;
  /** Called once the fight has ended and its last hits have played out. */
  onEnd: (state: CombatState) => void;
  /** A Boss fight's encounter ID, for its own background (`scenes.ts`). */
  boss?: string | undefined;
  /** The Bloom stage the fight began at, for its falling pollen; fights off the map have none. */
  bloom?: BloomStage | undefined;
}

/** One fight: the battlefield, the HUD and the hand. */
export function Combat({ setup, resume, label, onChange, onEnd, boss, bloom }: Props) {
  const { fit, stageHost, toLogical } = useFrame();
  // A resumed fight has no opening events to play: its bars show it as it stands.
  const [opening] = useState(() => (resume ? { state: resume, before: vitalsOf(resume), events: [], vitals: [] } : startCombat(setup, registry)));
  const [state, setState] = useState(opening.state);
  // The fight's real engine events, one batch per accepted command (and the opening events).
  // A resumed fight has no opening events, so its log begins with its next resolved command.
  const [logBatches, setLogBatches] = useState<LogBatch[]>(() => (opening.events.length > 0 ? [{ events: opening.events, after: opening.state }] : []));
  const logEntries = useMemo(() => formatLog(logBatches, registry), [logBatches]);
  // The source of truth between renders, so rapid input never applies a command to a stale state.
  const current = useRef(state);
  const field = useRef<Battlefield | null>(null);
  const [aim, setAim] = useState<Aim | null>(null);
  const [toast, setToast] = useState<{ text: string; id: number } | null>(null);
  const [banner, setBanner] = useState<{ text: string; id: number } | null>(null);
  const [ultimateFor, setUltimateFor] = useState<EntityId | null>(null);
  // The enemy an ultimate aimed at one will hit, while its panel is open.
  const [ultimateAim, setUltimateAim] = useState<EntityId | null>(null);
  // A play or ultimate waiting for the player to pick a card; nothing is sent until they do.
  const [picking, setPicking] = useState<PickCommand | null>(null);
  // The enemy whose inspection window is open, if any. Its window closes by itself once the
  // enemy dies or leaves the fight, or the fight ends.
  const [inspecting, setInspecting] = useState<EntityId | null>(null);
  const inspectedId = inspecting !== null && state.phase !== 'ended' && state.enemies.some((e) => e.id === inspecting && e.hp > 0) ? inspecting : null;
  // While the end of turn and enemy actions play out, the hand waits.
  const [busy, setBusy] = useState(false);
  // HP and Shield as the battlefield shows them: they step with each hit as it lands. Until combat
  // start's own hits have played, the bars show the fight as it began.
  const [shown, setShown] = useState<Vitals | null>(opening.before);
  const timers = useRef<number[]>([]);
  const [pollen] = useState(() => {
    const stage = DEV_POLLEN ?? bloom;
    return stage && pollenShown() ? POLLEN[stage] : 0;
  });

  /** Plays a resolution on the field and steps the bars with its hits. Returns how long it runs. */
  const present = useCallback((before: Vitals, events: EngineEvent[], vitals: Vitals[], after: CombatState) => {
    const { times, starts, duration } = field.current?.play(events, after) ?? { times: [], starts: [], duration: 0 };
    playCues(cuesOf(events, starts, times));
    // A new sequence finishes the previous one's bars at once, then steps through its own.
    for (const t of timers.current) window.clearTimeout(t);
    timers.current = [];
    setShown(before);
    times.forEach((t, i) => {
      if (times[i + 1] === t) return; // only the last event at each moment
      timers.current.push(window.setTimeout(() => setShown(vitals[i] ?? null), t * 1000));
    });
    timers.current.push(window.setTimeout(() => setShown(null), duration * 1000 + 100));
    return duration;
  }, []);

  const run = useCallback((command: Command) => {
    const before = current.current;
    const result = apply(before, command, registry);
    if (!result.ok) {
      setToast({ text: result.reason, id: Date.now() });
      return false;
    }
    current.current = result.state;
    setState(result.state);
    if (result.events.length > 0) setLogBatches((batches) => [...batches, { events: result.events, before, after: result.state }]);
    onChange?.(result.state);
    const duration = present(vitalsOf(before), result.events, result.vitals, result.state);
    if (command.type === 'endTurn' && duration > 0 && result.state.phase === 'player') {
      setBusy(true);
      timers.current.push(window.setTimeout(() => setBusy(false), duration * 1000 + 250));
    }
    const fired = result.events.find((e) => e.type === 'ultimateFired');
    const member = fired && result.state.members.find((m) => m.id === fired.source);
    const ultimate = member && registry.characters[member.character]?.ultimate;
    if (ultimate) setBanner({ text: ultimate.name, id: Date.now() });
    return true;
  }, [present, onChange]);

  /** Sends the command, or first opens the picker if it asks for a pick. */
  const runOrPick = useCallback(
    (command: PickCommand) => {
      if (choicesOf(current.current, command, registry) === undefined) return run(command);
      setPicking(command);
      return true;
    },
    [run],
  );
  const onPlay = useCallback(
    (card: EntityId, target?: EntityId) => runOrPick(target ? { type: 'playCard', card, target } : { type: 'playCard', card }),
    [runOrPick],
  );
  const onPick = useCallback(
    (choice: EntityId) => {
      if (picking) run({ ...picking, choice });
      setPicking(null);
    },
    [run, picking],
  );
  const cancelPick = useCallback(() => setPicking(null), []);
  const endTurn = useCallback(() => {
    if (!busy) run({ type: 'endTurn' });
  }, [run, busy]);
  // An ultimate aimed at an enemy (Last Word) is aimed in its panel: the living enemies, left to right.
  const ultimateTargets = useMemo(() => {
    const member = ultimateFor ? state.members.find((m) => m.id === ultimateFor) : undefined;
    if (!member || characterOf(member, registry)?.ultimate?.target !== 'chosenEnemy') return [];
    return state.enemies.filter((e) => e.hp > 0).sort((a, b) => a.slot - b.slot).map((e) => e.id);
  }, [ultimateFor, state]);
  const aimedAt = ultimateTargets.includes(ultimateAim ?? '') ? ultimateAim : (ultimateTargets[0] ?? null);
  const fireUltimate = useCallback(() => {
    if (ultimateFor) runOrPick({ type: 'fireUltimate', member: ultimateFor, ...(aimedAt ? { target: aimedAt } : {}) });
    setUltimateFor(null);
  }, [runOrPick, ultimateFor, aimedAt]);
  const closeUltimate = useCallback(() => setUltimateFor(null), []);

  // While an aimed ultimate's panel is open, a click on an enemy or its plate picks it (owner, 20 Dec).
  useEffect(() => {
    if (ultimateTargets.length === 0) return;
    const onDown = (e: PointerEvent) => {
      if (e.button !== 0) return;
      const el = e.target instanceof Element ? e.target : null;
      if (el?.closest('.ultimate-panel')) return;
      const s = current.current;
      const plate = el?.closest<HTMLElement>('.enemy-plate')?.dataset['enemy'];
      const body = enemyUnder(
        toLogical(e),
        s.enemies.filter((enemy) => ultimateTargets.includes(enemy.id)).flatMap((enemy) => {
          const home = enemyHome(enemy.slot, s.enemySlots);
          return home ? [{ id: enemy.id, home, size: registry.enemies[enemy.enemy]?.size }] : [];
        }),
      );
      const picked = plate ?? body;
      if (picked && ultimateTargets.includes(picked)) setUltimateAim(picked);
    };
    window.addEventListener('pointerdown', onDown);
    return () => window.removeEventListener('pointerdown', onDown);
  }, [ultimateTargets, toLogical]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (busy || ultimateFor || picking || inspectedId) return;
      if (e.key === 'e' || e.key === 'E') endTurn();
      // Shift + 1–4 opens that party member's ultimate when it is ready.
      const slot = e.shiftKey && /^Digit[1-4]$/.test(e.code) ? Number(e.code.slice(5)) - 1 : -1;
      const member = current.current.members[slot];
      if (member && member.gauge >= GAUGE_MAX) setUltimateFor(member.id);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [endTurn, busy, ultimateFor, picking, inspectedId]);

  const started = useRef(false);
  useEffect(() => {
    if (started.current) return;
    started.current = true;
    onChange?.(opening.state);
  }, [onChange, opening]);

  // The fight is over once its last hits have played out on the field.
  const ended = state.phase === 'ended' && !shown;
  const reported = useRef(false);
  useEffect(() => {
    if (!ended || reported.current) return;
    reported.current = true;
    onEnd(current.current);
  }, [ended, onEnd]);

  // Pending bar steps and the enemy-turn wait die with the fight.
  useEffect(() => () => timers.current.forEach((t) => window.clearTimeout(t)), []);

  useEffect(() => {
    if (!toast) return;
    const timer = window.setTimeout(() => setToast(null), 1400);
    return () => window.clearTimeout(timer);
  }, [toast]);

  useEffect(() => {
    if (!banner) return;
    const timer = window.setTimeout(() => setBanner(null), 1500);
    return () => window.clearTimeout(timer);
  }, [banner]);

  // Dev and e2e only: lets the settle check read actor positions, and the pollen check count the motes.
  useEffect(() => {
    if (!import.meta.env.DEV) return;
    (window as unknown as { __bloomdrawn?: unknown }).__bloomdrawn = { actors: () => field.current?.snapshot() ?? [], pollen: () => field.current?.pollen ?? null };
  }, []);

  const handOpen = state.phase === 'player' && !busy && !ultimateFor && !picking && inspectedId === null;
  const readied = handOpen ? aim : null;

  const inspect = useCallback(
    (id: EntityId) => {
      if (readied || ultimateFor || picking) return;
      if (!current.current.enemies.some((e) => e.id === id && e.hp > 0)) return;
      setInspecting(id);
    },
    [readied, ultimateFor, picking],
  );
  const closeInspect = useCallback(() => setInspecting(null), []);

  // A press on an enemy's plate or body opens its inspection window; while the window is open, a
  // press outside it closes it or switches to another enemy, and the click that follows is
  // swallowed so nothing plays behind it. Aiming a card or ultimate, or picking a card, keeps its
  // own clicks.
  const swallowClick = useRef(false);
  useEffect(() => {
    const enemyAt = (e: PointerEvent): EntityId | null => {
      const el = e.target instanceof Element ? e.target : null;
      const plate = el?.closest<HTMLElement>('.enemy-plate')?.dataset['enemy'];
      if (plate) return plate;
      const s = current.current;
      return enemyUnder(
        toLogical(e),
        s.enemies.filter((enemy) => enemy.hp > 0).flatMap((enemy) => {
          const home = enemyHome(enemy.slot, s.enemySlots);
          return home ? [{ id: enemy.id, home, size: registry.enemies[enemy.enemy]?.size }] : [];
        }),
      );
    };
    const alive = (id: EntityId) => current.current.enemies.some((enemy) => enemy.id === id && enemy.hp > 0);
    const onDown = (e: PointerEvent) => {
      if (e.button !== 0) return;
      // A new press starts a new gesture: any click left unclaimed by the last one is gone.
      swallowClick.current = false;
      const el = e.target instanceof Element ? e.target : null;
      if (el?.closest('.enemy-info')) return;
      if (inspectedId === null) {
        if (readied || ultimateFor || picking) return;
        const picked = enemyAt(e);
        if (picked === null || !alive(picked)) return;
        swallowClick.current = true;
        setInspecting(picked);
        return;
      }
      // The window is open: a press outside dismisses it, or switches to another enemy.
      e.stopPropagation();
      e.preventDefault();
      swallowClick.current = true;
      const picked = enemyAt(e);
      if (picked !== null && alive(picked) && picked !== inspectedId) setInspecting(picked);
      else setInspecting(null);
    };
    const onClick = (e: MouseEvent) => {
      const el = e.target instanceof Element ? e.target : null;
      if (el?.closest('.enemy-info')) {
        swallowClick.current = false;
        return;
      }
      if (!swallowClick.current && inspectedId === null) return;
      swallowClick.current = false;
      e.stopPropagation();
      e.preventDefault();
    };
    window.addEventListener('pointerdown', onDown, { capture: true });
    window.addEventListener('click', onClick, { capture: true });
    return () => {
      window.removeEventListener('pointerdown', onDown, { capture: true });
      window.removeEventListener('click', onClick, { capture: true });
    };
  }, [inspectedId, readied, ultimateFor, picking, toLogical]);

  const inspected = inspectedId !== null ? enemyInfo(state, inspectedId, registry) : undefined;

  const previews = useMemo(() => {
    if (ultimateFor && aimedAt) return previewUltimate(state, ultimateFor, registry, undefined, aimedAt) ?? [];
    if (!readied) return [];
    const command = readied.target
      ? { type: 'playCard' as const, card: readied.card, target: readied.target }
      : { type: 'playCard' as const, card: readied.card };
    return previewCard(state, command, registry) ?? [];
  }, [readied, state, ultimateFor, aimedAt]);

  // What the readied card, or the ultimate whose panel is open, will set off: Pursuits, executions, Threads spent.
  const coming = useMemo(() => {
    if (ultimateFor) return forecast(state, { type: 'fireUltimate', member: ultimateFor, ...(aimedAt ? { target: aimedAt } : {}) }, registry);
    return readied ? forecast(state, { type: 'playCard', card: readied.card, ...(readied.target ? { target: readied.target } : {}) }, registry) : undefined;
  }, [readied, state, ultimateFor, aimedAt]);
  // Where a Pursuit would land as things stand, following the bars as hits land. With one enemy left there is nothing to tell apart,
  // and a play that has Pursuits of its own marks where those go instead.
  const sought = useMemo(() => {
    const living = state.enemies.filter((e) => (shown ? (shown.enemies.find((v) => v.id === e.id)?.hp ?? 0) : e.hp) > 0);
    return living.length > 1 && !coming?.seeks.length ? seekTarget(state, registry, shown) : undefined;
  }, [state, shown, coming]);

  // Combat start's own events (a Choir Bell volley) play once, when the field is first up, after a short lead-in.
  const openingPending = useRef(true);
  const onReady = useCallback(
    (f: Battlefield | null) => {
      field.current = f;
      if (!f || !openingPending.current) return;
      openingPending.current = false;
      timers.current.push(
        window.setTimeout(() => present(opening.before, opening.events, opening.vitals, opening.state), OPENING_LEAD_IN * 1000),
      );
    },
    [present, opening],
  );

  return (
    <div className="combat">
      {stageHost && <StageView initialState={state} fit={fit} host={stageHost} onReady={onReady} scene={sceneUrl({ depth: setup.enemyLevel ?? 1, boss, seed: setup.seed })} pollen={pollen} />}
      <Portraits state={state} choosing={ultimateFor !== null} onUltimate={(m) => !busy && !picking && inspectedId === null && setUltimateFor(m)} />
      <DomainCounters state={state} />
      <RelicBar relics={state.relics.map((r) => r.relic)} />
      <PartyBar state={state} vitals={shown} previews={previews} coming={coming} />
      {state.enemies.map((enemy) => (
        <EnemyPlate key={enemy.id} state={state} vitals={shown} id={enemy.id} aimed={readied?.target === enemy.id || aimedAt === enemy.id} targetable={ultimateTargets.includes(enemy.id)} previews={previews} coming={coming} sought={sought?.target === enemy.id ? sought.status : undefined} onInspect={inspect} />
      ))}
      <div className="mana" aria-label="Mana">
        <strong>{state.mana}</strong>
        <span>/{state.maxMana}</span>
        <small>Mana</small>
        {state.manaDebt > 0 && <em className="mana-debt">−{state.manaDebt} next turn</em>}
      </div>
      <div className="piles">
        <Pile label="Draw" count={state.piles.draw.length} />
        <Pile label="Discard" count={state.piles.discard.length} />
        <Pile label="Graveyard" count={state.piles.graveyard.length} />
      </div>
      <div className="turn plaque">
        {label && <span className="fight-label">{label} · </span>}Turn {state.turn}
      </div>
      <CombatLog entries={logEntries} />
      <button className="end-turn" onClick={endTurn} disabled={state.phase !== 'player' || busy}>
        {busy ? 'Enemy turn' : <>End Turn <kbd>E</kbd></>}
      </button>
      {handOpen && <Hand state={state} registry={registry} onPlay={onPlay} onAim={setAim} />}
      {ultimateFor && state.phase === 'player' && (
        <UltimatePanel state={state} member={ultimateFor} targets={ultimateTargets} target={aimedAt} onTarget={setUltimateAim} onFire={fireUltimate} onClose={closeUltimate} />
      )}
      {picking && state.phase === 'player' && <Picker state={state} registry={registry} command={picking} onPick={onPick} onCancel={cancelPick} />}
      {inspected && <EnemyInfoPanel info={inspected} onClose={closeInspect} />}
      {banner && (
        <div key={banner.id} className="ultimate-banner" role="status">
          {banner.text}
        </div>
      )}
      {toast && (
        <div key={toast.id} className="toast" role="status">
          {toast.text}
        </div>
      )}
    </div>
  );
}

/** Seconds between the field appearing and combat start's events playing on it. */
const OPENING_LEAD_IN = 0.5;

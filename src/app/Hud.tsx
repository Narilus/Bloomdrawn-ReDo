import { useEffect } from 'react';
import { registry } from '../content/registry.ts';
import {
  describeKit,
  domainCounters,
  GAUGE_MAX,
  intentOf,
  previewIntent,
  previewPartyTicks,
  statusGauges,
  validate,
  type CombatState,
  type EntityId,
  type Forecast,
  type Preview,
  type StatusGauge,
  type Vitals,
} from '../engine/index.ts';
import { portraitArt } from '../stage/art.ts';
import { enemyHome } from '../stage/layout.ts';
import { hasIcon, Icon } from './icons.tsx';

// The combat HUD (docs/DESIGN.md, "Combat screen"). Every number shown comes from engine state
// or engine previews; nothing here calculates a rule.

// A status's name from its ID, each word capitalised: `status.final-verdict` is "Final Verdict".
const statusName = (id: string) => id.replace(/^status\./, '').replace(/(^|-)(.)/g, (_, dash: string, c: string) => (dash ? ' ' : '') + c.toUpperCase());

/** Previews with the branches that would resolve (a repeat's passes, a consume that can pay) laid out in order. */
const flatten = (previews: Preview[]): Preview[] => previews.flatMap((p) => [p, ...(p.resolves === false ? [] : flatten(p.branch ?? []))]);

/** Damage a list of previews would deal to one target, after Shield. */
const hpLoss = (previews: Preview[], target: EntityId) =>
  flatten(previews)
    .filter((p) => (p.op === 'damage' || p.op === 'volley' || p.op === 'loseHp') && p.target === target)
    .reduce((n, p) => n + (p.amount ?? 0) - (p.absorbed ?? 0), 0);

export function Portraits({ state, choosing, onUltimate }: { state: CombatState; choosing: boolean; onUltimate: (member: EntityId) => void }) {
  return (
    <div className={`portraits plaque${choosing ? ' choosing' : ''}`}>
      {state.members.map((m, slot) => {
        const def = registry.characters[m.character];
        const art = portraitArt[m.character];
        const ready = m.gauge >= GAUGE_MAX && state.phase === 'player';
        const kit = describeKit(state, m.id, registry);
        return (
          <button
            key={m.id}
            className={`portrait domain-${def?.domain ?? ''}${ready ? ' ready' : ''}${m.transcended ? ' transcended' : ''}`}
            onClick={() => ready && onUltimate(m.id)}
            aria-label={`${def?.name}: ultimate ${m.gauge} of ${GAUGE_MAX}${ready ? ', ready' : ''}${m.transcended ? ', Transcended' : ''}`}
          >
            <div className="portrait-ring" style={{ '--gauge': `${(m.gauge / GAUGE_MAX) * 360}deg` } as React.CSSProperties}>
              <div className="portrait-face face-crop">{art ? <img src={art} alt="" /> : <span>{def?.name.charAt(0)}</span>}</div>
            </div>
            <span className="portrait-name">{def?.name}</span>
            <span className="portrait-gauge">{ready ? <>Ready <kbd>⇧{slot + 1}</kbd></> : `${m.gauge}`}</span>
            <div className="kit-card plaque" role="tooltip">
              {def?.passive?.name && (
                <p>
                  <b>{def.passive.name}</b> <i>({def.passive.scope})</i> {kit.passive}
                </p>
              )}
              {def?.ultimate && (
                <p>
                  <b>
                    Ultimate: {def.ultimate.name}
                    {m.transcended ? ' (Transcended)' : ''}.
                  </b>{' '}
                  {kit.ultimate}
                </p>
              )}
            </div>
          </button>
        );
      })}
    </div>
  );
}

/**
 * One badge per Domain present: its icon and number, with count × damage per hit beneath when it
 * has one (Tentacles). Hover or focus shows the name, the numbers in words and the rule.
 */
export function DomainCounters({ state }: { state: CombatState }) {
  const counters = domainCounters(state, registry);
  if (counters.length === 0) return null;
  return (
    <div className="domain-counters">
      {counters.map((c) => {
        const summary =
          c.total === undefined ? `${c.label}: ${c.count}` : `${c.label}: ${c.count}, each hitting for ${c.each}: ${c.total} damage per volley`;
        return (
          <div key={c.domain} className={`counter plaque domain-${c.domain}`} tabIndex={0} aria-label={`${summary}. ${c.help ?? ''}`}>
            {hasIcon(c.icon) ? <Icon name={c.icon} /> : <span className="counter-label">{c.label}</span>}
            <span className="counter-value">
              <strong>{c.total ?? c.count}</strong>
              {c.total !== undefined && (
                <small>
                  {c.count} × {c.each}
                </small>
              )}
            </span>
            <Tip title={c.label}>
              {c.total !== undefined ? (
                <p>
                  <b>{c.count}</b> × <b>{c.each}</b> damage per hit = <b>{c.total}</b> damage per volley.
                </p>
              ) : (
                <p>
                  You have <b>{c.count}</b>.
                </p>
              )}
              {c.help && <p>{c.help}</p>}
            </Tip>
          </div>
        );
      })}
    </div>
  );
}

/** A hover and focus tooltip below its parent. */
function Tip({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="tip plaque" role="tooltip">
      <h4>{title}</h4>
      {children}
    </div>
  );
}

/** Shield as an icon and a number, with an optional pending gain. */
function ShieldBadge({ amount, gain = 0 }: { amount: number; gain?: number }) {
  return (
    <span className="shield-badge" aria-label={`Shield ${amount}${gain > 0 ? `, +${gain} from this card` : ''}`}>
      <Icon name="shield" />
      {amount}
      {gain > 0 && <em> +{gain}</em>}
    </span>
  );
}

interface UltimatePanelProps {
  state: CombatState;
  member: EntityId;
  /** For an ultimate aimed at an enemy: the living enemies it can hit, and the one chosen. Empty otherwise. */
  targets: EntityId[];
  target: EntityId | null;
  onTarget: (target: EntityId) => void;
  onFire: () => void;
  onClose: () => void;
}

export function UltimatePanel({ state, member, targets, target, onTarget, onFire, onClose }: UltimatePanelProps) {
  const m = state.members.find((x) => x.id === member);
  const def = m ? registry.characters[m.character] : undefined;
  const aimed = targets.length > 0;
  // An ultimate that picks a card can fire now; the picker opens next.
  const ready = validate(state, { type: 'fireUltimate', member, ...(aimed && target ? { target } : {}) }, registry, { pickLater: true }) === undefined;
  // Captures Enter, Escape and the arrows ahead of the hand, which is waiting underneath.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (aimed && (e.key === 'ArrowLeft' || e.key === 'ArrowRight')) {
        e.stopImmediatePropagation();
        const step = e.key === 'ArrowRight' ? 1 : -1;
        const index = targets.indexOf(target ?? '');
        onTarget(targets[(index + step + targets.length) % targets.length]!);
        return;
      }
      if (e.key !== 'Enter' && e.key !== 'Escape') return;
      e.stopImmediatePropagation();
      if (e.key === 'Enter' && ready) onFire();
      else onClose();
    };
    window.addEventListener('keydown', onKey, { capture: true });
    return () => window.removeEventListener('keydown', onKey, { capture: true });
  }, [ready, onFire, onClose, aimed, targets, target, onTarget]);
  if (!def?.ultimate) return null;
  // Enemies that share a name are told apart by their place, left to right.
  const names = targets.map((id) => registry.enemies[state.enemies.find((e) => e.id === id)?.enemy ?? '']?.name ?? id);
  const label = (i: number) => (names.filter((n) => n === names[i]).length > 1 ? `${names[i]} ${names.slice(0, i + 1).filter((n) => n === names[i]).length}` : names[i]);
  return (
    <div className="ultimate-panel plaque" role="dialog" aria-label={`${def.name}'s ultimate`}>
      <h3>
        {def.ultimate.name}
        {m?.transcended && <small className="transcended-tag"> Transcended</small>}
      </h3>
      <p>{describeKit(state, member, registry).ultimate}</p>
      {aimed && (
        <div className="ultimate-targets" role="radiogroup" aria-label="Aim at">
          <span>
            Aim at <kbd>←</kbd>
            <kbd>→</kbd>
          </span>
          {targets.map((id, i) => (
            <button key={id} role="radio" aria-checked={id === target} className={`ghost${id === target ? ' chosen' : ''}`} onClick={() => onTarget(id)}>
              {label(i)}
            </button>
          ))}
        </div>
      )}
      <div className="panel-buttons">
        <button className="end-turn" onClick={onFire} disabled={!ready}>
          Fire <kbd>Enter</kbd>
        </button>
        <button className="ghost" onClick={onClose}>
          Cancel <kbd>Esc</kbd>
        </button>
      </div>
    </div>
  );
}

/** `vitals`: HP and Shield as the battlefield currently shows them, while a sequence plays out. */
export function PartyBar({ state, vitals, previews, coming }: { state: CombatState; vitals: Vitals | null; previews: Preview[]; coming: Forecast | undefined }) {
  const gauges = statusGauges(state, registry);
  const statuses = state.party.statuses.filter((s) => !gauges.some((g) => g.status === s.status));
  const { maxHp } = state.party;
  const { hp, shield } = vitals?.party ?? state.party;
  const shieldGain = previews.filter((p) => p.op === 'gainShield' && p.target === 'party').reduce((n, p) => n + (p.amount ?? 0), 0);
  // Everything the enemies' shown intents will do to the party, with the Shield it has now, then its Bleed and Poison.
  const intents = state.phase === 'player' && !vitals ? [...state.enemies.flatMap((e) => previewIntent(state, e.id, registry)), ...previewPartyTicks(state, registry)] : [];
  const incoming = flatten(intents).filter((p) => (p.op === 'damage' || p.op === 'loseHp') && p.target === 'party').reduce((n, p) => n + (p.amount ?? 0), 0);
  const loss = hpLoss(intents, 'party');
  const after = Math.max(0, hp - loss);
  return (
    <div className="party-bar plaque">
      <div className="bar-label">
        <span>Party</span>
        <strong>
          {hp} / {maxHp}
        </strong>
        {(shield > 0 || shieldGain > 0) && (
          <ShieldBadge amount={shield} gain={shieldGain} />
        )}
      </div>
      <div className="bar">
        <div className="bar-fill" style={{ width: `${(hp / maxHp) * 100}%` }} />
        {loss > 0 && <div className="bar-ghost" style={{ left: `${(after / maxHp) * 100}%`, width: `${((hp - after) / maxHp) * 100}%` }} />}
      </div>
      {gauges.length + statuses.length > 0 && (
        <div className="plate-tags">
          {gauges.map((g) => (
            <GaugeBadge key={g.status} gauge={g} after={coming && (coming.party.find((s) => s.status === g.status)?.stacks ?? 0)} />
          ))}
          <StatusBadges statuses={statuses} />
        </div>
      )}
      {incoming > 0 && (
        <div className={`incoming${after <= 0 ? ' lethal' : loss === 0 ? ' safe' : ''}`}>
          {after <= 0 ? '☠ Lethal' : loss === 0 ? 'Safe' : `Incoming −${loss}`}
        </div>
      )}
    </div>
  );
}

interface PlateProps {
  id: EntityId;
  state: CombatState;
  vitals: Vitals | null;
  aimed: boolean;
  previews: Preview[];
  /** What the readied card or open ultimate will set off (its Pursuits, executions). */
  coming: Forecast | undefined;
  /** The status that would seek this enemy right now, for having the lowest HP. */
  sought: string | undefined;
  /** An ultimate aimed at an enemy is choosing: a click on the plate picks this enemy (`Combat.tsx`). */
  targetable?: boolean;
}

export function EnemyPlate({ id, state, vitals, aimed, previews, coming, sought, targetable = false }: PlateProps) {
  const live = state.enemies.find((e) => e.id === id);
  const home = live ? enemyHome(live.slot, state.enemySlots) : undefined;
  const shown = vitals?.enemies.find((e) => e.id === id);
  // A summon still to arrive in the sequence playing out has no plate yet.
  if (!live || !home || (vitals && !shown)) return null;
  // A Boss's bar and rousing come with the vitals too, so the plate follows the hits as they land.
  const enemy = { ...live, ...shown };
  if (shown && !shown.rousing) delete enemy.rousing;
  // Four across leaves less room: narrower plates.
  const compact = state.enemySlots >= 4;
  const width = compact ? 184 : 240;
  const def = registry.enemies[enemy.enemy];
  const loss = hpLoss(previews, id);
  const after = Math.max(0, enemy.hp - loss);
  const intent = enemy.hp > 0 ? intentOf(enemy, registry) : undefined;
  const bars = def?.phases?.length ?? 0;
  const seek = coming?.seeks.find((s) => s.target === id);
  const execution = coming?.executions.find((x) => x.target === id);
  return (
    <div
      data-enemy={id}
      className={`enemy-plate plaque${aimed ? ' aimed' : ''}${targetable ? ' targetable' : ''}${enemy.hp <= 0 ? ' defeated' : ''}${compact ? ' compact' : ''}`}
      style={{ left: home.x - width / 2, top: home.y + 22, width }}
    >
      {intent && <Intent name={intent.name} previews={previewIntent(state, id, registry)} skips={skipping(enemy.statuses)} source={id} state={state} />}
      {(seek || sought) && <SeekMark status={seek?.status ?? sought!} seek={seek} />}
      <span className="enemy-level">Lv {state.enemyLevel ?? 1}</span>
      <div className="bar-label">
        <span>{def?.name}</span>
        <strong>
          {enemy.hp} / {enemy.maxHp}
        </strong>
      </div>
      <div className="bar small">
        <div className="bar-fill" style={{ width: `${(enemy.hp / enemy.maxHp) * 100}%` }} />
        {loss > 0 && <div className="bar-ghost" style={{ left: `${(after / enemy.maxHp) * 100}%`, width: `${((enemy.hp - after) / enemy.maxHp) * 100}%` }} />}
      </div>
      {bars > 0 && <BarBlips bars={bars} spent={enemy.phase ?? 0} />}
      {(loss > 0 || execution) && (
        <div
          className={`plate-preview${execution ? ' executed' : ''}`}
          aria-label={execution && `${loss > 0 ? `−${loss}, then ` : ''}${execution.bar ? 'this HP bar is executed' : 'executed'}`}
        >
          {/* Short beside a loss, so it clears the crosshair on a narrow plate. */}
          {loss > 0 && `−${loss}`}
          {execution && (execution.bar ? ' ☠ Bar' : loss > 0 ? ' ☠' : '☠ Executed')}
        </div>
      )}
      <div className="plate-tags">
        {enemy.rousing && (
          <span className="status-badge immune" tabIndex={0} aria-label="Immune. Takes no damage until it has acted.">
            Immune
            <Tip title="Immune">
              <p>A new HP bar: takes no damage until it has acted.</p>
            </Tip>
          </span>
        )}
        {enemy.shield > 0 && <ShieldBadge amount={enemy.shield} />}
        <StatusBadges statuses={enemy.statuses} />
      </div>
    </div>
  );
}

/** A Boss's HP bars still to come: a lit blip for each, gone grey once its bar has come up. */
function BarBlips({ bars, spent }: { bars: number; spent: number }) {
  const left = bars - spent;
  return (
    <div className="bar-blips" aria-label={left === 0 ? 'Last HP bar' : `${left} more HP ${left === 1 ? 'bar' : 'bars'}`}>
      {Array.from({ length: bars }, (_, i) => (
        <span key={i} className={i < left ? 'blip' : 'blip spent'} />
      ))}
    </div>
  );
}

/** Icon badges for a bearer's statuses, each with its rule in a tooltip. */
function StatusBadges({ statuses }: { statuses: readonly { status: string; stacks: number }[] }) {
  return (
    <>
      {statuses.map((s) => {
        const def = registry.statuses[s.status];
        const name = statusName(s.status);
        // Control statuses are one-shot, and one that holds a single stack is on or off: no count.
        const count = def?.skipsAction || def?.endsAfterAction || def?.max === 1 ? '' : ` ${s.stacks}`;
        return (
          <span key={s.status} className={`status-badge ${s.status.replace(/\./g, '-')}`} tabIndex={0} aria-label={`${name}${count}. ${def?.help ?? ''}`}>
            {hasIcon(def?.icon) ? <Icon name={def.icon} /> : name}
            {count}
            <Tip title={`${name}${count}`}>{def?.help && <p>{def.help}</p>}</Tip>
          </span>
        );
      })}
    </>
  );
}

/** A capped party status (Threads): stacks over cap, shown even when empty, and what the readied play leaves of it. */
function GaugeBadge({ gauge, after }: { gauge: StatusGauge; after: number | undefined }) {
  const { status, stacks, cap, boosts } = gauge;
  const def = registry.statuses[status];
  const name = statusName(status);
  const change = after !== undefined && after !== stacks ? after : undefined;
  const bonus = boosts && `${statusName(boosts.status)} +${boosts.percent}%`;
  const state = stacks === 0 ? ' empty' : stacks >= cap ? ' full' : '';
  return (
    <span
      className={`status-badge gauge${state}`}
      tabIndex={0}
      aria-label={`${name} ${stacks} of ${cap}${change !== undefined ? `, ${change} after this` : ''}. ${bonus ? `${bonus}. ` : ''}${def?.help ?? ''}`}
    >
      {hasIcon(def?.icon) ? <Icon name={def.icon} /> : name} {stacks}
      {change !== undefined && <em className={change < stacks ? 'down' : ''}>→ {change}</em>}
      <small>/ {cap}</small>
      <Tip title={`${name} ${stacks} / ${cap}`}>
        {bonus && (
          <p>
            Now: <b>{bonus}</b>.
          </p>
        )}
        {def?.help && <p>{def.help}</p>}
      </Tip>
    </span>
  );
}

/**
 * The crosshair on the enemy that Pursuits seek. Quiet while nothing is readied; lit, with the stacks
 * it will bring, on each enemy the readied play's Pursuits will reach.
 */
function SeekMark({ status, seek }: { status: string; seek: Forecast['seeks'][number] | undefined }) {
  const def = registry.statuses[status]?.seeks;
  const name = def?.name ?? 'Target';
  const lands = seek && `+${seek.amount} ${statusName(status)}${seek.times > 1 ? ` in ${seek.times} hits` : ''}`;
  return (
    <span className={`status-badge seek-mark${seek ? ' lit' : ''}`} tabIndex={0} aria-label={`${name}${lands ? `: ${lands}` : ''}. ${def?.help ?? ''}`}>
      <Icon name="crosshair" />
      {seek && `+${seek.amount}`}
      {seek && seek.times > 1 && <small>×{seek.times}</small>}
      <Tip title={name}>
        {lands && <p>{lands} from this play.</p>}
        {def && <p>{def.help}</p>}
      </Tip>
    </span>
  );
}

/** The control status that will make this enemy skip its action, if any. */
const skipping = (statuses: readonly { status: string }[]) => {
  const control = statuses.find((s) => registry.statuses[s.status]?.skipsAction);
  return control ? statusName(control.status) : undefined;
};

/** An enemy's shown intent: its name, then an icon and exact number for each thing it will do, or that it will skip. */
function Intent({ name, previews, skips, source, state }: { name: string; previews: Preview[]; skips?: string | undefined; source: string; state: CombatState }) {
  if (skips) {
    return (
      <div className="intent skipped" aria-label={`Intent: ${name}, skipped (${skips})`}>
        <b>{name}</b> <span className="intent-part">skips ({skips})</span>
      </div>
    );
  }
  // Shield for every enemy shows once, marked "all".
  const shields = previews.filter((p) => p.op === 'gainShield');
  // What lands on another enemy names it; what lands on the enemy itself says so.
  const onto = (target: string | undefined) => {
    if (target === source) return 'itself';
    const other = state.enemies.find((e) => e.id === target);
    return other && registry.enemies[other.enemy]?.name;
  };
  // `short`: what the field shows in place of the words, kept for the label (a long part would run under a neighbour's plate).
  const parts = previews.flatMap((p): { icon?: string | undefined; amount?: number | undefined; times?: number; words: string; short?: string; all?: boolean; to?: string | undefined }[] => {
    if (p.op === 'damage') return [{ icon: 'attack', amount: p.amount, words: `${p.amount} damage` }];
    // A repeat of one hit (The Vines) shows the hit and how many times.
    if (p.op === 'repeat') {
      const hits = (p.branch ?? []).filter((b) => b.op === 'damage');
      if (hits.length === 0) return [{ words: 'no hits' }];
      return [{ icon: 'attack', amount: hits[0]!.amount, times: hits.length, words: `${hits[0]!.amount} damage ${hits.length} times` }];
    }
    if (p.op === 'gainShield') {
      if (p !== shields[0]) return [];
      return shields.length > 1
        ? [{ icon: 'shield', amount: p.amount, words: `${p.amount} Shield to every enemy`, all: true }]
        : p.target === source
          ? [{ icon: 'shield', amount: p.amount, words: `${p.amount} Shield` }]
          : [{ icon: 'shield', amount: p.amount, words: `${p.amount} Shield to ${onto(p.target)}`, to: onto(p.target) }];
    }
    if (p.op === 'heal') return [{ icon: 'heal', amount: p.amount, words: `heals an ally ${p.amount}` }];
    if (p.op === 'summon') return [{ icon: 'summon', amount: p.amount, words: `summons ${p.amount}` }];
    if (p.op === 'clearStatuses') return [{ words: 'clears its statuses' }];
    if (p.op === 'applyStatus') {
      const icon = registry.statuses[p.status ?? '']?.icon;
      const self = p.target === source ? 'itself' : undefined;
      // Without an icon the words show, and "to itself" follows them: say it once.
      return [{ icon, amount: p.amount, words: `${p.amount} ${statusName(p.status ?? '')}${self ? ' on itself' : ''}`, short: `${p.amount} ${statusName(p.status ?? '')}`, to: self }];
    }
    if (p.op === 'drawFewer') return [{ words: `you draw ${p.amount} fewer next turn`, short: `−${p.amount} draw` }];
    if (p.op === 'inflictCurse') return [{ words: `adds ${p.name ?? 'a Curse'}`, short: 'Curse' }];
    if (p.op === 'foretell') return [{ words: `${p.name} next turn` }];
    if (p.op === 'wither') return [{ words: 'then withers' }];
    return [];
  });
  const attacks = flatten(previews).some((p) => p.op === 'damage');
  return (
    <div className={`intent${attacks ? ' attack' : ''}`} aria-label={`Intent: ${name}, ${parts.map((p) => p.words).join(', ')}`}>
      <b>{name}</b>
      {parts.map((p, i) => (
        <span key={i} className={`intent-part ${p.icon ?? ''}`}>
          {hasIcon(p.icon) ? <Icon name={p.icon} /> : (p.short ?? p.words)}
          {hasIcon(p.icon) && p.amount}
          {p.times !== undefined && <small> ×{p.times}</small>}
          {p.all && <small> all</small>}
          {p.to && <small> to {p.to}</small>}
        </span>
      ))}
    </div>
  );
}

export function Pile({ label, count }: { label: string; count: number }) {
  return (
    <div className="pile plaque">
      <strong>{count}</strong>
      <small>{label}</small>
    </div>
  );
}

/** The run's relics along the top, in acquisition order, each with its rule on hover or focus. */
/** The relics held, by ID in acquisition order, with their rules as tooltips. */
export function RelicBar({ relics }: { relics: readonly string[] }) {
  return (
    <div className="relics plaque" aria-label="Relics">
      <span>Relics</span>
      {relics.length === 0 && <span className="muted">none yet</span>}
      {relics.map((id) => {
        const def = registry.relics[id];
        return (
          <span key={id} className={`relic tier-${def?.tier ?? 'common'}`} tabIndex={0} aria-label={`${def?.name}, ${def?.tier}: ${def?.text}`}>
            {def?.name ?? id}
            <Tip title={def?.name ?? id}>
              <p className="tier-line">{def?.tier}</p>
              <p>{def?.text}</p>
            </Tip>
          </span>
        );
      })}
    </div>
  );
}

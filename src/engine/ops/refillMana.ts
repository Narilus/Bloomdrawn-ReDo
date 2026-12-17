import { z } from 'zod';
import type { OpCall } from '../defs.ts';
import type { EngineEvent } from '../events.ts';
import type { Operation } from '../operation.ts';
import type { CombatState } from '../state.ts';

export interface RefillManaArgs extends OpCall {
  op: 'refillMana';
}

/** Mana back up to this turn's maximum; Mana already above it stays. */
export const refillMana = (): RefillManaArgs => ({ op: 'refillMana' });

const shortfall = (state: CombatState) => Math.max(0, state.maxMana - state.mana);

export const refillManaOp: Operation<RefillManaArgs> = {
  args: z.strictObject({ op: z.literal('refillMana') }),
  resolve(draft, _args, ctx) {
    const amount = shortfall(draft);
    draft.mana += amount;
    const event: EngineEvent = { type: 'resourceGained', source: ctx.source, resource: 'mana', amount };
    if (ctx.owner !== undefined) event.owner = ctx.owner;
    return { events: [event] };
  },
  preview: (state) => [{ op: 'refillMana', resource: 'mana', amount: shortfall(state) }],
  describe: () => 'Refill your Mana',
};

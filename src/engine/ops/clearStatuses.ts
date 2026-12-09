import { z } from 'zod';
import type { OpCall } from '../defs.ts';
import type { EngineEvent } from '../events.ts';
import { titleCase } from '../formula.ts';
import type { Operation } from '../operation.ts';
import { bearerOf } from '../statuses.ts';

export interface ClearStatusesArgs extends OpCall {
  op: 'clearStatuses';
  /** Only these statuses (the party's Bleed and Poison); every status if absent. */
  statuses?: string[];
}

/** Removes statuses from the source's side: all of them (a Boss's Rouse), or only those named (a cleanse). */
export const clearStatuses = (...statuses: string[]): ClearStatusesArgs => ({ op: 'clearStatuses', ...(statuses.length ? { statuses } : {}) });

const clears = (args: ClearStatusesArgs, status: string) => args.statuses === undefined || args.statuses.includes(status);

export const clearStatusesOp: Operation<ClearStatusesArgs> = {
  args: z.strictObject({ op: z.literal('clearStatuses'), statuses: z.array(z.string().min(1)).min(1).optional() }),
  resolve(draft, args, ctx, registry) {
    const bearer = bearerOf(draft, ctx.source, registry);
    if (!bearer) return { events: [] };
    const removed = bearer.statuses.filter((s) => clears(args, s.status));
    bearer.statuses.splice(0, bearer.statuses.length, ...bearer.statuses.filter((s) => !clears(args, s.status)));
    return {
      events: removed.map((s): EngineEvent => ({ type: 'statusRemoved', source: ctx.source, target: bearer.id, status: s.status })),
    };
  },
  preview(state, args, ctx, registry) {
    const bearer = bearerOf(state, ctx.source, registry);
    return [{ op: 'clearStatuses', ...(bearer ? { target: bearer.id, amount: bearer.statuses.filter((s) => clears(args, s.status)).length } : {}) }];
  },
  describe: (args) => {
    if (args.statuses === undefined) return 'Clear its statuses';
    const names = args.statuses.map((s) => titleCase(s.replace(/^status\./, '')));
    return `Remove all ${names.join(' and ')} from the party`;
  },
};

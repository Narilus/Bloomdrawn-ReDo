import { z } from 'zod';
import type { OpCall, Registry } from '../defs.ts';
import { evaluate, formulaSchema, titleCase, type Formula } from '../formula.ts';
import type { Operation, OpContext } from '../operation.ts';
import type { CombatState } from '../state.ts';
import { getOp } from './index.ts';

export interface IfConsumeArgs extends OpCall {
  op: 'ifConsume';
  resource: string;
  amount: Formula;
  branch: OpCall[];
}

/** Spend a resource for a bonus branch. Nothing is spent unless the whole branch can resolve. */
export const ifConsume = (resource: string, amount: Formula, branch: OpCall[]): IfConsumeArgs => ({
  op: 'ifConsume',
  resource,
  amount,
  branch,
});

function check(state: CombatState, args: IfConsumeArgs, ctx: OpContext, registry: Registry) {
  const need = Math.max(0, Math.floor(evaluate(args.amount, state, ctx, registry)));
  const enough = (state.resources[args.resource] ?? 0) >= need;
  const branchCtx = { ...ctx, consumed: need };
  const ops = args.branch.map((call) => ({ call, op: getOp(registry, call.op) }));
  // A branch whose every operation would change nothing (a heal at full HP) doesn't resolve either:
  // the spender rule (DESIGN.md, "Rules per Domain").
  const resolves =
    enough &&
    ops.every(({ call, op }) => op !== undefined && op.validate?.(state, call, branchCtx, registry) === undefined) &&
    !ops.every(({ call, op }) => op?.idle?.(state, call, branchCtx, registry));
  return { need, resolves };
}

export const ifConsumeOp: Operation<IfConsumeArgs> = {
  args: z.strictObject({
    op: z.literal('ifConsume'),
    resource: z.string().min(1),
    amount: formulaSchema,
    branch: z.array(z.looseObject({ op: z.string() })).min(1),
  }),
  resolve(draft, args, ctx, registry) {
    const { need, resolves } = check(draft, args, ctx, registry);
    if (!resolves) return { events: [] };
    draft.resources[args.resource] = (draft.resources[args.resource] ?? 0) - need;
    const event = { type: 'resourceConsumed' as const, source: ctx.source, resource: args.resource, amount: need };
    return {
      // Consuming none (a "consume all" with none left) still resolves the branch, but isn't a consume: nothing triggers on it (owner, 17 Dec).
      events: need === 0 ? [] : [ctx.owner === undefined ? event : { ...event, owner: ctx.owner }],
      then: args.branch,
      consumed: need,
      spent: args.resource,
    };
  },
  preview(state, args, ctx, registry) {
    const { need, resolves } = check(state, args, ctx, registry);
    return [{ op: 'ifConsume', resource: args.resource, amount: need, resolves }];
  },
  describe(args, show, registry) {
    const branch = args.branch.map((call) => {
      const text = getOp(registry, call.op)?.describe(call, show, registry) ?? call.op;
      return text.charAt(0).toLowerCase() + text.slice(1);
    });
    return `Consume ${show(args.amount)} ${titleCase(args.resource)}: ${branch.join(', ')}`;
  },
  children: (args) => args.branch,
};

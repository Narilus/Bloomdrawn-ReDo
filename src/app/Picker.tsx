import { useEffect } from 'react';
import { choicesOf, type CardInstance, type CombatState, type Command, type EntityId, type Registry } from '../engine/index.ts';
import { CardView } from './CardView.tsx';

export type PickCommand = Exclude<Command, { type: 'endTurn' }>;

interface Props {
  state: CombatState;
  registry: Registry;
  /** The play or ultimate waiting for its pick. */
  command: PickCommand;
  onPick: (card: EntityId) => void;
  /** Sends nothing, so the play is undone: the card stays in hand and nothing is spent (owner, 17 Dec). */
  onCancel: () => void;
}

const KEYS = ['1', '2', '3', '4', '5', '6', '7', '8', '9', '0'];

/**
 * Picks the card a play or ultimate acts on (Twinning copies one in hand; Abundance one in the draw
 * pile). With nothing to pick it opens empty and offers only Cancel. Cards from the draw pile are
 * shown by owner and name, never in draw order.
 */
export function Picker({ state, registry, command, onPick, onCancel }: Props) {
  const choices = choicesOf(state, command, registry) ?? [];
  const piles = [...state.piles.hand, ...state.piles.draw];
  const cards = choices.map((uid) => piles.find((c) => c.uid === uid)).filter((c): c is CardInstance => c !== undefined);
  if (cards.some((c) => state.piles.draw.includes(c))) {
    const slot = (c: CardInstance) => state.members.findIndex((m) => m.id === c.owner);
    cards.sort((a, b) => slot(a) - slot(b) || (registry.cards[a.card]?.name ?? '').localeCompare(registry.cards[b.card]?.name ?? ''));
  }
  const title =
    command.type === 'fireUltimate'
      ? registry.characters[state.members.find((m) => m.id === command.member)?.character ?? '']?.ultimate?.name
      : registry.cards[state.piles.hand.find((c) => c.uid === command.card)?.card ?? '']?.name;

  // Captures keys ahead of the hand and the ultimate panel.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const index = KEYS.indexOf(e.key);
      if (e.key !== 'Escape' && index < 0) return;
      e.stopImmediatePropagation();
      if (e.key === 'Escape') onCancel();
      else if (cards[index]) onPick(cards[index].uid);
    };
    window.addEventListener('keydown', onKey, { capture: true });
    return () => window.removeEventListener('keydown', onKey, { capture: true });
  }, [cards, onPick, onCancel]);

  return (
    <div className="picker plaque" role="dialog" aria-label={`${title ?? 'Choose'}: choose a card`}>
      <h3>{title}</h3>
      <p>{cards.length > 0 ? 'Choose a card.' : 'There is no card to choose.'}</p>
      {cards.length > 0 && (
        <div className="picker-cards">
          {cards.map((card, i) => (
            <button key={card.uid} className="picker-card" data-card={card.card} onClick={() => onPick(card.uid)}>
              <CardView card={card} state={state} registry={registry} playable keyHint={KEYS[i]} />
            </button>
          ))}
        </div>
      )}
      <div className="panel-buttons">
        <button className="ghost" onClick={onCancel}>
          Cancel <kbd>Esc</kbd>
        </button>
      </div>
    </div>
  );
}

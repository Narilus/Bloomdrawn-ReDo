import { registry } from '../content/registry.ts';

// Filter chips, shared by the inventory's weapons and the banners' Focus menu (owner, 15 Nov and 20 Dec).

/** All, then every Domain by name. */
export const DOMAINS: [string, string][] = [['all', 'All'], ...Object.entries(registry.domains).map(([id, d]): [string, string] => [id, d.name])];

/** A character's Domain; a weapon's is its own, or a signature weapon's its character's. */
export function domainOf(id: string): string | undefined {
  const character = registry.characters[id];
  if (character) return character.domain;
  const weapon = registry.weapons[id];
  return weapon?.domain ?? (weapon?.signature ? registry.characters[weapon.signature]?.domain : undefined);
}

/** A row of chips, one pressed. */
export function Filter<T extends string>({ label, options, chosen, onChoose }: { label: string; options: readonly [T, string][]; chosen: T; onChoose: (key: T) => void }) {
  return (
    <div className="inventory-filter" role="group" aria-label={label}>
      <span>{label}</span>
      {options.map(([key, text]) => (
        <button key={key} className="filter-chip" aria-pressed={chosen === key} onClick={() => onChoose(key)}>
          {text}
        </button>
      ))}
    </div>
  );
}

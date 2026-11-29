import { Icon } from './icons.tsx';

// Inventory items' painted icons (M6.11; owner, 29 Nov), picked with `npm run art -- pick <raw.png> --item`:
// src/assets/items/<name>.png is the item <name> with its first "-" read as "." (memory-faint is
// memory.faint), and bloom.png is the Purified Blooms (the profile's pulls). An item without art keeps
// its drawn glyph.

const ART: Readonly<Record<string, string>> = Object.fromEntries(
  Object.entries(import.meta.glob<string>('../assets/items/*.png', { eager: true, import: 'default' })).map(([path, url]) => {
    const name = path.replace(/^.*\/|\.png$/g, '');
    return [name === 'bloom' ? 'pulls' : name.replace('-', '.'), url];
  }),
);

/** Whether an item (or `pulls`, the Purified Blooms) has its painted icon. */
export const hasItemArt = (id: string) => id in ART;

/** An item's painted icon, or its drawn glyph (`icon`) until it has one. */
export function ItemIcon({ id, icon, className = '' }: { id: string; icon: string; className?: string }) {
  const art = ART[id];
  return art ? <img className={`icon item-art${className ? ` ${className}` : ''}`} src={art} alt="" draggable={false} /> : <Icon name={icon} className={className} />;
}

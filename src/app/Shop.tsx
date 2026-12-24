import { useState } from 'react';
import { ITEMS } from '../content/items.ts';
import { registry } from '../content/registry.ts';
import type { Profile } from '../game/profile.ts';
import { buyDupe, buyWare, DUPE_PRICE, MATERIAL_ITEMS, MEMORY_PRICES, WARE_PRICES, type ShopResult, type WareResult } from '../game/shop.ts';
import { ItemIcon } from './ItemIcon.tsx';
import { Currencies } from './MainMenu.tsx';
import { Art } from './Roster.tsx';
import { SideList } from './SideList.tsx';

// The Profile Shop (docs/notes/m6-depth.md, "Profile Shop"; owner, 31 Oct): character dupes for
// Pollen, the starters' included. Owner, 24 Dec: Memories (EXP) and Domain ascension materials for
// Ducats, in tabs beside the dupes. Laid out like the inventory: a list down the left, a grid of
// what's for sale, the chosen one's detail. The game says what can be bought and why not; a purchase asks first.

type Tab = 'dupes' | 'exp' | 'materials';
type WareTab = Exclude<Tab, 'dupes'>;

const TABS: readonly [Tab, string][] = [
  ['dupes', 'Character dupes'],
  ['exp', 'EXP'],
  ['materials', 'Materials'],
];

/** The wares each Ducat tab sells, in order: the Memories and every Domain's ascension material. */
const WARES: Record<WareTab, readonly string[]> = {
  exp: Object.keys(MEMORY_PRICES),
  materials: MATERIAL_ITEMS,
};

interface ShopProps {
  profile: Profile;
  /** Every character the profile can field, the starters included. */
  owned: readonly string[];
  onBuy: (character: string) => Promise<ShopResult>;
  /** Buys one Memory or Domain ascension material for Ducats. */
  onBuyWare: (item: string) => Promise<WareResult>;
  onBack: () => void;
}

const levelsOf = (id: string) => registry.characters[id]?.dupes?.length ?? 0;

export function Shop({ profile: initial, owned, onBuy, onBuyWare, onBack }: ShopProps) {
  const [profile, setProfile] = useState(initial);
  const [tab, setTab] = useState<Tab>('dupes');
  const [chosen, setChosen] = useState(owned[0]);
  const [chosenWare, setChosenWare] = useState<Record<WareTab, string>>({ exp: WARES.exp[0]!, materials: WARES.materials[0]! });
  const [confirming, setConfirming] = useState(false);
  const [busy, setBusy] = useState(false);
  const [note, setNote] = useState<string>();
  const id = chosen && owned.includes(chosen) ? chosen : owned[0];
  const def = id ? registry.characters[id] : undefined;
  const level = id ? (profile.dupes?.[id] ?? 0) : 0;
  // What a purchase would do, from the game: bought, or why not.
  const check = id ? buyDupe(profile, id, owned, levelsOf(id)) : undefined;
  const wares = tab === 'dupes' ? [] : WARES[tab];
  const ware = tab === 'dupes' ? undefined : wares.includes(chosenWare[tab]) ? chosenWare[tab] : wares[0];
  const wareDef = ware ? ITEMS[ware] : undefined;
  const held = ware ? (profile.items?.[ware] ?? 0) : 0;
  const warePrice = ware ? WARE_PRICES[ware] : undefined;
  const wareCheck = ware && warePrice !== undefined ? buyWare(profile, ware) : undefined;
  const chooseTab = (next: Tab) => (setTab(next), setConfirming(false), setNote(undefined));
  const choose = (next: string) => (setChosen(next), setConfirming(false), setNote(undefined));
  const chooseWare = (item: string) => {
    if (tab === 'dupes') return;
    setChosenWare({ ...chosenWare, [tab]: item });
    setConfirming(false);
    setNote(undefined);
  };
  const buy = async () => {
    if (!id || busy) return;
    setBusy(true);
    try {
      const result = await onBuy(id);
      if (!result.ok) return setNote(result.reason);
      setProfile(result.profile);
      setNote(`${def?.name ?? id} is now P${result.level}.`);
    } catch (err) {
      setNote(err instanceof Error ? err.message : String(err));
    } finally {
      setBusy(false);
      setConfirming(false);
    }
  };
  const purchaseWare = async () => {
    if (!ware || busy) return;
    setBusy(true);
    try {
      const result = await onBuyWare(ware);
      if (!result.ok) return setNote(result.reason);
      setProfile(result.profile);
      const n = result.profile.items?.[ware] ?? 0;
      setNote(`Bought ${wareDef?.name ?? ware}. Held: ${n.toLocaleString('en-GB')}.`);
    } catch (err) {
      setNote(err instanceof Error ? err.message : String(err));
    } finally {
      setBusy(false);
      setConfirming(false);
    }
  };

  return (
    <div className="inventory-screen shop-screen">
      <Currencies profile={profile} pollen />
      <nav className="inventory-nav" aria-label="Shop">
        <h2 className="panel-title">Shop</h2>
        <SideList label="Wares" items={TABS} chosen={tab} onChoose={chooseTab} />
        <button className="ghost side-back" onClick={onBack}>
          Back
        </button>
      </nav>
      <div className="inventory-body" role="tabpanel">
        {tab === 'dupes' ? (
          <>
            <ul className="shop-grid">
              {owned.map((c) => {
                const d = registry.characters[c];
                const p = profile.dupes?.[c] ?? 0;
                return (
                  <li key={c}>
                    <button
                      className={`roster-tile shop-tile domain-${d?.domain ?? ''}`}
                      aria-pressed={c === id}
                      aria-label={levelsOf(c) ? `${d?.name ?? c}, P${p}` : `${d?.name ?? c}, no Potential levels yet`}
                      onClick={() => choose(c)}
                    >
                      <Art id={c} className="roster-art" />
                      <strong>{d?.name ?? c}</strong>
                      {levelsOf(c) ? <em className="roster-level">P{p}</em> : null}
                    </button>
                  </li>
                );
              })}
            </ul>
            {id && def && (
              <aside className="inventory-detail shop-detail" aria-label="Character dupe">
                <h3>{def.name}</h3>
                {def.dupes?.length ? (
                  <>
                    <p className="inventory-held">
                      P{level} of {def.dupes.length}
                    </p>
                    <ol className="character-dupes" aria-label="Potential">
                      {def.dupes.map((d, i) => (
                        <li key={i} className={i < level ? 'reached' : i === level ? 'next' : undefined}>
                          <em>P{i + 1}</em>
                          {d.text}
                        </li>
                      ))}
                    </ol>
                  </>
                ) : (
                  <p>No Potential levels yet, so none to buy.</p>
                )}
                {level < (def.dupes?.length ?? 0) && (
                  <>
                    <p className="shop-price">
                      P{level + 1} for {DUPE_PRICE} Pollen
                    </p>
                    <button className="end-turn" disabled={busy || !check?.ok} onClick={() => (setNote(undefined), setConfirming(true))}>
                      Buy
                    </button>
                  </>
                )}
                <p className="inventory-note" role="status">
                  {note ?? (check && !check.ok && def.dupes?.length ? check.reason : '')}
                </p>
                {confirming && (
                  <div className="weapon-confirm" role="alertdialog" aria-label="Confirm purchase">
                    <p>
                      Buy {def.name}'s P{level + 1} for {DUPE_PRICE} Pollen?
                    </p>
                    <div className="panel-buttons">
                      <button className="end-turn" autoFocus disabled={busy} onClick={() => void buy()}>
                        Buy
                      </button>
                      <button className="ghost" disabled={busy} onClick={() => setConfirming(false)}>
                        Cancel
                      </button>
                    </div>
                  </div>
                )}
              </aside>
            )}
          </>
        ) : (
          <>
            <ul className="inventory-grid shop-wares">
              {wares.map((item) => {
                const d = ITEMS[item];
                const n = profile.items?.[item] ?? 0;
                return (
                  <li key={item}>
                    <button
                      className={`inventory-item${n === 0 ? ' none' : ''}`}
                      aria-pressed={item === ware}
                      aria-label={`${d?.name ?? item}: ${n.toLocaleString('en-GB')}`}
                      onClick={() => chooseWare(item)}
                    >
                      <ItemIcon id={item} icon={d?.icon ?? 'memory'} className={`item-icon item-${d?.icon ?? 'memory'}`} />
                      <span className="inventory-name">{d?.name ?? item}</span>
                      <strong>{n.toLocaleString('en-GB')}</strong>
                    </button>
                  </li>
                );
              })}
            </ul>
            {ware && wareDef && warePrice !== undefined && (
              <aside className="inventory-detail shop-detail shop-ware-detail" aria-label="Ware">
                <ItemIcon id={ware} icon={wareDef.icon} className={`item-icon item-${wareDef.icon}`} />
                <h3>{wareDef.name}</h3>
                <p className="inventory-held">Held: {held.toLocaleString('en-GB')}</p>
                <p>{wareDef.text}</p>
                <p className="shop-price">{warePrice} Ducats</p>
                <button className="end-turn" disabled={busy || !wareCheck?.ok} onClick={() => (setNote(undefined), setConfirming(true))}>
                  Buy
                </button>
                <p className="inventory-note" role="status">
                  {note ?? (wareCheck && !wareCheck.ok ? wareCheck.reason : '')}
                </p>
                {confirming && (
                  <div className="weapon-confirm" role="alertdialog" aria-label="Confirm purchase">
                    <p>
                      Buy {wareDef.name} for {warePrice} Ducats?
                    </p>
                    <div className="panel-buttons">
                      <button className="end-turn" autoFocus disabled={busy} onClick={() => void purchaseWare()}>
                        Buy
                      </button>
                      <button className="ghost" disabled={busy} onClick={() => setConfirming(false)}>
                        Cancel
                      </button>
                    </div>
                  </div>
                )}
              </aside>
            )}
          </>
        )}
      </div>
    </div>
  );
}

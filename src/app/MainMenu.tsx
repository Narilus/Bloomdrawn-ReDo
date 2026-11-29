import { useState } from 'react';
import { itemCount, ITEMS } from '../content/items.ts';
import { BLOOM, plural, runBanking, type Profile } from '../game/profile.ts';
import { levelProgress, unclaimed } from '../game/profileLevel.ts';
import type { RunSave } from '../save/run.ts';
import { titleArt } from '../stage/titleArt.ts';
import { ItemIcon } from './ItemIcon.tsx';
import { Banking, DEF } from './Labyrinth.tsx';
import { Art } from './Roster.tsx';
import type { Boot } from './saves.ts';

// The main menu (docs/notes/m6-depth.md, "Main menu"; owner, 31 Oct): Expedition, Trials, Roster,
// Banners, Inventory, Options and Exit down the left, the chosen team's front character on the
// right, Ducats and Purified Blooms top right, and the profile level badge top left (M6.6). Expedition and Banners open a sub-menu in place.

/** Ducats and Purified Blooms (or just one) as icons and numbers, each named in a tooltip, top right; Pollen beside them where it's spent (the Shop). */
export function Currencies({ profile, only, pollen = false }: { profile: Profile; only?: 'ducat' | 'bloom'; pollen?: boolean }) {
  const counts = [
    ...(pollen ? [{ id: 'pollen', icon: 'pollen', name: 'Pollen', n: profile.items?.pollen ?? 0 }] : []),
    { id: 'money', icon: 'ducat', name: 'Ducats', n: profile.items?.money ?? 0 },
    { id: 'pulls', icon: 'bloom', name: `${BLOOM}s`, n: profile.pulls },
  ].filter((c) => !only || c.icon === only);
  return (
    <div className="currencies">
      {counts.map(({ id, icon, name, n }) => (
        <p key={icon} className={`currency currency-${icon}`} data-tip={name} tabIndex={0}>
          <ItemIcon id={id} icon={icon === 'pollen' ? ITEMS.pollen!.icon : icon} />
          <span className="sr-only">{name}</span>
          <strong>{n.toLocaleString('en-GB')}</strong>
        </p>
      ))}
    </div>
  );
}

/** The profile level as a ring of progress toward the next, with a pip while a reward waits. Top left of the main menu. */
export function ProfileBadge({ profile, onOpen }: { profile: Profile; onOpen: () => void }) {
  const { level, into, need } = levelProgress(profile.exp);
  const waiting = unclaimed(profile).length;
  const share = need === 0 ? 1 : into / need;
  return (
    <button
      className="profile-badge"
      onClick={onOpen}
      aria-label={`Profile level ${level}${waiting > 0 ? `, ${plural(waiting, 'reward')} to claim` : ''}`}
      style={{ '--progress': `${share * 360}deg` } as React.CSSProperties}
    >
      <span className="profile-ring">
        <strong>{level}</strong>
      </span>
      <span className="profile-badge-label">Profile</span>
      {waiting > 0 && <em className="profile-pip">{waiting}</em>}
    </button>
  );
}

interface MenuProps {
  boot: Boot;
  /** The character shown beside the menu: the front of the chosen team. */
  featured: string | undefined;
  onContinue: (save: RunSave) => void;
  /** Goes on to party select for a new expedition, abandoning the saved run (given) first. */
  onNew: (saved: RunSave | null) => Promise<void>;
  onTrials: () => void;
  onRoster: () => void;
  onBanner: (kind: 'character' | 'weapon') => void;
  onInventory: () => void;
  onShop: () => void;
  onOptions: () => void;
  onProfile: () => void;
}

type Open = 'expedition' | 'banners' | null;

export function MainMenu({ boot, featured, onContinue, onNew, onTrials, onRoster, onBanner, onInventory, onShop, onOptions, onProfile }: MenuProps) {
  const { profile, run, ended } = boot;
  const [art] = useState(titleArt);
  // A saved run opens the menu on Continue.
  const [open, setOpen] = useState<Open>(run ? 'expedition' : null);
  const [confirming, setConfirming] = useState(false);
  const [busy, setBusy] = useState(false);
  const [exiting, setExiting] = useState(false);
  // A rare item waiting in the inventory (an SSR Selector) marks it with a "!".
  const flagged = Object.entries(ITEMS).some(([id, item]) => item.flag && (profile.items?.[id] ?? 0) > 0);
  const toggle = (menu: Open) => setOpen((was) => (was === menu ? null : menu));
  const startNew = (saved: RunSave | null) => {
    if (busy) return;
    setBusy(true);
    void onNew(saved).finally(() => setBusy(false));
  };
  // A page can only close a window it opened, so a browser tab usually stays; the desktop build will quit.
  const exit = () => {
    window.close();
    setExiting(true);
  };

  return (
    <div className={art.backdrop ? 'main-menu has-backdrop' : 'main-menu'}>
      {art.backdrop && (
        <>
          <img className="menu-backdrop" src={art.backdrop} alt="" draggable={false} />
          <div className="menu-shade" />
        </>
      )}
      {featured && <Art id={featured} className="menu-art" />}
      <Currencies profile={profile} />
      <ProfileBadge profile={profile} onOpen={onProfile} />
      <div className="menu-column">
        <div className="menu-title">
          <h1>Bloomdrawn</h1>
          {art.flourish && <img className="menu-flourish" src={art.flourish} alt="" draggable={false} />}
        </div>
        <nav className="menu-list" aria-label="Main menu">
          <button className="menu-item" aria-expanded={run ? open === 'expedition' : undefined} onClick={() => (run ? toggle('expedition') : startNew(null))}>
            Expedition
          </button>
          {run && open === 'expedition' && (
            <div className="menu-sub">
              <button className="menu-item" onClick={() => onContinue(run)}>
                Continue
              </button>
              <button className="menu-item" onClick={() => setConfirming(true)}>
                New expedition
              </button>
            </div>
          )}
          <button className="menu-item" onClick={onTrials}>
            Trials
          </button>
          <button className="menu-item" onClick={onRoster}>
            Roster
          </button>
          <button className="menu-item" aria-expanded={open === 'banners'} onClick={() => toggle('banners')}>
            Banners
          </button>
          {open === 'banners' && (
            <div className="menu-sub">
              <button className="menu-item" onClick={() => onBanner('character')}>
                Character banner
              </button>
              <button className="menu-item" onClick={() => onBanner('weapon')}>
                Weapon banner
              </button>
            </div>
          )}
          <button className="menu-item" onClick={onInventory} aria-label={flagged ? 'Inventory, an item ready to use' : undefined}>
            Inventory
            {flagged && (
              <em className="item-flag menu-flag" aria-hidden="true">
                !
              </em>
            )}
          </button>
          <button className="menu-item" onClick={onShop}>
            Shop
          </button>
          <button className="menu-item" onClick={onOptions}>
            Options
          </button>
          <button className="menu-item" onClick={exit}>
            Exit
          </button>
        </nav>
      </div>
      {ended && (
        <div className="menu-notice" role="status">
          <p>The saved run couldn't be resumed ({ended.reason}), so it ended as abandoned.</p>
          <Banking banked={ended.banked} profile={undefined} />
        </div>
      )}
      {exiting && (
        <div className="menu-notice" role="status">
          <p>The browser keeps this tab open. Your progress is saved, so it can be closed now.</p>
          <button className="end-turn" autoFocus onClick={() => setExiting(false)}>
            Stay
          </button>
        </div>
      )}
      {confirming && run && (
        <div className="result reward menu-dialog" role="dialog" aria-label="New expedition">
          <h2 className="panel-title">New expedition</h2>
          <p className="result-line">The saved run ends now as abandoned and banks only its share:</p>
          <Banking banked={runBanking(run.exp, 'abandoned', DEF, itemCount)} profile={undefined} />
          <div className="panel-buttons">
            <button className="end-turn" autoFocus onClick={() => setConfirming(false)}>
              Keep it
            </button>
            <button className="ghost" onClick={() => startNew(run)}>
              Abandon it
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

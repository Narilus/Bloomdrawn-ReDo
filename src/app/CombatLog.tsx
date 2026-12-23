import { useEffect, useMemo, useRef, useState } from 'react';
import { filterLog, LOG_FILTERS, type LogEntry, type LogFilter } from './combatLog.ts';

/**
 * The fight's log: a compact HUD toggle, collapsed by every fight, opening an overlay panel.
 * The panel is a labelled, non-modal dialog; it never traps focus or keys, and Escape closes
 * it only while it is open (so the hand keeps its own Escape while the log is shut).
 */
export function CombatLog({ entries }: { entries: readonly LogEntry[] }) {
  const [open, setOpen] = useState(false);
  const [filter, setFilter] = useState<LogFilter>('all');
  const panel = useRef<HTMLElement>(null);
  const scrolling = useRef<HTMLDivElement>(null);
  // Follow new lines unless the reader has scrolled up to read something older.
  const follow = useRef(true);
  const shown = useMemo(() => filterLog(entries, filter), [entries, filter]);

  // Opening takes focus to the panel itself (not a button), so the hand's number and Enter keys still reach it.
  useEffect(() => {
    if (open) panel.current?.focus({ preventScroll: true });
  }, [open]);

  // Opening or changing a filter starts at the newest line; while following, new commands keep it in view.
  useEffect(() => {
    if (!open) return;
    follow.current = true;
    const el = scrolling.current;
    if (el) el.scrollTop = el.scrollHeight;
  }, [open, filter]);

  useEffect(() => {
    if (!open || !follow.current) return;
    const el = scrolling.current;
    if (el) el.scrollTop = el.scrollHeight;
  }, [open, shown.length]);

  const onScroll = () => {
    const el = scrolling.current;
    if (el) follow.current = el.scrollHeight - el.scrollTop - el.clientHeight < 24;
  };

  // Escape belongs to the log only while it is open; with the log shut no listener is attached.
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== 'Escape') return;
      e.stopImmediatePropagation();
      setOpen(false);
    };
    window.addEventListener('keydown', onKey, { capture: true });
    return () => window.removeEventListener('keydown', onKey, { capture: true });
  }, [open]);

  return (
    <>
      <button
        type="button"
        className={`log-toggle plaque${open ? ' open' : ''}`}
        aria-label="Combat log"
        aria-expanded={open}
        aria-controls="combat-log-panel"
        onClick={() => setOpen((value) => !value)}
      >
        Log
        <span className="log-count" aria-hidden="true">
          {entries.length}
        </span>
      </button>
      {open && (
        <section id="combat-log-panel" className="combat-log plaque" role="dialog" aria-labelledby="combat-log-title" tabIndex={-1} ref={panel}>
          <header className="log-head">
            <h3 id="combat-log-title">Combat log</h3>
            <button type="button" className="log-close" aria-label="Close combat log" onClick={() => setOpen(false)}>
              Close
            </button>
          </header>
          <div className="log-filters" role="group" aria-label="Filter combat log">
            {LOG_FILTERS.map((option) => (
              <button
                key={option.id}
                type="button"
                className="filter-chip"
                aria-pressed={filter === option.id}
                onClick={() => setFilter(option.id)}
              >
                {option.label}
              </button>
            ))}
          </div>
          <div className="log-scroll" ref={scrolling} tabIndex={0} role="region" aria-label="Log entries" onScroll={onScroll}>
            {shown.length > 0 ? (
              <ol className="log-entries">
                {shown.map((entry) => (
                  <li key={entry.id} className={`log-entry log-${entry.category}${entry.quiet ? ' quiet' : ''}`}>
                    {entry.text}
                  </li>
                ))}
              </ol>
            ) : (
              <p className="log-empty">{entries.length === 0 ? 'No entries yet.' : 'No entries match this filter.'}</p>
            )}
          </div>
        </section>
      )}
    </>
  );
}

import { useEffect, useRef, useState } from 'react';
import { searchPlaces } from '../lib/api';
import type { Place } from '../lib/types';

interface Props {
  recents: Place[];
  onSelect: (place: Place) => void;
  onLocate: () => void;
  locating: boolean;
}

export default function SearchBar({ recents, onSelect, onLocate, locating }: Props) {
  const [query, setQuery] = useState('');
  const [results, setResults] = useState<Place[]>([]);
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(-1);
  const [searching, setSearching] = useState(false);
  const [failed, setFailed] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);
  const listId = 'city-results';

  const showRecents = open && query.trim().length < 2 && recents.length > 0;
  const items = showRecents ? recents : results;
  const showList = open && (items.length > 0 || (query.trim().length >= 2 && !searching));

  useEffect(() => {
    const q = query.trim();
    if (q.length < 2) { setResults([]); setSearching(false); return; }
    const controller = new AbortController();
    const timer = setTimeout(async () => {
      setSearching(true);
      setFailed(false);
      try {
        const places = await searchPlaces(q, controller.signal);
        setResults(places);
        setActive(places.length ? 0 : -1);
      } catch (err) {
        if ((err as Error).name !== 'AbortError') { setResults([]); setFailed(true); }
      } finally {
        if (!controller.signal.aborted) setSearching(false);
      }
    }, 280);
    return () => { clearTimeout(timer); controller.abort(); };
  }, [query]);

  const choose = (place: Place) => {
    setOpen(false);
    setQuery('');
    setResults([]);
    inputRef.current?.blur();
    onSelect(place);
  };

  const onKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
      e.preventDefault();
      if (!items.length) return;
      setOpen(true);
      setActive((a) => {
        const next = e.key === 'ArrowDown' ? a + 1 : a - 1;
        return (next + items.length) % items.length;
      });
    } else if (e.key === 'Enter') {
      if (open && active >= 0 && items[active]) { e.preventDefault(); choose(items[active]); }
    } else if (e.key === 'Escape') {
      setOpen(false);
    }
  };

  return (
    <div className="search-wrap">
      <div className="search-box glass">
        <svg className="search-icon" width="18" height="18" viewBox="0 0 24 24" aria-hidden="true">
          <circle cx="11" cy="11" r="7" fill="none" stroke="currentColor" strokeWidth="2" />
          <line x1="16.5" y1="16.5" x2="21" y2="21" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
        </svg>
        <input
          ref={inputRef}
          type="search"
          role="combobox"
          aria-expanded={showList}
          aria-controls={listId}
          aria-activedescendant={active >= 0 ? `${listId}-${active}` : undefined}
          aria-label="Search for a city"
          placeholder="Search city…"
          value={query}
          autoComplete="off"
          onChange={(e) => { setQuery(e.target.value); setOpen(true); }}
          onFocus={() => setOpen(true)}
          onBlur={() => setTimeout(() => setOpen(false), 150)}
          onKeyDown={onKeyDown}
        />
        {searching && <span className="spinner" aria-label="Searching" />}
        <button
          type="button"
          className="locate-btn"
          onClick={onLocate}
          disabled={locating}
          aria-label="Use my location"
          title="Use my location"
        >
          <svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true">
            <circle cx="12" cy="12" r="3.2" fill="currentColor" />
            <circle cx="12" cy="12" r="7.5" fill="none" stroke="currentColor" strokeWidth="2" />
            <path d="M12 1.5v4M12 18.5v4M1.5 12h4M18.5 12h4" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
          </svg>
        </button>
      </div>

      {showList && (
        <ul className="search-results glass" id={listId} role="listbox" aria-label={showRecents ? 'Recent searches' : 'City results'}>
          {showRecents && <li className="search-heading" aria-hidden="true">Recent</li>}
          {items.map((place, i) => (
            <li
              key={place.id}
              id={`${listId}-${i}`}
              role="option"
              aria-selected={i === active}
              className={i === active ? 'active' : undefined}
              onMouseDown={(e) => { e.preventDefault(); choose(place); }}
              onMouseEnter={() => setActive(i)}
            >
              <span className="place-name">{place.name}</span>
              <span className="place-meta">{[place.region, place.country].filter(Boolean).join(', ')}</span>
            </li>
          ))}
          {!items.length && (
            <li className="search-empty" role="option" aria-selected="false">
              {failed ? 'Search failed — check your connection.' : `No places found for “${query.trim()}”.`}
            </li>
          )}
        </ul>
      )}
    </div>
  );
}

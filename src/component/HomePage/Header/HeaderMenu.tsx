import { useEffect, useRef, useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { Calculator, ChevronRight, Headset, House, Menu, Moon, ReceiptText, Search, Sun, X } from 'lucide-react';
import { searchGames } from '../../catalog';
import s from './HeaderMenu.module.css';

export function Brand() {
  return (
    <Link to="/" className={s.brand} aria-label="DGS Store, beranda">
      <span className="dgs-emblem" aria-hidden="true" />
      <span>DGS <b>Store</b></span>
    </Link>
  );
}

const pages = [
  { to: '/', name: 'Beranda', icon: House },
  { to: '/games', name: 'Cek Transaksi', icon: ReceiptText },
  { to: '/about', name: 'Kalkulator', icon: Calculator },
];

type Props = { light: boolean; toggleTheme: () => void };

export default function HeaderMenu({ light, toggleTheme }: Props) {
  const navigate = useNavigate();
  const [open, setOpen] = useState<'menu' | 'search' | null>(null);
  const [query, setQuery] = useState('');
  const [active, setActive] = useState(-1);
  const header = useRef<HTMLElement>(null);
  const input = useRef<HTMLInputElement>(null);
  const menuToggle = useRef<HTMLButtonElement>(null);
  const searchToggle = useRef<HTMLButtonElement>(null);
  const games = searchGames(query);
  const results = games.slice(0, 5);
  const expanded = open === 'search';
  const menu = open === 'menu';

  useEffect(() => {
    const outside = (event: PointerEvent) => {
      if (!header.current?.contains(event.target as Node)) setOpen(null);
    };
    const shortcut = (event: KeyboardEvent) => {
      if (event.key !== '/' || event.metaKey || event.ctrlKey || event.altKey ||
          (event.target instanceof Element && event.target.closest('input, textarea, select, [contenteditable]'))) return;
      event.preventDefault();
      setOpen('search');
      requestAnimationFrame(() => input.current?.focus());
    };
    document.addEventListener('pointerdown', outside);
    document.addEventListener('keydown', shortcut);
    return () => {
      document.removeEventListener('pointerdown', outside);
      document.removeEventListener('keydown', shortcut);
    };
  }, []);

  const close = () => {
    setOpen(null);
    setActive(-1);
    setQuery('');
  };
  const showResults = () => {
    navigate('/?q=' + encodeURIComponent(query.trim()) + '#catalog');
    close();
    input.current?.blur();
  };

  return (
    <header ref={header} className={s.header}
      onBlur={event => {
        if (event.relatedTarget && !event.currentTarget.contains(event.relatedTarget)) setOpen(null);
      }}
      onClick={event => { if ((event.target as HTMLElement).closest('a')) close(); }}
      onKeyDown={event => {
        if (event.key === 'Escape') {
          if (menu) menuToggle.current?.focus();
          if (expanded) {
            input.current?.blur();
            searchToggle.current?.focus();
          }
          close();
        }
      }}>
      <div className={s.row}>
        <Brand />
        <nav id="menu" aria-label="Menu utama" className={s.links} data-open={menu}>
          {pages.map(({ to, name, icon: Icon }) => (
            <NavLink key={to} to={to} end><Icon size={18} />{name}</NavLink>
          ))}
          <Link className={s.mobile} to="/#bantuan"><Headset size={18} />Bantuan</Link>
        </nav>
        <div className={s.search} data-open={expanded}
          onBlur={event => {
            if (event.relatedTarget && !event.currentTarget.contains(event.relatedTarget)) {
              setOpen(current => current === 'search' ? null : current);
            }
          }}>
          <form role="search" onSubmit={event => {
            event.preventDefault();
            const game = results[active] ?? (games.length === 1 ? games[0] : undefined);
            if (!game) return showResults();
            navigate('/game-detail/' + game.id);
            input.current?.blur();
            close();
          }}>
            <Search size={19} />
            <input ref={input} type="text" role="combobox" placeholder="Cari game..." aria-label="Cari game"
              aria-expanded={expanded} aria-controls="game-results" aria-autocomplete="list"
              aria-activedescendant={expanded && active >= 0 ? 'result-' + active : undefined}
              autoComplete="off" value={query} onFocus={() => setOpen('search')}
              onClick={() => setOpen('search')}
              onChange={event => { setQuery(event.target.value); setActive(-1); setOpen('search'); }}
              onKeyDown={event => {
                if (results.length && ['ArrowDown', 'ArrowUp'].includes(event.key)) {
                  event.preventDefault();
                  const next = event.key === 'ArrowDown' ? active + 1 : active < 1 ? results.length - 1 : active - 1;
                  setActive(next % results.length);
                  setOpen('search');
                }
              }} />
            {expanded
              ? <button type="button" aria-label="Tutup pencarian" onClick={close}><X size={18} /></button>
              : <kbd>/</kbd>}
          </form>
          {expanded && (
            <div className={s.suggestions}>
              <p role="status">{!games.length ? 'Game tidak ditemukan. Coba nama lain.' :
                query.trim() ? games.length + ' game ditemukan' : 'Rekomendasi game'}</p>
              <div role="listbox" id="game-results" aria-label="Hasil pencarian">
                {results.map((game, i) => (
                  <Link key={game.id} role="option" aria-selected={active === i} id={'result-' + i}
                    to={'/game-detail/' + game.id}>
                    <img src={game.imgSrc} alt="" />{game.name}<ChevronRight size={16} />
                  </Link>
                ))}
              </div>
              {games.length > results.length && <button type="button" onClick={showResults}>Lihat semua hasil</button>}
            </div>
          )}
        </div>
        <button ref={searchToggle} type="button" className={s.mobile} aria-label="Buka pencarian"
          aria-expanded={expanded} onClick={() => {
            setOpen(expanded ? null : 'search');
            if (!expanded) requestAnimationFrame(() => input.current?.focus());
          }}><Search size={21} /></button>
        <button type="button" className={s.theme} onClick={toggleTheme}
          aria-label={light ? 'Gunakan tema gelap' : 'Gunakan tema terang'}>
          {light ? <Moon size={21} /> : <Sun size={21} />}
        </button>
        <Link to="/#bantuan" className={s.help}><Headset size={18} strokeWidth={2.3} /> Bantuan</Link>
        <button ref={menuToggle} type="button" className={s.mobile} aria-controls="menu" aria-expanded={menu}
          aria-label={menu ? 'Tutup menu' : 'Buka menu'} onClick={() => setOpen(menu ? null : 'menu')}>
          {menu ? <X size={23} /> : <Menu size={23} />}
        </button>
      </div>
    </header>
  );
}

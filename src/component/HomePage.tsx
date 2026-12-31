import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useLocalStorage } from 'usehooks-ts';
import {
  ArrowRight, ArrowUpDown, ChevronDown, CircleHelp, Gamepad2, Heart, LayoutGrid,
  SearchX, Ticket, X,
} from 'lucide-react';
import { gameData } from './data';
import { searchGames, type Game } from './catalog';
import GameBanner from './GameBanner';
import GameCard from './GamePopular';
import { voucherCategories } from './HomePage/vouchers';
import s from './HomePage.module.scss';

const popular = [2, 3, 4, 15, 1, 13].map(id => gameData.find(game => game.id === id)!);
const genres: Record<string, number[]> = {
  MOBA: [2, 7, 9, 13, 39],
  'Battle Royale': [3, 4, 10, 11, 21, 33],
  RPG: [6, 14, 15, 17, 18, 19, 20, 34, 41, 42, 43, 46, 47, 48, 51, 54],
  FPS: [1, 10, 11, 16, 52],
  Strategi: [8, 23, 24, 27, 28, 35, 36, 40, 44, 45, 50, 55],
  Olahraga: [12, 30, 53],
};
const questions = [
  ['Bagaimana cara top up?', 'Pilih game, isi ID akun dan server, lalu pilih nominal serta metode pembayaran. Periksa ID dan total biaya di ringkasan pesanan.'],
  ['Di mana saya bisa melihat ID akun?', 'Buka profil di dalam game. Pada Mobile Legends, User ID tercantum di bawah nama pemain dan Zone ID ada di dalam tanda kurung.'],
  ['Apa saja pilihan pembayarannya?', 'Kamu bisa menghitung biaya dengan QRIS, dompet digital, virtual account, Alfamart, atau Indomaret.'],
  ['Bagaimana cara mengecek pesanan?', 'Buka Cek Transaksi dan masukkan nomor pesanan. Untuk mencoba fitur ini, gunakan nomor contoh yang tersedia di halaman tersebut.'],
];

function PopularIcon() {
  return (
    <svg width="27" height="30" viewBox="0 0 28 32" aria-hidden="true">
      <defs><linearGradient id="flame" x1="0" y1="0" x2="0" y2="1">
        <stop stopColor="#ffb221"/><stop offset="1" stopColor="#ff4436"/>
      </linearGradient></defs>
      <path fill="url(#flame)" d="M12 1c6 3 10 9 9 14 2-1 3-4 3-5 8 13-1 21-10 21C2 31-3 20 5 10c0 3 1 5 3 6 0-7 6-8 4-15Z" />
      <path fill="#ffda5a" d="M15 15c1 6 6 7 4 12-2 6-12 4-11-2 0-2 1-4 3-6 0 2 0 3 1 4 0-4 3-5 3-8Z" />
    </svg>
  );
}

function Vouchers() {
  const [category, setCategory] = useState(voucherCategories[0]);
  return (
    <section className={s.section} id="voucher">
      <div className={s.heading}>
        <h2><Ticket /> Produk Digital</h2><span className={s.soon}>Segera hadir</span>
      </div>
      <div className={s.filters}>
        {voucherCategories.map(group => (
          <button type="button" key={group.id} aria-pressed={category === group}
            onClick={() => setCategory(group)}>{group.label}</button>
        ))}
      </div>
      <div className={s.vouchers}>
        {category.items.map(item => <div key={item.id}>{item.title}<span>{item.price}</span></div>)}
      </div>
    </section>
  );
}

function Catalog({ query, favorites, card }: {
  query: string;
  favorites: number[];
  card: (game: Game) => React.ReactNode;
}) {
  const navigate = useNavigate();
  const { search, hash, state } = useLocation();
  // Keep this list's filters and visible items on its browser history entry.
  const { genre, sort, limit }: { genre: string; sort: string; limit: number } =
    state?.catalog ?? { genre: 'Semua', sort: 'Rekomendasi', limit: 12 };
  const update = (changes: { genre?: string; sort?: string; limit?: number }) => {
    navigate({ search, hash }, {
      replace: true, preventScrollReset: true, state: { catalog: { genre, sort, limit, ...changes } },
    });
  };
  const results = searchGames(query).filter(game => {
    if (genre === 'Favorit') return favorites.includes(game.id);
    return genre === 'Semua' || genres[genre].includes(game.id);
  });
  if (sort !== 'Rekomendasi') {
    results.sort((a, b) => a.name.localeCompare(b.name, 'id') * (sort === 'A–Z' ? 1 : -1));
  } else if (!query && genre === 'Semua') {
    // Give other games space directly below the featured row.
    results.sort((a, b) => Number(popular.includes(a)) - Number(popular.includes(b)));
  }

  return (
    <section className={s.section} id="catalog">
      <div className={s.heading}>
        <h2><Gamepad2 size={29} />{query ? 'Hasil Pencarian' : 'Semua Game'}</h2>
        <label className={s.order}>
          <ArrowUpDown size={16} />
          <select value={sort} aria-label="Urutkan game" onChange={e => update({ sort: e.target.value })}>
            <option>Rekomendasi</option><option>A–Z</option><option>Z–A</option>
          </select>
          <ChevronDown size={15} />
        </label>
      </div>
      {query && <Link to="/#catalog" className={s.query}>“{query}” <X size={16} aria-label="Hapus pencarian" /></Link>}
      <div className={s.filters} role="group" aria-label="Filter game">
        {['Semua', 'Favorit', ...Object.keys(genres)].map(label => (
          <button type="button" key={label} aria-pressed={genre === label}
            onClick={() => update({ genre: label, limit: 12 })}>
            {label === 'Semua' && <LayoutGrid size={16} />}
            {label === 'Favorit' && <Heart size={16} />}
            {label}{label === 'Favorit' && !!favorites.length && ' (' + favorites.length + ')'}
          </button>
        ))}
      </div>
      {results.length ? (
        <>
          <div className={s.grid}>{results.slice(0, limit).map(game => card(game))}</div>
          {limit < results.length && (
            <button type="button" className={s.more} onClick={() => update({ limit: limit + 12 })}>
              Lihat lebih banyak <ChevronDown size={17} />
            </button>
          )}
        </>
      ) : (
        <div className={s.empty} role="status">
          <SearchX size={32} />
          <p>{genre === 'Favorit' && !favorites.length
            ? 'Ketuk ikon hati pada game untuk menyimpannya di sini.'
            : 'Game tidak ditemukan. Coba kata kunci atau kategori lain.'}</p>
          <Link to="/#catalog">Tampilkan semua game</Link>
        </div>
      )}
    </section>
  );
}

export default function HomePage() {
  const { search } = useLocation();
  const query = new URLSearchParams(search).get('q')?.trim() ?? '';
  const [favorites, setFavorites] = useLocalStorage<number[]>('dgs-favorites', []);
  const card = (game: Game, featured = false) => (
    <GameCard key={game.id} game={game} featured={featured} favorite={favorites.includes(game.id)}
      toggle={() => setFavorites(ids => ids.includes(game.id)
        ? ids.filter(id => id !== game.id) : [...ids, game.id])} />
  );

  return (
    <>
      {!query && (
        <>
          <GameBanner />
          <section className={s.section}>
            <div className={s.heading}>
              <h2><PopularIcon /> Game Populer</h2>
              <Link to="/#catalog">Lihat semua <ArrowRight size={17} /></Link>
            </div>
            <div className={s.grid}>{popular.map(game => card(game, true))}</div>
          </section>
        </>
      )}
      <Catalog favorites={favorites} query={query} card={card} />
      {!query && <Vouchers />}
      <section className={s.section} id="bantuan">
        <div className={s.heading}><h2><CircleHelp /> Pusat Bantuan</h2></div>
        <div className={s.faq}>
          {questions.map(([title, answer]) => (
            <details key={title}>
              <summary>{title}<ChevronDown size={18} /></summary>
              <p>{answer}</p>
            </details>
          ))}
        </div>
      </section>
    </>
  );
}

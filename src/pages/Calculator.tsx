import { useState } from 'react';
import { Calculator as CalculatorIcon, ChevronRight, Search } from 'lucide-react';
import { searchGames, type Game } from '../component/catalog';
import TopUpForm from '../component/TopUpForm';
import s from './Calculator.module.scss';

export default function Calculator() {
  const [query, setQuery] = useState('');
  const [game, setGame] = useState<Game | null>(null);
  const matches = searchGames(query);
  return (
    <div className={s.wrapper}>
      <h1><CalculatorIcon size={28} /> Kalkulator Top Up</h1>
      <p>Hitung total harga termasuk biaya layanan dan pembayaran.</p>
      {game ? (
        <TopUpForm game={game} onChangeGame={() => { setQuery(''); setGame(null); }} />
      ) : (
        <section>
          <h2>Pilih game</h2>
          <label className={s.search}>
            <Search size={19} />
            <input type="search" aria-label="Cari game di kalkulator" placeholder="Cari game atau penerbit"
              value={query} onChange={event => setQuery(event.target.value)} />
          </label>
          <div className={s.games}>
            {matches.map(item => (
              <button key={item.id} type="button" onClick={() => {
                setGame(item);
                window.scrollTo({ top: 0, behavior: 'instant' });
              }}>
                <img src={item.imgSrc} loading="lazy" alt="" />
                <span>{item.name}<small>{item.publisher}</small></span>
                <ChevronRight size={17} />
              </button>
            ))}
          </div>
          {!matches.length && <p role="status">Game tidak ditemukan. Coba nama lain.</p>}
        </section>
      )}
    </div>
  );
}

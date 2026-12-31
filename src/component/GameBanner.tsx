import { useState, useRef } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, ChevronLeft, ChevronRight, Zap } from 'lucide-react';
import mobileLegends from '../assets/img/ml-feature.webp';
import genshin from '../assets/img/genshin-feature.webp';
import freeFire from '../assets/img/ff-feature.webp';
import pubg from '../assets/img/pubgm-feature.webp';
import { currency } from './catalog';
import { gameData } from './data';
import s from './GameBanner.module.scss';

const slides = [
  { id: 2, image: mobileLegends, unit: 'Diamond' },
  { id: 3, image: freeFire, unit: 'Diamond' },
  { id: 15, image: genshin, unit: 'Genesis Crystal' },
  { id: 4, image: pubg, unit: 'UC' },
].map(slide => ({ ...slide, game: gameData.find(game => game.id === slide.id)! }));

export default function GameBanner() {
  const [index, setIndex] = useState(0);
  const start = useRef<number | null>(null);
  const { image, unit, game } = slides[index];
  const from = Math.min(...game.nominalOptions.map(item => item.price));
  const move = (direction: number) => setIndex(i => (i + direction + slides.length) % slides.length);

  return (
    <section className={s.hero} aria-label="Pilihan DGS Store" aria-roledescription="karusel"
      onTouchStart={e => { start.current = e.touches[0].clientX; }}
      onTouchEnd={e => {
        if (start.current === null) return;
        const distance = e.changedTouches[0].clientX - start.current;
        if (Math.abs(distance) > 50) move(distance < 0 ? 1 : -1);
        start.current = null;
      }}>
      <img src={image} alt="" key={game.id} />
      <div className={s.content} aria-live="polite" aria-atomic="true">
        <span className={s.label}><Zap size={14} fill="currentColor" /> Pilihan DGS Store</span>
        <h1 className={unit.length > 10 ? s.long : undefined}>Top Up {unit}<span>{game.name}</span></h1>
        <p>Mulai dari <strong>{currency(from)}</strong></p>
        <Link className={s.cta} to={'/game-detail/' + game.id}>
          Top Up Sekarang <ArrowRight size={19} strokeWidth={2.5} />
        </Link>
      </div>
      <div className={s.dots}>
        {slides.map(({ game }, i) => (
          <button key={game.id} type="button" aria-label={'Tampilkan ' + game.name}
            aria-current={i === index} onClick={() => setIndex(i)} />
        ))}
      </div>
      <div className={s.arrows}>
        <button type="button" aria-label="Banner sebelumnya" onClick={() => move(-1)}><ChevronLeft size={20} /></button>
        <button type="button" aria-label="Banner berikutnya" onClick={() => move(1)}><ChevronRight size={20} /></button>
      </div>
    </section>
  );
}

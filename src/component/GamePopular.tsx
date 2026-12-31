import { Heart } from 'lucide-react';
import { Link } from 'react-router-dom';
import type { Game } from './catalog';
import s from './GamePopular.module.scss';

interface Props {
  game: Game;
  favorite: boolean;
  toggle: () => void;
  featured?: boolean;
}

export default function GameCard({ game, favorite, toggle, featured }: Props) {
  const { id, name, imgSrc, publisher } = game;
  return (
    <article className={featured ? s.featured : s.tile}>
      <Link to={'/game-detail/' + id} aria-label={'Top up ' + name}>
        <img src={imgSrc} alt="" loading={featured ? 'eager' : 'lazy'} />
        <div className={s.details}>
          <h3>{name}</h3>
          <p>{publisher}</p>
        </div>
      </Link>
      <button type="button" aria-pressed={favorite} onClick={toggle} aria-label={'Favorit ' + name}
        title={favorite ? 'Hapus dari favorit' : 'Tambah ke favorit'}>
        <Heart size={17} fill={favorite ? 'currentColor' : 'none'} strokeWidth={2.2} />
      </button>
    </article>
  );
}

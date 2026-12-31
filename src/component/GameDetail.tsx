import { Link, useParams } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import { gameData } from './data';
import TopUpForm from './TopUpForm';
import s from './GameDetail.module.scss';

export default function GameDetail() {
  const { id } = useParams();
  const game = gameData.find(item => String(item.id) === id);

  return (
    <div className={s.page}>
      <Link to="/#catalog" className={s.back}><ArrowLeft size={17} /> Semua game</Link>
      {game ? <TopUpForm key={game.id} game={game} /> : <h1>Game tidak ditemukan</h1>}
    </div>
  );
}

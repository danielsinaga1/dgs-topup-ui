import { Link } from 'react-router-dom';
import { Brand } from '../Header/HeaderMenu';
import s from './Footer.module.css';

export default function Footer() {
  return (
    <footer className={s.footer}>
      <div className={s.row}>
        <Brand />
        <nav aria-label="Tautan toko">
          <Link to="/#catalog">Semua Game</Link>
          <Link to="/games">Cek Transaksi</Link>
          <Link to="/about">Kalkulator</Link>
          <Link to="/#bantuan">Bantuan</Link>
          <Link to="/login">Masuk Admin</Link>
        </nav>
        <small>© {new Date().getFullYear()} DGS Store</small>
      </div>
    </footer>
  );
}

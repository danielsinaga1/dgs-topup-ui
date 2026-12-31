import { ArrowLeft, SearchX } from 'lucide-react';
import { Link } from 'react-router-dom';
import s from './NotFound.module.scss';

export default function NotFound() {
  return (
    <div className={s.page}>
      <SearchX size={40} />
      <h1>Halaman tidak ditemukan</h1>
      <p>Alamatnya salah atau halaman ini sudah dipindahkan.</p>
      <Link to="/"><ArrowLeft size={18} /> Kembali ke beranda</Link>
    </div>
  );
}

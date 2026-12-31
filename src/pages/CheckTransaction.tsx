import { useState } from 'react';
import { Link } from 'react-router-dom';
import { CircleCheck, CircleX, Clock, Loader, ReceiptText, Search } from 'lucide-react';
import { currency } from '../component/catalog';
import { gameData } from '../component/data';
import s from './CheckTransaction.module.scss';

type TxStatus = 'success' | 'pending' | 'processing' | 'failed';

interface Transaction {
  orderId: string;
  game: string;
  userId: string;
  nominal: string;
  amount: number;
  fee: number;
  total: number;
  paymentMethod: string;
  status: TxStatus;
  createdAt: string;
  updatedAt: string;
}

// Mock transaction database
const mockTransactions: Record<string, Transaction> = {
  'DGS-20240501-001': {
    orderId: 'DGS-20240501-001',
    game: 'Mobile Legends',
    userId: '123456789',
    nominal: '86 Diamonds',
    amount: 20000,
    fee: 1000,
    total: 21000,
    paymentMethod: 'GoPay',
    status: 'success',
    createdAt: '2024-05-01 14:30:00',
    updatedAt: '2024-05-01 14:30:45',
  },
  'DGS-20240502-002': {
    orderId: 'DGS-20240502-002',
    game: 'Free Fire',
    userId: '987654321',
    nominal: '172 Diamonds',
    amount: 40000,
    fee: 2000,
    total: 42000,
    paymentMethod: 'OVO',
    status: 'pending',
    createdAt: '2024-05-02 09:15:00',
    updatedAt: '2024-05-02 09:15:00',
  },
  'DGS-20240503-003': {
    orderId: 'DGS-20240503-003',
    game: 'PUBG Mobile',
    userId: '456789123',
    nominal: '257 UC',
    amount: 60000,
    fee: 3000,
    total: 63000,
    paymentMethod: 'BCA Virtual Account',
    status: 'processing',
    createdAt: '2024-05-03 16:45:00',
    updatedAt: '2024-05-03 16:47:20',
  },
  'DGS-20240504-004': {
    orderId: 'DGS-20240504-004',
    game: 'Valorant',
    userId: '741852963',
    nominal: '86 Valorant Points',
    amount: 20000,
    fee: 1000,
    total: 21000,
    paymentMethod: 'DANA',
    status: 'failed',
    createdAt: '2024-05-04 11:20:00',
    updatedAt: '2024-05-04 11:21:30',
  },
};

const statuses = {
  success: { title: 'Berhasil', icon: CircleCheck, progress: 4 },
  pending: { title: 'Menunggu pembayaran', icon: Clock, progress: 1 },
  processing: { title: 'Diproses', icon: Loader, progress: 2 },
  failed: { title: 'Gagal', icon: CircleX, progress: 1 },
};
const steps = ['Pesanan dibuat', 'Pembayaran diterima', 'Diproses', 'Item terkirim'];

function Result({ order }: { order: Transaction }) {
  const { title, icon: Icon, progress } = statuses[order.status];
  const game = gameData.find(game => game.name === order.game);
  const rows = [
    ['Nomor pesanan', order.orderId], ['Game', order.game], ['User ID', order.userId],
    ['Nominal', order.nominal], ['Pembayaran', order.paymentMethod],
    ['Dibuat', order.createdAt], ['Diperbarui', order.updatedAt],
    ['Harga item', currency(order.amount)], ['Biaya layanan', currency(order.fee)],
    ['Total', currency(order.total)],
  ];
  return (
    <section className={s.result} data-status={order.status}>
      <h2><Icon size={22} />{title}</h2>
      {order.status !== 'failed' && (
        <ol>
          {steps.map((step, i) => <li key={step} data-done={i < progress}>{step}</li>)}
        </ol>
      )}
      <dl>{rows.map(([label, value]) => <div key={label}><dt>{label}</dt><dd>{value}</dd></div>)}</dl>
      {order.status === 'failed' && game && <Link to={'/game-detail/' + game.id}>Top up ulang</Link>}
    </section>
  );
}

export default function CheckTransaction() {
  const [id, setId] = useState('');
  const [searched, setSearched] = useState('');
  const order = mockTransactions[searched];

  return (
    <div className={s.page}>
      <ReceiptText size={40} />
      <h1>Cek Status Transaksi</h1>
      <p>Masukkan nomor pesanan untuk melihat rincian top up.</p>
      <div className={s.panel}>
        <form onSubmit={event => {
          event.preventDefault();
          setSearched(id.trim().toUpperCase().replace(/^MGS-/, 'DGS-'));
        }}>
          <label htmlFor="order-id">Nomor pesanan</label>
          <input id="order-id" value={id} required placeholder="DGS-20240501-001" type="search"
            onChange={event => { setId(event.target.value); setSearched(''); }} />
          <button type="submit" disabled={!id.trim()}><Search size={17} /> Cek Transaksi</button>
        </form>
        <p>Mode simulasi. Coba nomor contoh{' '}
          <button type="button" onClick={() => { setId('DGS-20240501-001'); setSearched('DGS-20240501-001'); }}>
            DGS-20240501-001
          </button>
        </p>
        <div aria-live="polite">
          {searched && (order ? <Result order={order} /> :
            <p className={s.error}>Pesanan tidak ditemukan. Periksa nomor pesanan atau gunakan nomor contoh.</p>)}
        </div>
        {searched && <button type="button" className={s.reset} onClick={() => {
          setId('');
          setSearched('');
          document.getElementById('order-id')?.focus();
        }}>Cek transaksi lain</button>}
      </div>
      <Link to="/#bantuan">Butuh bantuan?</Link>
    </div>
  );
}

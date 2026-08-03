import React, { useState, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { Icon } from '@iconify/react';
import { motion, AnimatePresence } from 'framer-motion';
import HeaderMenu from '../component/HomePage/Header/HeaderMenu';
import Footer from '../component/HomePage/Footer/Footer';
import classes from './CheckTransaction.module.scss';

const formatCurrency = (() => {
  const formatter = new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  });
  return (amount: number) => formatter.format(amount);
})();

type TxStatus = 'success' | 'pending' | 'processing' | 'failed';

interface Transaction {
  orderId: string;
  game: string;
  gameImg?: string;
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
  'MGS-20240501-001': {
    orderId: 'MGS-20240501-001',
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
  'MGS-20240502-002': {
    orderId: 'MGS-20240502-002',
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
  'MGS-20240503-003': {
    orderId: 'MGS-20240503-003',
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
  'MGS-20240504-004': {
    orderId: 'MGS-20240504-004',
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

const statusConfig: Record<TxStatus, { label: string; icon: string; color: string }> = {
  success: { label: 'Berhasil', icon: 'ph:check-circle-fill', color: 'success' },
  pending: { label: 'Menunggu Pembayaran', icon: 'ph:clock-fill', color: 'pending' },
  processing: { label: 'Diproses', icon: 'ph:spinner-gap-bold', color: 'processing' },
  failed: { label: 'Gagal', icon: 'ph:x-circle-fill', color: 'failed' },
};

const timelineSteps = [
  { key: 'created', label: 'Pesanan Dibuat', icon: 'ph:receipt-bold' },
  { key: 'payment', label: 'Pembayaran Diterima', icon: 'ph:credit-card-bold' },
  { key: 'processing', label: 'Sedang Diproses', icon: 'ph:gear-six-bold' },
  { key: 'delivered', label: 'Item Terkirim', icon: 'ph:game-controller-bold' },
];

const getTimelineProgress = (status: TxStatus): number => {
  const map: Record<TxStatus, number> = {
    pending: 1,
    processing: 2,
    success: 4,
    failed: 1,
  };
  return map[status];
};

const CheckTransaction: React.FC = () => {
  const [orderId, setOrderId] = useState('');
  const [transaction, setTransaction] = useState<Transaction | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [notFound, setNotFound] = useState(false);
  const [hasSearched, setHasSearched] = useState(false);

  const handleSearch = useCallback(async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = orderId.trim();
    if (!trimmed) return;

    setIsLoading(true);
    setNotFound(false);
    setTransaction(null);

    // Simulate API call
    await new Promise((r) => setTimeout(r, 800));

    const found = mockTransactions[trimmed.toUpperCase()];
    if (found) {
      setTransaction(found);
    } else {
      setNotFound(true);
    }
    setHasSearched(true);
    setIsLoading(false);
  }, [orderId]);

  const handleReset = useCallback(() => {
    setOrderId('');
    setTransaction(null);
    setNotFound(false);
    setHasSearched(false);
  }, []);

  return (
    <>
      <HeaderMenu />
      <div className={classes.wrapper}>
        {/* Hero */}
        <div className={classes.hero}>
          <div className={classes.hero_icon_wrap}>
            <Icon icon="ph:receipt-x-bold" width="36" height="36" />
          </div>
          <h1 className={classes.hero_title}>Cek Status Transaksi</h1>
          <p className={classes.hero_subtitle}>
            Masukkan nomor pesanan untuk melihat status transaksi top up Anda secara real-time.
          </p>
        </div>

        {/* Search Card */}
        <div className={classes.search_card}>
          <form onSubmit={handleSearch} className={classes.search_form}>
            <div className={classes.input_wrap}>
              <Icon icon="ph:magnifying-glass-bold" className={classes.input_icon} width="20" height="20" />
              <input
                type="text"
                value={orderId}
                onChange={(e) => setOrderId(e.target.value)}
                placeholder="Masukkan nomor pesanan (contoh: MGS-20240501-001)"
                className={classes.search_input}
                disabled={isLoading}
                autoFocus
              />
              {orderId && (
                <button type="button" className={classes.clear_btn} onClick={handleReset} aria-label="Clear">
                  <Icon icon="ph:x-bold" width="16" height="16" />
                </button>
              )}
            </div>
            <button type="submit" className={classes.search_btn} disabled={isLoading || !orderId.trim()}>
              {isLoading ? (
                <Icon icon="ph:spinner-gap-bold" className={classes.spin} width="20" height="20" />
              ) : (
                <Icon icon="ph:magnifying-glass-bold" width="20" height="20" />
              )}
              {isLoading ? 'Mencari...' : 'Cek Transaksi'}
            </button>
          </form>

          <p className={classes.hint_text}>
            <Icon icon="ph:info-bold" width="14" height="14" />
            Coba contoh: <button type="button" className={classes.hint_btn} onClick={() => setOrderId('MGS-20240501-001')}>MGS-20240501-001</button>
          </p>
        </div>

        {/* Results */}
        <AnimatePresence mode="wait">
          {isLoading && (
            <motion.div
              key="loading"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className={classes.loading_state}
            >
              <Icon icon="ph:spinner-gap-bold" className={classes.spin} width="40" height="40" />
              <p>Mencari transaksi...</p>
            </motion.div>
          )}

          {!isLoading && notFound && (
            <motion.div
              key="not-found"
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              className={classes.not_found_card}
            >
              <Icon icon="ph:warning-circle-bold" width="48" height="48" />
              <h3>Transaksi Tidak Ditemukan</h3>
              <p>
                Nomor pesanan <strong>{orderId}</strong> tidak ditemukan dalam sistem kami.
                Pastikan nomor pesanan yang Anda masukkan sudah benar.
              </p>
              <div className={classes.not_found_actions}>
                <button type="button" className={classes.retry_btn} onClick={handleReset}>
                  <Icon icon="ph:arrow-counter-clockwise-bold" width="16" height="16" />
                  Coba Lagi
                </button>
                <a href="https://wa.me/" target="_blank" rel="noopener noreferrer" className={classes.support_btn}>
                  <Icon icon="ph:headset-bold" width="16" height="16" />
                  Hubungi Support
                </a>
              </div>
            </motion.div>
          )}

          {!isLoading && transaction && (
            <motion.div
              key="result"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.35 }}
            >
              {/* Status Banner */}
              <div className={`${classes.status_banner} ${classes[`status_${transaction.status}`]}`}>
                <div className={classes.status_banner_icon}>
                  <Icon
                    icon={statusConfig[transaction.status].icon}
                    width="32"
                    height="32"
                    className={transaction.status === 'processing' ? classes.spin : ''}
                  />
                </div>
                <div className={classes.status_banner_text}>
                  <span className={classes.status_label}>{statusConfig[transaction.status].label}</span>
                  <span className={classes.status_order_id}>#{transaction.orderId}</span>
                </div>
                <div className={`${classes.status_badge} ${classes[`badge_${transaction.status}`]}`}>
                  {statusConfig[transaction.status].label}
                </div>
              </div>

              {/* Timeline */}
              {transaction.status !== 'failed' && (
                <div className={classes.timeline_card}>
                  <h3 className={classes.section_label}>
                    <Icon icon="ph:path-bold" width="16" height="16" />
                    Progress Transaksi
                  </h3>
                  <div className={classes.timeline}>
                    {timelineSteps.map((step, i) => {
                      const progress = getTimelineProgress(transaction.status);
                      const isDone = i < progress;
                      const isActive = i === progress - 1;
                      return (
                        <div
                          key={step.key}
                          className={`${classes.timeline_step} ${isDone ? classes.done : ''} ${isActive ? classes.active : ''}`}
                        >
                          <div className={classes.timeline_dot}>
                            {isDone && !isActive && <Icon icon="ph:check-bold" width="14" height="14" />}
                            {isActive && transaction.status === 'processing' && (
                              <Icon icon="ph:spinner-gap-bold" className={classes.spin} width="14" height="14" />
                            )}
                            {isActive && transaction.status !== 'processing' && (
                              <Icon icon={step.icon} width="14" height="14" />
                            )}
                            {!isDone && <Icon icon={step.icon} width="12" height="12" />}
                          </div>
                          {i < timelineSteps.length - 1 && (
                            <div className={`${classes.timeline_line} ${isDone && i < progress - 1 ? classes.done : ''}`} />
                          )}
                          <span className={classes.timeline_label}>{step.label}</span>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* Detail Grid */}
              <div className={classes.detail_grid}>
                {/* Order Info */}
                <div className={classes.detail_card}>
                  <h3 className={classes.section_label}>
                    <Icon icon="ph:receipt-bold" width="16" height="16" />
                    Detail Pesanan
                  </h3>
                  <div className={classes.detail_rows}>
                    <div className={classes.detail_row}>
                      <span className={classes.detail_key}>Nomor Pesanan</span>
                      <span className={classes.detail_val}>{transaction.orderId}</span>
                    </div>
                    <div className={classes.detail_row}>
                      <span className={classes.detail_key}>Game</span>
                      <span className={classes.detail_val}>{transaction.game}</span>
                    </div>
                    <div className={classes.detail_row}>
                      <span className={classes.detail_key}>User ID</span>
                      <span className={classes.detail_val}>{transaction.userId}</span>
                    </div>
                    <div className={classes.detail_row}>
                      <span className={classes.detail_key}>Item</span>
                      <span className={classes.detail_val}>{transaction.nominal}</span>
                    </div>
                    <div className={classes.detail_row}>
                      <span className={classes.detail_key}>Metode Bayar</span>
                      <span className={classes.detail_val}>{transaction.paymentMethod}</span>
                    </div>
                  </div>
                </div>

                {/* Payment Info */}
                <div className={classes.detail_card}>
                  <h3 className={classes.section_label}>
                    <Icon icon="ph:money-bold" width="16" height="16" />
                    Rincian Pembayaran
                  </h3>
                  <div className={classes.detail_rows}>
                    <div className={classes.detail_row}>
                      <span className={classes.detail_key}>Harga Item</span>
                      <span className={classes.detail_val}>{formatCurrency(transaction.amount)}</span>
                    </div>
                    <div className={classes.detail_row}>
                      <span className={classes.detail_key}>Biaya Layanan</span>
                      <span className={classes.detail_val}>{formatCurrency(transaction.fee)}</span>
                    </div>
                    <div className={`${classes.detail_row} ${classes.total_row}`}>
                      <span className={classes.detail_key}>Total Bayar</span>
                      <span className={`${classes.detail_val} ${classes.total_val}`}>{formatCurrency(transaction.total)}</span>
                    </div>
                  </div>

                  <div className={classes.timestamp_rows}>
                    <div className={classes.detail_row}>
                      <span className={classes.detail_key}>
                        <Icon icon="ph:calendar-blank-bold" width="12" height="12" />
                        Dibuat
                      </span>
                      <span className={classes.detail_val_muted}>{transaction.createdAt}</span>
                    </div>
                    <div className={classes.detail_row}>
                      <span className={classes.detail_key}>
                        <Icon icon="ph:clock-bold" width="12" height="12" />
                        Diperbarui
                      </span>
                      <span className={classes.detail_val_muted}>{transaction.updatedAt}</span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Actions */}
              <div className={classes.result_actions}>
                <button type="button" className={classes.secondary_btn} onClick={handleReset}>
                  <Icon icon="ph:arrow-counter-clockwise-bold" width="16" height="16" />
                  Cek Transaksi Lain
                </button>
                {transaction.status === 'failed' && (
                  <Link to="/" className={classes.primary_btn}>
                    <Icon icon="ph:game-controller-bold" width="16" height="16" />
                    Top Up Ulang
                  </Link>
                )}
                {transaction.status === 'pending' && (
                  <button type="button" className={classes.primary_btn}>
                    <Icon icon="ph:credit-card-bold" width="16" height="16" />
                    Lanjutkan Pembayaran
                  </button>
                )}
              </div>
            </motion.div>
          )}

          {!isLoading && !hasSearched && (
            <motion.div
              key="empty"
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              className={classes.empty_state}
            >
              <div className={classes.empty_tips}>
                <div className={classes.tip_item}>
                  <div className={classes.tip_icon}>
                    <Icon icon="ph:receipt-bold" width="22" height="22" />
                  </div>
                  <div>
                    <strong>Nomor Pesanan</strong>
                    <p>Temukan di email konfirmasi atau riwayat transaksi Anda.</p>
                  </div>
                </div>
                <div className={classes.tip_item}>
                  <div className={classes.tip_icon}>
                    <Icon icon="ph:clock-countdown-bold" width="22" height="22" />
                  </div>
                  <div>
                    <strong>Waktu Proses</strong>
                    <p>Transaksi biasanya selesai dalam 1–5 menit setelah pembayaran.</p>
                  </div>
                </div>
                <div className={classes.tip_item}>
                  <div className={classes.tip_icon}>
                    <Icon icon="ph:headset-bold" width="22" height="22" />
                  </div>
                  <div>
                    <strong>Butuh Bantuan?</strong>
                    <p>Tim support kami siap 24/7 membantu Anda.</p>
                  </div>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
      <Footer />
    </>
  );
};

export default CheckTransaction;

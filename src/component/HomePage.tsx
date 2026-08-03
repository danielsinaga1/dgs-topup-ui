import { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Carousel } from 'react-bootstrap';
import Accordion from 'react-bootstrap/Accordion';
import { motion } from 'framer-motion';
import { Icon } from '@iconify/react';

import carouselML from '../assets/img/ml-bg.png';
import carouselPUBG from '../assets/img/pubgm-bg.png';
import carouselValorant from '../assets/img/valorant-bg.png';
import carouselGrowtopia from '../assets/img/growtopia-bg.png';

import { gameData, gamecard, paymentLogos } from './data';
import GamePopular from './GamePopular';
import Footer from './HomePage/Footer/Footer';
import HeaderMenu from './HomePage/Header/HeaderMenu';

import s from './HomePage.module.scss';

interface CarouselSlide {
  id: number;
  imgSrc: string;
  badge: string;
  title: string;
  subtitle: string;
  cta: string;
}

interface TrustItem {
  icon: string;
  tone: 'iconMagenta' | 'iconCyan' | 'iconLime';
  title: string;
  desc: string;
}

interface VoucherCategory {
  id: string;
  label: string;
  icon: string;
  items: { id: number; title: string; price: string; icon: string }[];
}

interface NewsItem {
  id: number;
  category: string;
  date: string;
  title: string;
  excerpt: string;
  image: string;
}

const CAROUSEL_SLIDES: CarouselSlide[] = [
  {
    id: 1,
    imgSrc: carouselML,
    badge: 'Promo Spesial',
    title: 'Top Up Diamond MLBB +15% Bonus',
    subtitle: 'Bayar pakai QRIS atau e-wallet apapun, langsung dapat bonus diamond ekstra.',
    cta: 'Top Up Sekarang',
  },
  {
    id: 2,
    imgSrc: carouselValorant,
    badge: 'Limited Drop',
    title: 'Valorant Points Lebih Murah',
    subtitle: 'Harga termurah se-Indonesia. Proses instan langsung ke akun Riot kamu.',
    cta: 'Beli VP',
  },
  {
    id: 3,
    imgSrc: carouselPUBG,
    badge: 'Event PUBG',
    title: 'UC PUBG Mobile Diskon Hingga 12%',
    subtitle: 'Naik tier lebih cepat dengan harga paling kompetitif.',
    cta: 'Top Up UC',
  },
  {
    id: 4,
    imgSrc: carouselGrowtopia,
    badge: 'Featured',
    title: 'World Lock Growtopia Aman Resmi',
    subtitle: 'Pengiriman cepat, dijamin tidak banned. Tersedia 24/7.',
    cta: 'Beli Sekarang',
  },
];

const TRUST_ITEMS: TrustItem[] = [
  {
    icon: 'ph:lightning-fill',
    tone: 'iconMagenta',
    title: 'Proses Instan',
    desc: 'Top up otomatis dalam hitungan detik.',
  },
  {
    icon: 'ph:shield-check-fill',
    tone: 'iconCyan',
    title: 'Transaksi Aman',
    desc: '256-bit encryption & QRIS resmi.',
  },
  {
    icon: 'ph:medal-fill',
    tone: 'iconLime',
    title: 'Partner Resmi',
    desc: 'Bekerja sama langsung dengan publisher.',
  },
];

const VOUCHER_CATEGORIES: VoucherCategory[] = [
  {
    id: 'pulsa',
    label: 'Pulsa & Data',
    icon: 'ph:device-mobile-fill',
    items: [
      { id: 1, title: 'Pulsa Telkomsel 50K', price: 'Rp 50.500', icon: 'ph:signal-high-bold' },
      { id: 2, title: 'XL Data 10GB', price: 'Rp 65.000', icon: 'ph:wifi-high-bold' },
      { id: 3, title: 'Indosat 100K', price: 'Rp 99.500', icon: 'ph:signal-high-bold' },
      { id: 4, title: 'Tri Unlimited 1 Bulan', price: 'Rp 89.000', icon: 'ph:wifi-high-bold' },
    ],
  },
  {
    id: 'ewallet',
    label: 'E-Wallet',
    icon: 'ph:wallet-fill',
    items: [
      { id: 1, title: 'GoPay 100K', price: 'Rp 100.000', icon: 'ph:wallet-bold' },
      { id: 2, title: 'OVO 50K', price: 'Rp 50.000', icon: 'ph:wallet-bold' },
      { id: 3, title: 'DANA 200K', price: 'Rp 200.000', icon: 'ph:wallet-bold' },
      { id: 4, title: 'ShopeePay 75K', price: 'Rp 75.000', icon: 'ph:wallet-bold' },
    ],
  },
  {
    id: 'streaming',
    label: 'Streaming',
    icon: 'ph:play-circle-fill',
    items: [
      { id: 1, title: 'Netflix 1 Bulan', price: 'Rp 65.000', icon: 'ph:television-bold' },
      { id: 2, title: 'Spotify Premium', price: 'Rp 54.990', icon: 'ph:music-notes-bold' },
      { id: 3, title: 'Disney+ Hotstar', price: 'Rp 39.000', icon: 'ph:television-bold' },
      { id: 4, title: 'Vidio Diamond', price: 'Rp 49.000', icon: 'ph:film-strip-bold' },
    ],
  },
  {
    id: 'utility',
    label: 'Tagihan',
    icon: 'ph:plug-charging-fill',
    items: [
      { id: 1, title: 'Token PLN 100K', price: 'Rp 102.500', icon: 'ph:lightning-bold' },
      { id: 2, title: 'PDAM Bulanan', price: 'Sesuai tagihan', icon: 'ph:drop-half-bottom-bold' },
      { id: 3, title: 'BPJS Kesehatan', price: 'Sesuai tagihan', icon: 'ph:first-aid-bold' },
      { id: 4, title: 'Indihome / Telkom', price: 'Sesuai tagihan', icon: 'ph:globe-bold' },
    ],
  },
];

const fadeUp = {
  hidden: { opacity: 0, y: 24 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.5, ease: [0.4, 0, 0.2, 1] as [number, number, number, number] } },
};

const staggerParent = {
  hidden: {},
  visible: { transition: { staggerChildren: 0.05 } },
};

export function HomePage() {
  const navigate = useNavigate();
  const [activeVoucher, setActiveVoucher] = useState<string>(VOUCHER_CATEGORIES[0].id);

  const handleGameClick = (gameId: number | string) => {
    navigate(`/game-detail/${gameId}`);
  };

  const currentVoucher = useMemo(
    () => VOUCHER_CATEGORIES.find(c => c.id === activeVoucher) ?? VOUCHER_CATEGORIES[0],
    [activeVoucher]
  );

  // Build news items from existing game data so we always have real images
  const newsItems: NewsItem[] = useMemo(() => {
    const sources = gamecard.slice(0, 3);
    const meta = [
      {
        category: 'Promo',
        title: 'Event Double Diamond MLBB Berlangsung 7 Hari',
        excerpt: 'Setiap top up minimum 100 diamond, dapatkan tambahan 50 diamond gratis langsung di akun kamu.',
      },
      {
        category: 'News',
        title: 'PUBG Mobile Rilis Season Baru dengan Reward Eksklusif',
        excerpt: 'Top up UC kamu lebih awal dan dapatkan akses Royal Pass dengan diskon spesial dari MG Store.',
      },
      {
        category: 'Tips',
        title: 'Cara Top Up Tanpa Banned: Panduan Lengkap',
        excerpt: 'Tips lengkap supaya akun game kamu tetap aman saat top up dari platform pihak ketiga.',
      },
    ];
    return sources.map((g, i) => ({
      id: g.id,
      category: meta[i].category,
      date: '24 Mei 2026',
      title: meta[i].title,
      excerpt: meta[i].excerpt,
      image: g.gameLogo,
    }));
  }, []);

  const paymentTrack = useMemo(() => [...paymentLogos, ...paymentLogos], []);

  return (
    <>
      <HeaderMenu />
      <main className={s.page}>
        <div className={s.container}>
          {/* ============ Hero carousel ============ */}
          <motion.section
            className={s.hero}
            initial="hidden"
            animate="visible"
            variants={fadeUp}
          >
            <Carousel interval={5000} pause="hover" wrap>
              {CAROUSEL_SLIDES.map(slide => (
                <Carousel.Item key={slide.id}>
                  <img src={slide.imgSrc} alt={slide.title} />
                  <div className={s.heroOverlay}>
                    <span className={s.heroBadge}>
                      <Icon icon="ph:lightning-fill" width="12" height="12" />
                      {slide.badge}
                    </span>
                    <h1 className={s.heroTitle}>{slide.title}</h1>
                    <p className={s.heroSubtitle}>{slide.subtitle}</p>
                    <button
                      type="button"
                      className={s.heroCta}
                      onClick={() => handleGameClick(slide.id)}
                    >
                      {slide.cta}
                      <Icon icon="ph:arrow-right-bold" width="16" height="16" />
                    </button>
                  </div>
                </Carousel.Item>
              ))}
            </Carousel>
          </motion.section>

          {/* ============ Trust strip ============ */}
          <motion.section
            className={s.trustStrip}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, amount: 0.3 }}
            variants={staggerParent}
          >
            {TRUST_ITEMS.map(item => (
              <motion.div key={item.title} className={s.trustItem} variants={fadeUp}>
                <span className={`${s.trustIcon} ${s[item.tone]}`}>
                  <Icon icon={item.icon} width="22" height="22" />
                </span>
                <div className={s.trustText}>
                  <p className={s.trustTitle}>{item.title}</p>
                  <p className={s.trustDesc}>{item.desc}</p>
                </div>
              </motion.div>
            ))}
          </motion.section>

          {/* ============ Popular games ============ */}
          <section className={s.section}>
            <header className={s.sectionHeader}>
              <div className={s.sectionTitleBlock}>
                <span className={s.sectionEyebrow}>Trending</span>
                <h2 className={s.sectionTitle}>Game Populer Sekarang</h2>
              </div>
              <a className={s.sectionLink} href="#catalog">
                Lihat semua
                <Icon icon="ph:arrow-right-bold" width="14" height="14" />
              </a>
            </header>
            <motion.div
              className={s.popularGrid}
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true, amount: 0.15 }}
              variants={staggerParent}
            >
              {gamecard.slice(0, 6).map((game, i) => (
                <motion.div key={game.id} variants={fadeUp}>
                  <GamePopular
                    id={game.id}
                    title={game.gameTitle}
                    publisher={game.publisher}
                    image={game.gameLogo}
                    rank={i + 1}
                    onClick={handleGameClick}
                  />
                </motion.div>
              ))}
            </motion.div>
          </section>

          {/* ============ Game catalog ============ */}
          <section className={s.section} id="catalog">
            <header className={s.sectionHeader}>
              <div className={s.sectionTitleBlock}>
                <span className={s.sectionEyebrow}>All games</span>
                <h2 className={s.sectionTitle}>Pilih Game Favoritmu</h2>
              </div>
              <span className={s.sectionLink}>
                <Icon icon="ph:funnel-bold" width="14" height="14" />
                Filter
              </span>
            </header>
            <motion.div
              className={s.catalogGrid}
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true, amount: 0.1 }}
              variants={staggerParent}
            >
              {gameData.map((game, i) => (
                <motion.button
                  type="button"
                  key={game.id}
                  className={s.gameTile}
                  onClick={() => handleGameClick(game.id)}
                  variants={fadeUp}
                  aria-label={`Top up ${game.name}`}
                >
                  <div className={s.tileImageWrap}>
                    <img
                      src={game.imgSrc}
                      alt={game.name}
                      className={s.tileImage}
                      loading={i < 4 ? 'eager' : 'lazy'}
                    />
                  </div>
                  {i < 3 && (
                    <span className={s.tileBadge}>
                      <Icon icon="ph:fire-fill" width="11" height="11" />
                      Popular
                    </span>
                  )}
                  <div className={s.tileScrim} />
                  <div className={s.tileOverlay}>
                    <Icon icon="ph:lightning-fill" width="14" height="14" />
                    Top Up
                  </div>
                  <div className={s.tileMeta}>
                    <h3 className={s.tileTitle}>{game.name}</h3>
                    <p className={s.tilePublisher}>{game.publisher}</p>
                  </div>
                </motion.button>
              ))}
            </motion.div>
          </section>

          {/* ============ Voucher categories ============ */}
          <section className={s.section}>
            <header className={s.sectionHeader}>
              <div className={s.sectionTitleBlock}>
                <span className={s.sectionEyebrow}>Vouchers</span>
                <h2 className={s.sectionTitle}>Beli Pulsa, E-Wallet & Tagihan</h2>
              </div>
            </header>

            <div className={s.tabBar} role="tablist">
              {VOUCHER_CATEGORIES.map(cat => (
                <button
                  type="button"
                  key={cat.id}
                  role="tab"
                  aria-selected={cat.id === activeVoucher}
                  className={`${s.tabPill} ${cat.id === activeVoucher ? s.active : ''}`}
                  onClick={() => setActiveVoucher(cat.id)}
                >
                  <Icon icon={cat.icon} width="14" height="14" />
                  {cat.label}
                </button>
              ))}
            </div>

            <motion.div
              className={s.voucherGrid}
              key={currentVoucher.id}
              initial="hidden"
              animate="visible"
              variants={staggerParent}
            >
              {currentVoucher.items.map(item => (
                <motion.div key={item.id} className={s.voucherCard} variants={fadeUp}>
                  <span className={s.voucherIcon}>
                    <Icon icon={item.icon} width="22" height="22" />
                  </span>
                  <div className={s.voucherBody}>
                    <p className={s.voucherTitle}>{item.title}</p>
                    <p className={s.voucherPrice}>{item.price}</p>
                  </div>
                </motion.div>
              ))}
            </motion.div>
          </section>

          {/* ============ Payment showcase ============ */}
          <section className={s.payShowcase}>
            <div className={s.payShowcaseHead}>
              <h3 className={s.payShowcaseTitle}>Dukungan 30+ Metode Pembayaran</h3>
              <p className={s.payShowcaseSub}>QRIS, e-wallet, virtual account, kartu kredit & lainnya</p>
            </div>
            <div className={s.payTrack} aria-hidden="true">
              <div className={s.payTrackInner}>
                {paymentTrack.map((logo, i) => (
                  <div key={`${logo.id}-${i}`} className={s.payLogo}>
                    <img src={logo.img} alt={logo.name} loading="lazy" />
                  </div>
                ))}
              </div>
            </div>
          </section>

          {/* ============ News / promo ============ */}
          <section className={s.section}>
            <header className={s.sectionHeader}>
              <div className={s.sectionTitleBlock}>
                <span className={s.sectionEyebrow}>News & Promo</span>
                <h2 className={s.sectionTitle}>Update Terbaru dari MG Store</h2>
              </div>
              <a className={s.sectionLink} href="#news">
                Semua artikel
                <Icon icon="ph:arrow-right-bold" width="14" height="14" />
              </a>
            </header>
            <motion.div
              className={s.newsGrid}
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true, amount: 0.15 }}
              variants={staggerParent}
            >
              {newsItems.map(item => (
                <motion.article key={item.id} className={s.newsCard} variants={fadeUp}>
                  <div className={s.newsImage}>
                    <img src={item.image} alt={item.title} loading="lazy" />
                  </div>
                  <div className={s.newsBody}>
                    <div className={s.newsMeta}>
                      <span className={s.newsCategory}>{item.category}</span>
                      <span className={s.newsDate}>{item.date}</span>
                    </div>
                    <h3 className={s.newsTitle}>{item.title}</h3>
                    <p className={s.newsExcerpt}>{item.excerpt}</p>
                  </div>
                </motion.article>
              ))}
            </motion.div>
          </section>

          {/* ============ FAQ ============ */}
          <section className={s.section}>
            <header className={s.sectionHeader}>
              <div className={s.sectionTitleBlock}>
                <span className={s.sectionEyebrow}>Help</span>
                <h2 className={s.sectionTitle}>Pertanyaan yang Sering Ditanyakan</h2>
              </div>
            </header>
            <div className={s.faqWrap}>
              <Accordion defaultActiveKey="0" flush>
                <Accordion.Item eventKey="0">
                  <Accordion.Header>Berapa lama proses top up berlangsung?</Accordion.Header>
                  <Accordion.Body>
                    Sebagian besar transaksi diproses otomatis dan masuk ke akun game kamu kurang dari 60 detik
                    setelah pembayaran berhasil. Untuk metode tertentu seperti minimarket, prosesnya mengikuti
                    waktu konfirmasi gerai.
                  </Accordion.Body>
                </Accordion.Item>
                <Accordion.Item eventKey="1">
                  <Accordion.Header>Apakah aman top up melalui MG Store?</Accordion.Header>
                  <Accordion.Body>
                    Ya. Kami menggunakan enkripsi 256-bit dan bekerja sama langsung dengan publisher resmi,
                    sehingga akun kamu tidak akan terkena banned. Semua pembayaran diproses melalui payment
                    gateway tersertifikasi PCI-DSS.
                  </Accordion.Body>
                </Accordion.Item>
                <Accordion.Item eventKey="2">
                  <Accordion.Header>Metode pembayaran apa saja yang didukung?</Accordion.Header>
                  <Accordion.Body>
                    Kami mendukung lebih dari 30 metode: QRIS, GoPay, OVO, DANA, ShopeePay, virtual account
                    semua bank, kartu kredit/debit, hingga pembayaran tunai di Alfamart dan Indomaret.
                  </Accordion.Body>
                </Accordion.Item>
                <Accordion.Item eventKey="3">
                  <Accordion.Header>Bagaimana jika diamond/UC tidak masuk ke akun?</Accordion.Header>
                  <Accordion.Body>
                    Hubungi customer service kami 24/7 melalui WhatsApp atau live chat. Setiap transaksi punya
                    log sehingga kami bisa lacak status dan refund otomatis bila terjadi kegagalan.
                  </Accordion.Body>
                </Accordion.Item>
                <Accordion.Item eventKey="4">
                  <Accordion.Header>Apakah ada minimum atau maksimum pembelian?</Accordion.Header>
                  <Accordion.Body>
                    Minimum pembelian Rp 5.000 dan maksimum Rp 10.000.000 per transaksi. Untuk kebutuhan
                    grosir/reseller silakan hubungi tim kami untuk skema khusus.
                  </Accordion.Body>
                </Accordion.Item>
              </Accordion>
            </div>
          </section>

          {/* ============ Final CTA ============ */}
          <motion.section
            className={s.ctaBanner}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, amount: 0.3 }}
            variants={fadeUp}
          >
            <div className={s.ctaContent}>
              <div className={s.ctaText}>
                <h2 className={s.ctaTitle}>Siap top up game favoritmu?</h2>
                <p className={s.ctaSub}>
                  Daftar sekarang dan dapatkan voucher diskon 10% untuk transaksi pertamamu.
                </p>
              </div>
              <button
                type="button"
                className={s.ctaButton}
                onClick={() => navigate('/login')}
              >
                <Icon icon="ph:rocket-launch-fill" width="18" height="18" />
                Mulai Sekarang
              </button>
            </div>
          </motion.section>
        </div>
      </main>
      <Footer />
    </>
  );
}

export default HomePage;

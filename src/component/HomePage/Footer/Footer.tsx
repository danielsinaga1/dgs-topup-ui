import React, { memo, useMemo, useState } from 'react';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faFacebook, faTwitter, faInstagram, faWhatsapp, faTelegram, faTiktok, faYoutube } from '@fortawesome/free-brands-svg-icons';
import { Icon } from '@iconify/react';
import { useTranslation } from 'react-i18next';
import styles from './Footer.module.css';

interface SocialLink {
  name: string;
  icon: any;
  url: string;
  ariaLabel: string;
  className: string;
}

interface FooterLink {
  label: string;
  href: string;
  external?: boolean;
}

interface FooterSection {
  title: string;
  links: FooterLink[];
}

const Footer: React.FC = memo(() => {
  const { t } = useTranslation();
  const currentYear = useMemo(() => new Date().getFullYear(), []);
  const [email, setEmail] = useState('');
  const [subscribed, setSubscribed] = useState(false);

  const socialLinks: SocialLink[] = useMemo(() => [
    { name: 'Facebook', icon: faFacebook, url: 'https://facebook.com/mgstore', ariaLabel: t('followOnFacebook', 'Facebook'), className: 'fb' },
    { name: 'Instagram', icon: faInstagram, url: 'https://instagram.com/mgstore', ariaLabel: t('followOnInstagram', 'Instagram'), className: 'ig' },
    { name: 'TikTok', icon: faTiktok, url: 'https://tiktok.com/@mgstore', ariaLabel: t('followOnTikTok', 'TikTok'), className: 'tt' },
    { name: 'YouTube', icon: faYoutube, url: 'https://youtube.com/@mgstore', ariaLabel: t('followOnYouTube', 'YouTube'), className: 'yt' },
    { name: 'Twitter', icon: faTwitter, url: 'https://twitter.com/mgstore', ariaLabel: t('followOnTwitter', 'Twitter'), className: 'tw' },
    { name: 'WhatsApp', icon: faWhatsapp, url: 'https://wa.me/1234567890', ariaLabel: t('contactWhatsApp', 'WhatsApp'), className: 'wa' },
    { name: 'Telegram', icon: faTelegram, url: 'https://t.me/mgstore', ariaLabel: t('contactTelegram', 'Telegram'), className: 'tg' },
  ], [t]);

  const footerSections: FooterSection[] = useMemo(() => [
    {
      title: t('customerService', 'Layanan Pelanggan'),
      links: [
        { label: t('help', 'Pusat Bantuan'), href: '/help' },
        { label: t('paymentMethods', 'Cara Pembayaran'), href: '/payment-methods' },
        { label: t('contactUs', 'Hubungi Kami'), href: '/contact' },
        { label: t('faq', 'FAQ'), href: '/faq' },
        { label: t('refundPolicy', 'Refund & Garansi'), href: '/refund' },
      ],
    },
    {
      title: t('information', 'Informasi'),
      links: [
        { label: t('aboutUs', 'Tentang Kami'), href: '/about' },
        { label: t('career', 'Karir'), href: '/career' },
        { label: t('blog', 'Blog'), href: '/blog' },
        { label: t('termsConditions', 'Syarat & Ketentuan'), href: '/terms' },
        { label: t('privacyPolicy', 'Kebijakan Privasi'), href: '/privacy' },
      ],
    },
    {
      title: t('quickLinks', 'Tautan Cepat'),
      links: [
        { label: t('topUpGuide', 'Panduan Top Up'), href: '/guide' },
        { label: t('gameList', 'Semua Game'), href: '/games' },
        { label: t('promotions', 'Promo & Event'), href: '/promotions' },
        { label: t('reseller', 'Program Reseller'), href: '/reseller' },
        { label: t('news', 'Berita'), href: '/news' },
      ],
    },
  ], [t]);

  const handleSocialClick = (url: string) => {
    window.open(url, '_blank', 'noopener,noreferrer');
  };

  const handleLinkClick = (href: string, external?: boolean) => {
    if (external) {
      window.open(href, '_blank', 'noopener,noreferrer');
    } else {
      window.location.href = href;
    }
  };

  const handleSubscribe = (e: React.FormEvent) => {
    e.preventDefault();
    if (email.includes('@')) {
      setSubscribed(true);
      setTimeout(() => setSubscribed(false), 3000);
      setEmail('');
    }
  };

  return (
    <footer className={styles.footer} role="contentinfo">
      {/* Aurora blobs */}
      <div className={styles.auroraOne} aria-hidden="true" />
      <div className={styles.auroraTwo} aria-hidden="true" />

      <div className={styles.container}>
        {/* ============ Newsletter Hero Band ============ */}
        <section className={styles.newsletterBand} aria-labelledby="newsletter-heading">
          <div className={styles.newsletterContent}>
            <div className={styles.newsletterLeft}>
              <span className={styles.newsletterEyebrow}>
                <Icon icon="ph:envelope-simple-bold" width="14" height="14" />
                {t('stayInLoop', 'Stay in the loop')}
              </span>
              <h2 id="newsletter-heading" className={styles.newsletterTitle}>
                {t('newsletterTitle', 'Dapatkan promo eksklusif & diskon hingga 30%')}
              </h2>
              <p className={styles.newsletterSub}>
                {t('newsletterSub', 'Subscribe newsletter MG Store. Hanya promo terbaik, tanpa spam.')}
              </p>
            </div>
            <form className={styles.newsletterForm} onSubmit={handleSubscribe}>
              <div className={styles.newsletterInputWrap}>
                <Icon icon="ph:envelope-bold" width="18" height="18" className={styles.newsletterInputIcon} />
                <input
                  type="email"
                  className={styles.newsletterInput}
                  placeholder={t('emailPlaceholder', 'email@kamu.com')}
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  aria-label={t('emailLabel', 'Email address')}
                  required
                />
              </div>
              <button type="submit" className={styles.newsletterSubmit}>
                {subscribed ? (
                  <>
                    <Icon icon="ph:check-bold" width="16" height="16" />
                    {t('subscribed', 'Subscribed')}
                  </>
                ) : (
                  <>
                    {t('subscribe', 'Subscribe')}
                    <Icon icon="ph:arrow-right-bold" width="16" height="16" />
                  </>
                )}
              </button>
            </form>
          </div>
        </section>

        {/* ============ Main Body ============ */}
        <section className={styles.body} aria-label="Footer body">
          {/* Brand column */}
          <div className={styles.brandCol}>
            <a href="/" className={styles.brandMark}>
              <span className={styles.brandLogo}>MG</span>
              <span className={styles.brandName}>{t('companyName', 'MG STORE')}</span>
            </a>
            <p className={styles.brandDesc}>
              {t('companyDescription', 'Platform top-up resmi untuk game, e-wallet, pulsa, dan tagihan dengan proses instan dan harga termurah di Indonesia.')}
            </p>

            <div className={styles.livePill}>
              <span className={styles.liveDot}>
                <span className={styles.liveDotInner} />
              </span>
              <span className={styles.liveText}>
                <strong>3.247</strong> {t('usersOnlineNow', 'pengguna aktif sekarang')}
              </span>
            </div>

            <div className={styles.appBadges}>
              <a href="#" className={styles.appBadge}>
                <Icon icon="ph:apple-logo-fill" width="22" height="22" />
                <span>
                  <small>{t('downloadOn', 'Download on the')}</small>
                  App Store
                </span>
              </a>
              <a href="#" className={styles.appBadge}>
                <Icon icon="ph:google-play-logo-fill" width="22" height="22" />
                <span>
                  <small>{t('getItOn', 'Get it on')}</small>
                  Google Play
                </span>
              </a>
            </div>
          </div>

          {/* Link columns */}
          {footerSections.map((section) => (
            <nav key={section.title} className={styles.linkCol} aria-label={section.title}>
              <h3 className={styles.linkHeading}>{section.title}</h3>
              <ul className={styles.linkList}>
                {section.links.map((link, i) => (
                  <li key={i}>
                    <a
                      href={link.href}
                      className={styles.footerLink}
                      onClick={(e) => {
                        if (link.external) {
                          e.preventDefault();
                          handleLinkClick(link.href, true);
                        }
                      }}
                      target={link.external ? '_blank' : '_self'}
                      rel={link.external ? 'noopener noreferrer' : undefined}
                    >
                      {link.label}
                      <Icon icon="ph:arrow-up-right-bold" width="12" height="12" className={styles.linkArrow} />
                    </a>
                  </li>
                ))}
              </ul>
            </nav>
          ))}
        </section>

        {/* ============ Trust Strip ============ */}
        <section className={styles.trustStrip} aria-labelledby="trust-strip">
          <div className={styles.trustItem}>
            <Icon icon="ph:lock-key-fill" width="22" height="22" className={styles.trustIconMagenta} />
            <div>
              <p className={styles.trustTitle}>{t('securePayment', 'Pembayaran Aman')}</p>
              <p className={styles.trustDesc}>{t('encryption256', '256-bit encryption')}</p>
            </div>
          </div>
          <div className={styles.trustItem}>
            <Icon icon="ph:lightning-fill" width="22" height="22" className={styles.trustIconGold} />
            <div>
              <p className={styles.trustTitle}>{t('instantProcess', 'Proses Instan')}</p>
              <p className={styles.trustDesc}>{t('under60s', 'Kurang dari 60 detik')}</p>
            </div>
          </div>
          <div className={styles.trustItem}>
            <Icon icon="ph:medal-fill" width="22" height="22" className={styles.trustIconCyan} />
            <div>
              <p className={styles.trustTitle}>{t('officialPartner', 'Partner Resmi')}</p>
              <p className={styles.trustDesc}>{t('publisherCertified', 'Tersertifikasi publisher')}</p>
            </div>
          </div>
          <div className={styles.trustItem}>
            <Icon icon="ph:headset-fill" width="22" height="22" className={styles.trustIconLime} />
            <div>
              <p className={styles.trustTitle}>{t('support247', 'Support 24/7')}</p>
              <p className={styles.trustDesc}>{t('liveChatAvailable', 'Live chat siap bantu')}</p>
            </div>
          </div>
        </section>

        {/* ============ Bottom Bar ============ */}
        <section className={styles.bottomBar} aria-label="Footer bottom">
          <div className={styles.bottomLeft}>
            <p className={styles.copyright}>
              © {currentYear} {t('copyright', 'MG Store. All rights reserved.')}
            </p>
            <div className={styles.legalLinks}>
              <a href="/terms" className={styles.legalLink}>{t('terms', 'Terms')}</a>
              <span className={styles.legalDot}>·</span>
              <a href="/privacy" className={styles.legalLink}>{t('privacy', 'Privacy')}</a>
              <span className={styles.legalDot}>·</span>
              <a href="/cookies" className={styles.legalLink}>{t('cookies', 'Cookies')}</a>
            </div>
          </div>

          <div className={styles.socialRow}>
            {socialLinks.map((social) => (
              <button
                key={social.name}
                type="button"
                className={`${styles.socialIcon} ${styles[social.className]}`}
                onClick={() => handleSocialClick(social.url)}
                aria-label={social.ariaLabel}
                title={social.ariaLabel}
              >
                <FontAwesomeIcon icon={social.icon} />
              </button>
            ))}
          </div>

          <div className={styles.regionBadge}>
            <Icon icon="ph:globe-bold" width="14" height="14" />
            <span>Bahasa Indonesia · IDR</span>
          </div>
        </section>
      </div>
    </footer>
  );
});

Footer.displayName = 'Footer';

export default Footer;

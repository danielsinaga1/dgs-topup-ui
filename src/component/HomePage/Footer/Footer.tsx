import React, { memo, useMemo } from 'react';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faFacebook, faTwitter, faInstagram, faWhatsapp, faTelegram } from '@fortawesome/free-brands-svg-icons';
import { useTranslation } from 'react-i18next';
import styles from "./Footer.module.css";

interface SocialLink {
  name: string;
  icon: any;
  url: string;
  ariaLabel: string;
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

  const socialLinks: SocialLink[] = useMemo(() => [
    {
      name: 'Facebook',
      icon: faFacebook,
      url: 'https://facebook.com/mgstore',
      ariaLabel: t('followOnFacebook', 'Follow us on Facebook')
    },
    {
      name: 'Instagram',
      icon: faInstagram,
      url: 'https://instagram.com/mgstore',
      ariaLabel: t('followOnInstagram', 'Follow us on Instagram')
    },
    {
      name: 'Twitter',
      icon: faTwitter,
      url: 'https://twitter.com/mgstore',
      ariaLabel: t('followOnTwitter', 'Follow us on Twitter')
    },
    {
      name: 'WhatsApp',
      icon: faWhatsapp,
      url: 'https://wa.me/1234567890',
      ariaLabel: t('contactWhatsApp', 'Contact us on WhatsApp')
    },
    {
      name: 'Telegram',
      icon: faTelegram,
      url: 'https://t.me/mgstore',
      ariaLabel: t('contactTelegram', 'Contact us on Telegram')
    }
  ], [t]);

  const footerSections: FooterSection[] = useMemo(() => [
    {
      title: t('customerService', 'Layanan Pelanggan'),
      links: [
        { label: t('help', 'Bantuan'), href: '/help' },
        { label: t('paymentMethods', 'Cara Pembayaran'), href: '/payment-methods' },
        { label: t('contactUs', 'Hubungi Kami'), href: '/contact' },
        { label: t('faq', 'FAQ'), href: '/faq' }
      ]
    },
    {
      title: t('information', 'Informasi'),
      links: [
        { label: t('aboutUs', 'Tentang Kami'), href: '/about' },
        { label: t('termsConditions', 'Syarat dan Ketentuan'), href: '/terms' },
        { label: t('privacyPolicy', 'Kebijakan Privasi'), href: '/privacy' },
        { label: t('refundPolicy', 'Kebijakan Refund'), href: '/refund' }
      ]
    },
    {
      title: t('quickLinks', 'Tautan Cepat'),
      links: [
        { label: t('topUpGuide', 'Panduan Top Up'), href: '/guide' },
        { label: t('gameList', 'Daftar Game'), href: '/games' },
        { label: t('promotions', 'Promo'), href: '/promotions' },
        { label: t('news', 'Berita'), href: '/news' }
      ]
    }
  ], [t]);

  // const contactInfo = useMemo(() => [
  //   {
  //     icon: faMapMarkerAlt,
  //     text: t('address', 'Jakarta, Indonesia'),
  //     href: 'https://maps.google.com'
  //   },
  //   {
  //     icon: faEnvelope,
  //     text: 'support@mgstore.com',
  //     href: 'mailto:support@mgstore.com'
  //   },
  //   {
  //     icon: faPhone,
  //     text: '+62 812 3456 7890',
  //     href: 'tel:+6281234567890'
  //   }
  // ], [t]);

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

  return (
    <footer className={styles.footer} role="contentinfo">
      <div className={styles.container}>
        {/* Main Content Section */}
        <section className={styles.infoSection} aria-labelledby="footer-info">
          <div className={styles.row}>
            {/* Company Info */}
            <div className={styles.companyCol}>
              <h3 className={styles.heading} id="company-info">
                {t('companyName', 'MG STORE')}
              </h3>
              <p className={styles.description}>
                {t('companyDescription', 'adalah platform top-up resmi untuk berbagai game populer dengan harga termurah dan proses instan.')}
              </p>
              
            
            </div>

            <hr className={styles.divider} />

            {/* Footer Sections */}
            {footerSections.map((section, index) => (
              <React.Fragment key={section.title}>
                <div className={styles.linksCol}>
                  <h3 className={styles.heading}>{section.title}</h3>
                  <nav aria-label={section.title}>
                    <ul className={styles.linksList}>
                      {section.links.map((link, linkIndex) => (
                        <li key={linkIndex}>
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
                          </a>
                        </li>
                      ))}
                    </ul>
                  </nav>
                </div>
                {index < footerSections.length - 1 && <hr className={styles.divider} />}
              </React.Fragment>
            ))}
          </div>
        </section>

        {/* Bottom Section */}
        <section className={styles.bottomSection} aria-labelledby="footer-bottom">
          <div className={styles.copyrightRow}>
            <div className={styles.copyright}>
              <p>
                © {currentYear} {t('copyright', 'Copyright MGSTORE Topup. All rights reserved.')}
              </p>
         
            </div>
            
            <div className={styles.socialSection}>
              
              <div className={styles.socialIcons} role="list">
                {socialLinks.map((social) => (
                  <button
                    key={social.name}
                    type="button"
                    className={styles.socialIcon}
                    onClick={() => handleSocialClick(social.url)}
                    aria-label={social.ariaLabel}
                    title={social.ariaLabel}
                    role="listitem"
                  >
                    <FontAwesomeIcon icon={social.icon} />
                  </button>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* Trust Badges */}
        <section className={styles.trustSection} aria-labelledby="trust-badges">
          <div className={styles.trustBadges}>
            <div className={styles.trustBadge}>
              <span className={styles.trustIcon}>🔒</span>
              <span className={styles.trustText}>{t('securePayment', 'Pembayaran Aman')}</span>
            </div>
            <div className={styles.trustBadge}>
              <span className={styles.trustIcon}>⚡</span>
              <span className={styles.trustText}>{t('instantProcess', 'Proses Instan')}</span>
            </div>
            <div className={styles.trustBadge}>
              <span className={styles.trustIcon}>🎮</span>
              <span className={styles.trustText}>{t('officialPartner', 'Partner Resmi')}</span>
            </div>
            <div className={styles.trustBadge}>
              <span className={styles.trustIcon}>🏆</span>
              <span className={styles.trustText}>{t('bestPrice', 'Harga Terbaik')}</span>
            </div>
          </div>
        </section>
      </div>
    </footer>
  );
});

Footer.displayName = 'Footer';

export default Footer;
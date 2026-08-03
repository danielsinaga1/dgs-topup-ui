import React, { memo } from 'react';
import { Icon } from '@iconify/react';
import styles from './GameBanner.module.scss';
import gameBannerImage from '../assets/img/background-banner.jpg'; // Default background image

interface GameBannerProps {
  gameLogo: string;
  features: string[];
  gameTitle: string;
  publisher: string;
  backgroundImage?: string;
}

const FEATURE_ICONS = [
  { name: 'ph:lightning-fill', cls: 'lightning' },
  { name: 'ph:shield-check-fill', cls: 'circle' },
  { name: 'ph:check-circle-fill', cls: 'check' }
] as const;

const FeatureIcon = ({ index }: { index: number }) => {
  const conf = FEATURE_ICONS[index] ?? FEATURE_ICONS[2];
  const iconClassName = `${styles.feature_icon} ${styles[conf.cls]}`;

  return (
    <span className={iconClassName}>
      <Icon icon={conf.name} width="14" height="14" />
    </span>
  );
};

const GameBanner: React.FC<GameBannerProps> = memo(({
  gameLogo,
  features,
  gameTitle,
  publisher,
  backgroundImage,
}) => {
  const bgUrl = backgroundImage || gameBannerImage;

  return (
    <div className={styles.game_banner}>
      {/* Banner Hero Section */}
      <div className={styles.game_banner_hero}>
        {/* Blurred cover-art backdrop (own layer so blur doesn't affect overlays) */}
        <div
          className={styles.hero_bg}
          style={{ backgroundImage: `url(${bgUrl})` }}
        />
        <div className={styles.hero_content}>
          <div className={styles.hero_text}></div>
        </div>
      </div>

      {/* Game Info Section */}
      <div className={styles.game_info_section}>
        <div className={styles.game_logo_container}>
          <img 
            src={gameLogo} 
            alt={gameTitle} 
            className={styles.game_logo} 
            loading="lazy"
          />
        </div>

        <div className={styles.game_details}>
          <h3 className={styles.game_title}>{gameTitle}</h3>
          <p className={styles.game_publisher}>{publisher}</p>
          
          <div className={styles.game_features}>
            {features.map((feature, index) => (
              <div key={index} className={styles.feature_item}>
                <FeatureIcon index={index} />
                <span className={styles.feature_text}>{feature}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
});

GameBanner.displayName = 'GameBanner';

export default GameBanner;
import React, { memo } from 'react';
import styles from './GameBanner.module.scss';
import gameBannerImage from '../assets/img/background-banner.jpg'; // Default background image
interface GameBannerProps {
  gameLogo: string;
  features: string[];
  gameTitle: string;
  publisher: string;
  backgroundImage?: string;
}

const FeatureIcon = ({ index }: { index: number }) => {
  let iconClassName = styles.feature_icon;
  
  if (index === 0) {
    iconClassName += ' ' + styles.lightning;
  } else if (index === 1) {
    iconClassName += ' ' + styles.circle;
  } else {
    iconClassName += ' ' + styles.check;
  }
  
  const icon = index === 0 ? '⚡' : index === 1 ? '●' : '✓';
  
  return <span className={iconClassName}>{icon}</span>;
};

const GameBanner: React.FC<GameBannerProps> = memo(({
  gameLogo,
  features,
  gameTitle,
  publisher,
  backgroundImage,
}) => {
  const bannerStyle = backgroundImage ? {
    backgroundImage: `linear-gradient(rgba(0,0,0,0.5), rgba(0,0,0,0.5)), url(${gameBannerImage})`
  } : {};


  return (
    <div className={styles.game_banner}>
      {/* Banner Hero Section */}
      <div className={styles.game_banner_hero} style={bannerStyle}>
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
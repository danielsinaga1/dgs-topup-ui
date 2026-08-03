import React, { memo } from 'react';
import { Icon } from '@iconify/react';
import styles from './GamePopular.module.scss';

interface GamePopularProps {
  title: string;
  publisher: string;
  image: string;
  id: string | number;
  rank: number;
  onClick: (id: string | number) => void;
}

const GamePopular: React.FC<GamePopularProps> = memo(({ title, publisher, image, id, rank, onClick }) => {
  const isTop3 = rank <= 3;

  return (
    <div
      className={`${styles.game_item} ${isTop3 ? styles.top3 : ''}`}
      onClick={() => onClick(id)}
    >
      <span className={styles.game_rank}>
        {String(rank).padStart(2, '0')}
      </span>

      <div className={styles.game_icon}>
        <img
          src={image}
          alt={`Cover image of ${title}`}
          loading="lazy"
          className={styles.game_image}
        />
      </div>

      <div className={styles.game_name}>
        <h5>{title}</h5>
        <p>
          {publisher}
          {isTop3 && (
            <span className={styles.hotBadge}>
              <Icon icon="ph:fire-fill" width="10" height="10" />
              Hot
            </span>
          )}
        </p>
      </div>

      <Icon
        icon="ph:arrow-right-bold"
        width="16"
        height="16"
        className={styles.game_arrow}
      />
    </div>
  );
});

GamePopular.displayName = 'GamePopular';

export default GamePopular;

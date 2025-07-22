import React, { memo } from 'react';
import styles from './GamePopular.module.scss';

interface GamePopularProps {
  title: string;
  publisher: string;
  image: string;
  id: string | number;
  onClick: (id: string | number) => void;
}

const GamePopular: React.FC<GamePopularProps> = memo(({ title, publisher, image, id, onClick }) => {
  return (
    
    <div className="col-lg-4 mt-3">
      <div 
        key={id} 
        className={styles.game_item}
        onClick={() => onClick(id)}
      >
        <div className={styles.game_content}>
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
            <p>{publisher}</p>
          </div>
        </div>
      </div>
      
    </div>
  );
});

GamePopular.displayName = 'GamePopular';

export default GamePopular;

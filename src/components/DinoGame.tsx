import { useState } from 'react';
import styles from './DinoGame.module.css';

export function DinoGame() {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <div className={styles.container}>
      <div className={`${styles.gameFrame} ${!isOpen ? styles.hidden : ''}`}>
        {isOpen && (
          <iframe 
            src="https://chromedino.com/" 
            title="Chrome Dino Game"
            loading="lazy"
            scrolling="no"
          />
        )}
      </div>
      <button 
        className={styles.toggleButton} 
        onClick={() => setIsOpen(!isOpen)}
        aria-label="Toggle Dino Game"
      >
        <span>🦖</span>
        {isOpen ? 'Hide Dino' : 'Play Dino'}
      </button>
    </div>
  );
}

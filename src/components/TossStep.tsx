import React, { useState, useCallback } from 'react';
import type { Player } from '../types';
import styles from './TossStep.module.css';

interface TossStepProps {
    captainA: Player;
    captainB: Player;
    title: string;
    description: string;
    onTossComplete: (winner: 'A' | 'B') => void;
    onBack: () => void;
}

export const TossStep: React.FC<TossStepProps> = ({
    captainA,
    captainB,
    title,
    description,
    onTossComplete,
    onBack
}) => {
    const [isFlipping, setIsFlipping] = useState(false);
    const [result, setResult] = useState<'A' | 'B' | null>(null);
    const [calledBy, setCalledBy] = useState<'A' | 'B' | null>(null);
    const [call, setCall] = useState<'heads' | 'tails' | null>(null);

    const handleCoinFlip = useCallback(() => {
        if (!calledBy || !call) return;

        setIsFlipping(true);
        setResult(null);

        // Simulate coin flip duration
        setTimeout(() => {
            const flipResult = Math.random() > 0.5 ? 'heads' : 'tails';
            const winner = flipResult === call ? calledBy : (calledBy === 'A' ? 'B' : 'A');
            setResult(winner);
            setIsFlipping(false);
        }, 2000);
    }, [calledBy, call]);

    const handleProceed = useCallback(() => {
        if (result) {
            onTossComplete(result);
        }
    }, [result, onTossComplete]);

    return (
        <div className={styles.container}>
            <div className={styles.header}>
                <h2 className={styles.title}>{title}</h2>
                <p className={styles.subtitle}>{description}</p>
            </div>

            {!result && (
                <>
                    <div className={styles.callSection}>
                        <h3 className={styles.sectionTitle}>Who's calling the toss?</h3>
                        <div className={styles.captainButtons}>
                            <button
                                className={`${styles.captainBtn} ${styles.teamA} ${calledBy === 'A' ? styles.selected : ''}`}
                                onClick={() => setCalledBy('A')}
                            >
                                <span className={styles.captainEmoji}>👑</span>
                                <span>{captainA.name}</span>
                            </button>
                            <button
                                className={`${styles.captainBtn} ${styles.teamB} ${calledBy === 'B' ? styles.selected : ''}`}
                                onClick={() => setCalledBy('B')}
                            >
                                <span className={styles.captainEmoji}>👑</span>
                                <span>{captainB.name}</span>
                            </button>
                        </div>
                    </div>

                    {calledBy && (
                        <div className={styles.callSection}>
                            <h3 className={styles.sectionTitle}>
                                {calledBy === 'A' ? captainA.name : captainB.name}'s call:
                            </h3>
                            <div className={styles.callButtons}>
                                <button
                                    className={`${styles.callBtn} ${call === 'heads' ? styles.selected : ''}`}
                                    onClick={() => setCall('heads')}
                                >
                                    <span className={styles.coinFace}>🪙</span>
                                    <span>Heads</span>
                                </button>
                                <button
                                    className={`${styles.callBtn} ${call === 'tails' ? styles.selected : ''}`}
                                    onClick={() => setCall('tails')}
                                >
                                    <span className={styles.coinFace}>🔵</span>
                                    <span>Tails</span>
                                </button>
                            </div>
                        </div>
                    )}
                </>
            )}

            <div className={styles.coinArea}>
                <div className={`${styles.coin} ${isFlipping ? styles.flipping : ''} ${result ? styles.done : ''}`}>
                    <span className={styles.coinEmoji}>🪙</span>
                </div>

                {!result && calledBy && call && (
                    <button
                        onClick={handleCoinFlip}
                        className={styles.flipButton}
                        disabled={isFlipping}
                    >
                        {isFlipping ? 'Flipping...' : 'Flip Coin'}
                    </button>
                )}
            </div>

            {result && (
                <div className={styles.resultSection}>
                    <div className={`${styles.resultCard} ${result === 'A' ? styles.teamA : styles.teamB}`}>
                        <span className={styles.resultEmoji}>🎉</span>
                        <h3 className={styles.winnerLabel}>Winner</h3>
                        <span className={styles.winnerName}>
                            {result === 'A' ? captainA.name : captainB.name}
                        </span>
                        <span className={styles.winnerTeam}>
                            Team {result} wins the toss!
                        </span>
                    </div>
                </div>
            )}

            <div className={styles.actions}>
                <button onClick={onBack} className={styles.backButton}>
                    ← Back
                </button>
                {result && (
                    <button
                        onClick={handleProceed}
                        className={styles.proceedButton}
                    >
                        Continue →
                    </button>
                )}
            </div>
        </div>
    );
};

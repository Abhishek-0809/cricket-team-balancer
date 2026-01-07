import React, { useState, useCallback } from 'react';
import type { Team } from '../types';
import styles from './FinalTossStep.module.css';

interface FinalTossStepProps {
    teamA: Team;
    teamB: Team;
    onComplete: (tossWinner: 'A' | 'B', battingTeam: 'A' | 'B') => void;
    onBack: () => void;
}

export const FinalTossStep: React.FC<FinalTossStepProps> = ({
    teamA,
    teamB,
    onComplete,
    onBack
}) => {
    const [isFlipping, setIsFlipping] = useState(false);
    const [tossWinner, setTossWinner] = useState<'A' | 'B' | null>(null);
    const [decision, setDecision] = useState<'bat' | 'bowl' | null>(null);
    const [calledBy, setCalledBy] = useState<'A' | 'B' | null>(null);
    const [call, setCall] = useState<'heads' | 'tails' | null>(null);

    const handleCoinFlip = useCallback(() => {
        if (!calledBy || !call) return;

        setIsFlipping(true);
        setTossWinner(null);

        setTimeout(() => {
            const flipResult = Math.random() > 0.5 ? 'heads' : 'tails';
            const winner = flipResult === call ? calledBy : (calledBy === 'A' ? 'B' : 'A');
            setTossWinner(winner);
            setIsFlipping(false);
        }, 2000);
    }, [calledBy, call]);

    const handleDecision = useCallback((choice: 'bat' | 'bowl') => {
        setDecision(choice);
    }, []);

    const handleProceed = useCallback(() => {
        if (tossWinner && decision) {
            const battingTeam = decision === 'bat' ? tossWinner : (tossWinner === 'A' ? 'B' : 'A');
            onComplete(tossWinner, battingTeam);
        }
    }, [tossWinner, decision, onComplete]);

    return (
        <div className={styles.container}>
            <div className={styles.header}>
                <h2 className={styles.title}>🏏 Final Toss</h2>
                <p className={styles.subtitle}>
                    Toss to decide who bats or bowls first
                </p>
            </div>

            {!tossWinner && (
                <>
                    <div className={styles.callSection}>
                        <h3 className={styles.sectionTitle}>Who's calling?</h3>
                        <div className={styles.captainButtons}>
                            <button
                                className={`${styles.captainBtn} ${styles.teamA} ${calledBy === 'A' ? styles.selected : ''}`}
                                onClick={() => setCalledBy('A')}
                            >
                                <span className={styles.captainEmoji}>👑</span>
                                <span>{teamA.captain.name}</span>
                                <span className={styles.teamLabel}>Team A</span>
                            </button>
                            <button
                                className={`${styles.captainBtn} ${styles.teamB} ${calledBy === 'B' ? styles.selected : ''}`}
                                onClick={() => setCalledBy('B')}
                            >
                                <span className={styles.captainEmoji}>👑</span>
                                <span>{teamB.captain.name}</span>
                                <span className={styles.teamLabel}>Team B</span>
                            </button>
                        </div>
                    </div>

                    {calledBy && (
                        <div className={styles.callSection}>
                            <h3 className={styles.sectionTitle}>
                                {calledBy === 'A' ? teamA.captain.name : teamB.captain.name} calls:
                            </h3>
                            <div className={styles.callButtons}>
                                <button
                                    className={`${styles.callBtn} ${call === 'heads' ? styles.selected : ''}`}
                                    onClick={() => setCall('heads')}
                                >
                                    🪙 Heads
                                </button>
                                <button
                                    className={`${styles.callBtn} ${call === 'tails' ? styles.selected : ''}`}
                                    onClick={() => setCall('tails')}
                                >
                                    🔵 Tails
                                </button>
                            </div>
                        </div>
                    )}
                </>
            )}

            <div className={styles.coinArea}>
                <div className={`${styles.coin} ${isFlipping ? styles.flipping : ''}`}>
                    <span className={styles.coinEmoji}>🪙</span>
                </div>

                {!tossWinner && calledBy && call && (
                    <button
                        onClick={handleCoinFlip}
                        className={styles.flipButton}
                        disabled={isFlipping}
                    >
                        {isFlipping ? 'Flipping...' : 'Flip Coin'}
                    </button>
                )}
            </div>

            {tossWinner && (
                <div className={styles.winnerSection}>
                    <div className={`${styles.winnerCard} ${tossWinner === 'A' ? styles.teamA : styles.teamB}`}>
                        <span className={styles.winnerEmoji}>🎉</span>
                        <h3 className={styles.winnerTitle}>Toss Winner</h3>
                        <span className={styles.winnerName}>
                            {tossWinner === 'A' ? teamA.captain.name : teamB.captain.name}
                        </span>
                        <span className={styles.winnerTeam}>Team {tossWinner}</span>
                    </div>

                    {!decision && (
                        <div className={styles.decisionSection}>
                            <h3 className={styles.sectionTitle}>Choose to:</h3>
                            <div className={styles.decisionButtons}>
                                <button
                                    className={`${styles.decisionBtn} ${styles.batBtn}`}
                                    onClick={() => handleDecision('bat')}
                                >
                                    <span className={styles.decisionIcon}>🏏</span>
                                    <span>Bat First</span>
                                </button>
                                <button
                                    className={`${styles.decisionBtn} ${styles.bowlBtn}`}
                                    onClick={() => handleDecision('bowl')}
                                >
                                    <span className={styles.decisionIcon}>🎯</span>
                                    <span>Bowl First</span>
                                </button>
                            </div>
                        </div>
                    )}

                    {decision && (
                        <div className={styles.decisionResult}>
                            <p className={styles.decisionText}>
                                <strong>{tossWinner === 'A' ? teamA.captain.name : teamB.captain.name}</strong> chose to{' '}
                                <span className={decision === 'bat' ? styles.batText : styles.bowlText}>
                                    {decision === 'bat' ? '🏏 BAT' : '🎯 BOWL'}
                                </span>{' '}
                                first
                            </p>
                        </div>
                    )}
                </div>
            )}

            <div className={styles.actions}>
                <button onClick={onBack} className={styles.backButton} disabled={tossWinner !== null}>
                    ← Back
                </button>
                {decision && (
                    <button onClick={handleProceed} className={styles.proceedButton}>
                        View Final Teams →
                    </button>
                )}
            </div>
        </div>
    );
};

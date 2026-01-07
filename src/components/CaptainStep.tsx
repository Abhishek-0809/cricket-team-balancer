import React, { useState, useCallback } from 'react';
import type { Player } from '../types';
import styles from './CaptainStep.module.css';

interface CaptainStepProps {
    players: Player[];
    onCaptainsSelected: (captainA: Player, captainB: Player) => void;
    onBack: () => void;
}

export const CaptainStep: React.FC<CaptainStepProps> = ({
    players,
    onCaptainsSelected,
    onBack
}) => {
    const [captainA, setCaptainA] = useState<Player | null>(null);
    const [captainB, setCaptainB] = useState<Player | null>(null);

    const canProceed = captainA !== null && captainB !== null;

    const handlePlayerClick = useCallback((player: Player) => {
        if (captainA?.id === player.id) {
            setCaptainA(null);
        } else if (captainB?.id === player.id) {
            setCaptainB(null);
        } else if (!captainA) {
            setCaptainA(player);
        } else if (!captainB) {
            setCaptainB(player);
        }
    }, [captainA, captainB]);

    const handleProceed = useCallback(() => {
        if (captainA && captainB) {
            onCaptainsSelected(captainA, captainB);
        }
    }, [captainA, captainB, onCaptainsSelected]);

    return (
        <div className={styles.container}>
            <div className={styles.header}>
                <h2 className={styles.title}>Select Captains</h2>
                <p className={styles.subtitle}>
                    Choose two captains who will lead the teams
                </p>
            </div>

            <div className={styles.captainSelection}>
                <div className={`${styles.captainSlot} ${styles.teamA} ${captainA ? styles.filled : ''}`}>
                    <div className={styles.slotHeader}>
                        <span className={styles.teamLabel}>Team A Captain</span>
                        {captainA && (
                            <button
                                onClick={() => setCaptainA(null)}
                                className={styles.clearBtn}
                            >
                                ✗
                            </button>
                        )}
                    </div>
                    <div className={styles.slotContent}>
                        {captainA ? (
                            <div className={styles.captainCard}>
                                <span className={styles.captainEmoji}>👑</span>
                                <span className={styles.captainName}>{captainA.name}</span>
                            </div>
                        ) : (
                            <div className={styles.emptySlot}>
                                <span>Select first captain</span>
                            </div>
                        )}
                    </div>
                </div>

                <div className={styles.vsIndicator}>
                    <span>VS</span>
                </div>

                <div className={`${styles.captainSlot} ${styles.teamB} ${captainB ? styles.filled : ''}`}>
                    <div className={styles.slotHeader}>
                        <span className={styles.teamLabel}>Team B Captain</span>
                        {captainB && (
                            <button
                                onClick={() => setCaptainB(null)}
                                className={styles.clearBtn}
                            >
                                ✗
                            </button>
                        )}
                    </div>
                    <div className={styles.slotContent}>
                        {captainB ? (
                            <div className={styles.captainCard}>
                                <span className={styles.captainEmoji}>👑</span>
                                <span className={styles.captainName}>{captainB.name}</span>
                            </div>
                        ) : (
                            <div className={styles.emptySlot}>
                                <span>Select second captain</span>
                            </div>
                        )}
                    </div>
                </div>
            </div>

            <div className={styles.playersSection}>
                <h3 className={styles.sectionTitle}>Select from Players</h3>
                <div className={styles.playerGrid}>
                    {players.map((player) => {
                        const isSelectedA = captainA?.id === player.id;
                        const isSelectedB = captainB?.id === player.id;
                        const isSelected = isSelectedA || isSelectedB;

                        return (
                            <button
                                key={player.id}
                                className={`${styles.playerChip} 
                  ${isSelectedA ? styles.selectedA : ''} 
                  ${isSelectedB ? styles.selectedB : ''}`}
                                onClick={() => handlePlayerClick(player)}
                            >
                                {isSelected && <span className={styles.crownIcon}>👑</span>}
                                {player.name}
                            </button>
                        );
                    })}
                </div>
            </div>

            <div className={styles.actions}>
                <button onClick={onBack} className={styles.backButton}>
                    ← Back
                </button>
                <button
                    onClick={handleProceed}
                    className={styles.proceedButton}
                    disabled={!canProceed}
                >
                    {canProceed ? 'Proceed to Toss →' : 'Select both captains'}
                </button>
            </div>
        </div>
    );
};

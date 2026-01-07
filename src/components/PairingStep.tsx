import React, { useState, useCallback, useMemo } from 'react';
import { type Player, type PlayerPair, generateId } from '../types';
import styles from './PairingStep.module.css';

interface PairingStepProps {
    players: Player[];
    captainA: Player;
    captainB: Player;
    onPairsCreated: (pairs: PlayerPair[]) => void;
    onBack: () => void;
}

export const PairingStep: React.FC<PairingStepProps> = ({
    players,
    captainA,
    captainB,
    onPairsCreated,
    onBack
}) => {
    // Filter out captains - they're already "paired" as team leaders
    const nonCaptainPlayers = useMemo(() => {
        const captainIds = new Set([captainA.id, captainB.id]);
        return players.filter(p => !captainIds.has(p.id));
    }, [players, captainA, captainB]);

    const [pairs, setPairs] = useState<PlayerPair[]>([]);
    const [selectedPlayer, setSelectedPlayer] = useState<Player | null>(null);

    const pairedPlayerIds = new Set(
        pairs.flatMap(p => [p.player1.id, p.player2.id])
    );
    const unpairedPlayers = nonCaptainPlayers.filter(p => !pairedPlayerIds.has(p.id));
    const requiredPairs = nonCaptainPlayers.length / 2;
    const canProceed = pairs.length === requiredPairs;

    const handlePlayerClick = useCallback((player: Player) => {
        if (pairedPlayerIds.has(player.id)) return;

        if (!selectedPlayer) {
            setSelectedPlayer(player);
        } else if (selectedPlayer.id === player.id) {
            setSelectedPlayer(null);
        } else {
            // Create pair with random chit assignment
            const randomOrder = Math.random() > 0.5;
            const newPair: PlayerPair = {
                id: generateId(),
                player1: selectedPlayer,
                player2: player,
                chit1Player: randomOrder ? selectedPlayer : player,
                chit2Player: randomOrder ? player : selectedPlayer,
                resolved: false
            };
            setPairs(prev => [...prev, newPair]);
            setSelectedPlayer(null);
        }
    }, [selectedPlayer, pairedPlayerIds]);

    const handleRemovePair = useCallback((pairId: string) => {
        setPairs(prev => prev.filter(p => p.id !== pairId));
    }, []);

    const handleProceed = useCallback(() => {
        if (canProceed) {
            onPairsCreated(pairs);
        }
    }, [canProceed, pairs, onPairsCreated]);

    return (
        <div className={styles.container}>
            <div className={styles.header}>
                <h2 className={styles.title}>Create Player Pairs</h2>
                <p className={styles.subtitle}>
                    Pair players of <strong>similar strength</strong>. Each pair will produce two chits.
                </p>
            </div>

            {/* Show captains info banner */}
            <div className={styles.captainsBanner}>
                <span className={styles.captainsBannerIcon}>👑</span>
                <span className={styles.captainsBannerText}>
                    Captains <strong>{captainA.name}</strong> (Team A) and <strong>{captainB.name}</strong> (Team B) are already assigned
                </span>
            </div>

            <div className={styles.progress}>
                <div className={styles.progressBar}>
                    <div
                        className={styles.progressFill}
                        style={{ width: `${(pairs.length / requiredPairs) * 100}%` }}
                    />
                </div>
                <span className={styles.progressText}>
                    {pairs.length} / {requiredPairs} pairs created
                </span>
            </div>

            <div className={styles.mainContent}>
                <div className={styles.playersSection}>
                    <h3 className={styles.sectionTitle}>
                        Available Players ({unpairedPlayers.length})
                    </h3>
                    <p className={styles.instruction}>
                        {!selectedPlayer
                            ? 'Click a player to start pairing'
                            : `Now select a partner for ${selectedPlayer.name}`}
                    </p>
                    <div className={styles.playerGrid}>
                        {nonCaptainPlayers.map((player) => {
                            const isPaired = pairedPlayerIds.has(player.id);
                            const isSelected = selectedPlayer?.id === player.id;

                            return (
                                <button
                                    key={player.id}
                                    className={`${styles.playerChip} 
                    ${isPaired ? styles.paired : ''} 
                    ${isSelected ? styles.selected : ''}`}
                                    onClick={() => handlePlayerClick(player)}
                                    disabled={isPaired}
                                >
                                    {player.name}
                                    {isSelected && <span className={styles.selectedIndicator}>✓</span>}
                                </button>
                            );
                        })}
                    </div>
                </div>

                <div className={styles.pairsSection}>
                    <h3 className={styles.sectionTitle}>Created Pairs</h3>
                    {pairs.length === 0 ? (
                        <div className={styles.emptyPairs}>
                            <span className={styles.emptyIcon}>🤝</span>
                            <p>No pairs created yet</p>
                        </div>
                    ) : (
                        <div className={styles.pairsList}>
                            {pairs.map((pair, index) => (
                                <div key={pair.id} className={styles.pairCard}>
                                    <span className={styles.pairNumber}>{index + 1}</span>
                                    <div className={styles.pairPlayers}>
                                        <span className={styles.pairPlayerName}>{pair.player1.name}</span>
                                        <span className={styles.pairSeparator}>↔</span>
                                        <span className={styles.pairPlayerName}>{pair.player2.name}</span>
                                    </div>
                                    <button
                                        onClick={() => handleRemovePair(pair.id)}
                                        className={styles.removePairBtn}
                                        title="Remove pair"
                                    >
                                        ✗
                                    </button>
                                </div>
                            ))}
                        </div>
                    )}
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
                    {canProceed ? 'Proceed to Toss →' : `${requiredPairs - pairs.length} pairs remaining`}
                </button>
            </div>
        </div>
    );
};

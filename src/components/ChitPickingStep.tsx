import React, { useState, useCallback } from 'react';
import type { Player, PlayerPair, Team } from '../types';
import styles from './ChitPickingStep.module.css';

interface ChitPickingStepProps {
    pairs: PlayerPair[];
    captainA: Player;
    captainB: Player;
    firstPicker: 'A' | 'B';
    onPickingComplete: (teamA: Team, teamB: Team) => void;
    onBack: () => void;
}

export const ChitPickingStep: React.FC<ChitPickingStepProps> = ({
    pairs: initialPairs,
    captainA,
    captainB,
    firstPicker,
    onPickingComplete,
    onBack
}) => {
    const [pairs, setPairs] = useState<PlayerPair[]>(initialPairs);
    const [currentTurn, setCurrentTurn] = useState<'A' | 'B'>(firstPicker);
    const [teamAPlayers, setTeamAPlayers] = useState<Player[]>([captainA]);
    const [teamBPlayers, setTeamBPlayers] = useState<Player[]>([captainB]);
    const [flippingPair, setFlippingPair] = useState<string | null>(null);
    const [lastPick, setLastPick] = useState<{
        pairId: string;
        chitNumber: 1 | 2;
        pickedPlayer: Player;
        otherPlayer: Player;
        picker: 'A' | 'B';
    } | null>(null);

    const unresolvedPairs = pairs.filter(p => !p.resolved);
    const isComplete = unresolvedPairs.length === 0;

    const handleChitPick = useCallback((pairId: string, chitNumber: 1 | 2) => {
        const pair = pairs.find(p => p.id === pairId);
        if (!pair || pair.resolved || flippingPair) return;

        setFlippingPair(pairId);

        // Simulate flip animation
        setTimeout(() => {
            const pickedPlayer = chitNumber === 1 ? pair.chit1Player : pair.chit2Player;
            const otherPlayer = chitNumber === 1 ? pair.chit2Player : pair.chit1Player;

            // Update pair as resolved
            setPairs(prev => prev.map(p =>
                p.id === pairId
                    ? { ...p, resolved: true, pickedChit: chitNumber, pickedByCaptain: currentTurn }
                    : p
            ));

            // Assign players to teams
            if (currentTurn === 'A') {
                setTeamAPlayers(prev => [...prev, pickedPlayer]);
                setTeamBPlayers(prev => [...prev, otherPlayer]);
            } else {
                setTeamBPlayers(prev => [...prev, pickedPlayer]);
                setTeamAPlayers(prev => [...prev, otherPlayer]);
            }

            setLastPick({
                pairId,
                chitNumber,
                pickedPlayer,
                otherPlayer,
                picker: currentTurn
            });

            // Switch turn
            setCurrentTurn(prev => prev === 'A' ? 'B' : 'A');
            setFlippingPair(null);
        }, 800);
    }, [pairs, currentTurn, flippingPair]);

    const handleComplete = useCallback(() => {
        onPickingComplete(
            { captain: captainA, players: teamAPlayers },
            { captain: captainB, players: teamBPlayers }
        );
    }, [onPickingComplete, captainA, captainB, teamAPlayers, teamBPlayers]);

    return (
        <div className={styles.container}>
            <div className={styles.header}>
                <h2 className={styles.title}>Pick Your Players</h2>
                <p className={styles.subtitle}>
                    Each pair has two face-down chits. Pick wisely!
                </p>
            </div>

            <div className={styles.turnIndicator}>
                <div className={`${styles.turnCard} ${currentTurn === 'A' ? styles.active : ''} ${styles.teamA}`}>
                    <span className={styles.turnEmoji}>{currentTurn === 'A' ? '👆' : '⏳'}</span>
                    <span className={styles.turnCaptain}>{captainA.name}</span>
                    <span className={styles.turnLabel}>Team A</span>
                </div>
                <div className={styles.turnVs}>
                    {isComplete ? '✅' : 'VS'}
                </div>
                <div className={`${styles.turnCard} ${currentTurn === 'B' ? styles.active : ''} ${styles.teamB}`}>
                    <span className={styles.turnEmoji}>{currentTurn === 'B' ? '👆' : '⏳'}</span>
                    <span className={styles.turnCaptain}>{captainB.name}</span>
                    <span className={styles.turnLabel}>Team B</span>
                </div>
            </div>

            {lastPick && !isComplete && (
                <div className={styles.lastPickBanner}>
                    <span className={styles.lastPickText}>
                        <strong>{lastPick.picker === 'A' ? captainA.name : captainB.name}</strong> picked{' '}
                        <span className={styles.pickedName}>{lastPick.pickedPlayer.name}</span>
                        {' → '}
                        <span className={styles.otherName}>{lastPick.otherPlayer.name}</span> goes to other team
                    </span>
                </div>
            )}

            <div className={styles.mainContent}>
                <div className={styles.pairsArea}>
                    <h3 className={styles.sectionTitle}>
                        {isComplete ? 'All Pairs Resolved!' : `Remaining Pairs (${unresolvedPairs.length})`}
                    </h3>
                    <div className={styles.pairsGrid}>
                        {pairs.map((pair) => (
                            <div
                                key={pair.id}
                                className={`${styles.pairCard} ${pair.resolved ? styles.resolved : ''}`}
                            >
                                <div className={styles.pairHeader}>
                                    <span className={styles.pairLabel}>
                                        {pair.player1.name} ↔ {pair.player2.name}
                                    </span>
                                </div>
                                <div className={styles.chitsContainer}>
                                    {[1, 2].map((num) => {
                                        const chitNum = num as 1 | 2;
                                        const isFlipping = flippingPair === pair.id;
                                        const isRevealed = pair.resolved;
                                        const wasPickedChit = pair.pickedChit === chitNum;
                                        const revealedPlayer = chitNum === 1 ? pair.chit1Player : pair.chit2Player;

                                        return (
                                            <button
                                                key={chitNum}
                                                className={`${styles.chit} 
                          ${isFlipping ? styles.flipping : ''} 
                          ${isRevealed ? styles.revealed : ''} 
                          ${wasPickedChit ? styles.picked : ''}`}
                                                onClick={() => !pair.resolved && handleChitPick(pair.id, chitNum)}
                                                disabled={pair.resolved || flippingPair !== null}
                                            >
                                                <div className={styles.chitInner}>
                                                    <div className={styles.chitFront}>
                                                        <span className={styles.chitIcon}>🎴</span>
                                                        <span className={styles.chitLabel}>Chit {chitNum}</span>
                                                    </div>
                                                    <div className={styles.chitBack}>
                                                        <span className={styles.revealedName}>
                                                            {revealedPlayer.name}
                                                        </span>
                                                        {wasPickedChit && (
                                                            <span className={`${styles.assignedTeam} ${pair.pickedByCaptain === 'A' ? styles.teamA : styles.teamB}`}>
                                                                Team {pair.pickedByCaptain}
                                                            </span>
                                                        )}
                                                        {!wasPickedChit && isRevealed && (
                                                            <span className={`${styles.assignedTeam} ${pair.pickedByCaptain === 'A' ? styles.teamB : styles.teamA}`}>
                                                                Team {pair.pickedByCaptain === 'A' ? 'B' : 'A'}
                                                            </span>
                                                        )}
                                                    </div>
                                                </div>
                                            </button>
                                        );
                                    })}
                                </div>
                            </div>
                        ))}
                    </div>
                </div>

                <div className={styles.teamsPreview}>
                    <div className={`${styles.teamPreviewCard} ${styles.teamA}`}>
                        <h4 className={styles.teamPreviewTitle}>
                            <span className={styles.teamCrown}>👑</span> Team A
                        </h4>
                        <ul className={styles.teamPlayerList}>
                            {teamAPlayers.map((p, i) => (
                                <li key={p.id} className={styles.teamPlayer}>
                                    {i === 0 && <span className={styles.captainBadge}>C</span>}
                                    {p.name}
                                </li>
                            ))}
                        </ul>
                        <div className={styles.teamCount}>{teamAPlayers.length} players</div>
                    </div>
                    <div className={`${styles.teamPreviewCard} ${styles.teamB}`}>
                        <h4 className={styles.teamPreviewTitle}>
                            <span className={styles.teamCrown}>👑</span> Team B
                        </h4>
                        <ul className={styles.teamPlayerList}>
                            {teamBPlayers.map((p, i) => (
                                <li key={p.id} className={styles.teamPlayer}>
                                    {i === 0 && <span className={styles.captainBadge}>C</span>}
                                    {p.name}
                                </li>
                            ))}
                        </ul>
                        <div className={styles.teamCount}>{teamBPlayers.length} players</div>
                    </div>
                </div>
            </div>

            <div className={styles.actions}>
                <button onClick={onBack} className={styles.backButton} disabled={pairs.some(p => p.resolved)}>
                    ← Back
                </button>
                {isComplete && (
                    <button onClick={handleComplete} className={styles.proceedButton}>
                        Final Toss →
                    </button>
                )}
            </div>
        </div>
    );
};

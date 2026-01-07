import React, { useCallback, useEffect, useState } from 'react';
import type { Team } from '../types';
import styles from './ResultsStep.module.css';

interface ResultsStepProps {
    teamA: Team;
    teamB: Team;
    tossWinner: 'A' | 'B';
    battingTeam: 'A' | 'B';
    onRestart: () => void;
}

export const ResultsStep: React.FC<ResultsStepProps> = ({
    teamA,
    teamB,
    tossWinner,
    battingTeam,
    onRestart
}) => {
    const [copied, setCopied] = useState(false);
    const [showConfetti, setShowConfetti] = useState(true);

    useEffect(() => {
        const timer = setTimeout(() => setShowConfetti(false), 5000);
        return () => clearTimeout(timer);
    }, []);

    const handleCopyTeams = useCallback(() => {
        const teamAText = `🏏 TEAM A (Captain: ${teamA.captain.name})\n${teamA.players.map(p => `  - ${p.name}`).join('\n')}`;
        const teamBText = `🏏 TEAM B (Captain: ${teamB.captain.name})\n${teamB.players.map(p => `  - ${p.name}`).join('\n')}`;
        const tossText = `\n🪙 Toss: ${tossWinner === 'A' ? teamA.captain.name : teamB.captain.name} won`;
        const decisionText = `🎯 ${battingTeam === 'A' ? 'Team A' : 'Team B'} batting first`;

        const fullText = `${teamAText}\n\n${teamBText}\n${tossText}\n${decisionText}`;

        navigator.clipboard.writeText(fullText).then(() => {
            setCopied(true);
            setTimeout(() => setCopied(false), 2000);
        });
    }, [teamA, teamB, tossWinner, battingTeam]);

    const bowlingTeam = battingTeam === 'A' ? 'B' : 'A';

    return (
        <div className={styles.container}>
            {showConfetti && (
                <div className={styles.confettiContainer}>
                    {Array.from({ length: 50 }).map((_, i) => (
                        <div
                            key={i}
                            className={styles.confetti}
                            style={{
                                left: `${Math.random() * 100}%`,
                                animationDelay: `${Math.random() * 2}s`,
                                backgroundColor: ['#10b981', '#6366f1', '#f59e0b', '#3b82f6', '#f43f5e'][Math.floor(Math.random() * 5)]
                            }}
                        />
                    ))}
                </div>
            )}

            <div className={styles.header}>
                <span className={styles.celebrationEmoji}>🎊</span>
                <h2 className={styles.title}>Teams Are Ready!</h2>
                <p className={styles.subtitle}>
                    Let the match begin! 🏏
                </p>
            </div>

            <div className={styles.matchInfo}>
                <div className={`${styles.matchBadge} ${battingTeam === 'A' ? styles.batting : styles.bowling}`}>
                    <span className={styles.matchIcon}>{battingTeam === 'A' ? '🏏' : '🎯'}</span>
                    <span>Team A {battingTeam === 'A' ? 'Batting' : 'Bowling'}</span>
                </div>
                <span className={styles.vsText}>VS</span>
                <div className={`${styles.matchBadge} ${battingTeam === 'B' ? styles.batting : styles.bowling}`}>
                    <span className={styles.matchIcon}>{battingTeam === 'B' ? '🏏' : '🎯'}</span>
                    <span>Team B {battingTeam === 'B' ? 'Batting' : 'Bowling'}</span>
                </div>
            </div>

            <div className={styles.teamsContainer}>
                <div className={`${styles.teamCard} ${styles.teamA}`}>
                    <div className={styles.teamHeader}>
                        <span className={styles.teamEmoji}>🔵</span>
                        <h3 className={styles.teamName}>Team A</h3>
                        {battingTeam === 'A' && <span className={styles.battingBadge}>🏏 Batting</span>}
                        {bowlingTeam === 'A' && <span className={styles.bowlingBadge}>🎯 Bowling</span>}
                    </div>

                    <div className={styles.captainRow}>
                        <span className={styles.captainCrown}>👑</span>
                        <span className={styles.captainName}>{teamA.captain.name}</span>
                        <span className={styles.captainLabel}>Captain</span>
                    </div>

                    <ul className={styles.playerList}>
                        {teamA.players.filter(p => p.id !== teamA.captain.id).map((player) => (
                            <li key={player.id} className={styles.playerItem}>
                                <span className={styles.playerBullet}>•</span>
                                {player.name}
                            </li>
                        ))}
                    </ul>

                    <div className={styles.teamFooter}>
                        <span className={styles.playerCount}>{teamA.players.length} Players</span>
                    </div>
                </div>

                <div className={`${styles.teamCard} ${styles.teamB}`}>
                    <div className={styles.teamHeader}>
                        <span className={styles.teamEmoji}>🔴</span>
                        <h3 className={styles.teamName}>Team B</h3>
                        {battingTeam === 'B' && <span className={styles.battingBadge}>🏏 Batting</span>}
                        {bowlingTeam === 'B' && <span className={styles.bowlingBadge}>🎯 Bowling</span>}
                    </div>

                    <div className={styles.captainRow}>
                        <span className={styles.captainCrown}>👑</span>
                        <span className={styles.captainName}>{teamB.captain.name}</span>
                        <span className={styles.captainLabel}>Captain</span>
                    </div>

                    <ul className={styles.playerList}>
                        {teamB.players.filter(p => p.id !== teamB.captain.id).map((player) => (
                            <li key={player.id} className={styles.playerItem}>
                                <span className={styles.playerBullet}>•</span>
                                {player.name}
                            </li>
                        ))}
                    </ul>

                    <div className={styles.teamFooter}>
                        <span className={styles.playerCount}>{teamB.players.length} Players</span>
                    </div>
                </div>
            </div>

            <div className={styles.tossSummary}>
                <span className={styles.tossIcon}>🪙</span>
                <span className={styles.tossText}>
                    <strong>{tossWinner === 'A' ? teamA.captain.name : teamB.captain.name}</strong> won the toss and chose to{' '}
                    <strong>{battingTeam === tossWinner ? 'bat' : 'bowl'}</strong> first
                </span>
            </div>

            <div className={styles.actions}>
                <button onClick={handleCopyTeams} className={styles.copyButton}>
                    {copied ? '✓ Copied!' : '📋 Copy Teams'}
                </button>
                <button onClick={onRestart} className={styles.restartButton}>
                    🔄 New Match
                </button>
            </div>
        </div>
    );
};

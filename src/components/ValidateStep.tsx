import React, { useState, useCallback } from 'react';
import { type Player, generateId } from '../types';
import styles from './ValidateStep.module.css';

interface ValidateStepProps {
    players: Player[];
    onValidated: (players: Player[]) => void;
    onBack: () => void;
}

export const ValidateStep: React.FC<ValidateStepProps> = ({
    players,
    onValidated,
    onBack
}) => {
    const [editablePlayers, setEditablePlayers] = useState<Player[]>(players);
    const [editingId, setEditingId] = useState<string | null>(null);
    const [editValue, setEditValue] = useState('');
    const [error, setError] = useState<string | null>(null);

    const duplicates = editablePlayers.filter((p, i) =>
        editablePlayers.findIndex(x => x.name === p.name) !== i
    );
    const hasDuplicates = duplicates.length > 0;
    const isOddCount = editablePlayers.length % 2 !== 0;
    const isTooFew = editablePlayers.length < 4;

    const canProceed = !hasDuplicates && !isOddCount && !isTooFew;

    const handleEdit = useCallback((player: Player) => {
        setEditingId(player.id);
        setEditValue(player.name);
        setError(null);
    }, []);

    const handleSaveEdit = useCallback(() => {
        if (!editingId) return;

        const newName = editValue.trim().toUpperCase();
        if (!newName) {
            setError('Name cannot be empty');
            return;
        }

        const exists = editablePlayers.some(p => p.id !== editingId && p.name === newName);
        if (exists) {
            setError('This name already exists');
            return;
        }

        setEditablePlayers(prev =>
            prev.map(p => p.id === editingId ? { ...p, name: newName } : p)
        );
        setEditingId(null);
        setEditValue('');
        setError(null);
    }, [editingId, editValue, editablePlayers]);

    const handleCancelEdit = useCallback(() => {
        setEditingId(null);
        setEditValue('');
        setError(null);
    }, []);

    const handleRemove = useCallback((playerId: string) => {
        setEditablePlayers(prev => prev.filter(p => p.id !== playerId));
    }, []);

    const handleAddPlayer = useCallback(() => {
        const newPlayer: Player = {
            id: generateId(),
            name: `PLAYER ${editablePlayers.length + 1}`
        };
        setEditablePlayers(prev => [...prev, newPlayer]);
        handleEdit(newPlayer);
    }, [editablePlayers.length, handleEdit]);

    const handleProceed = useCallback(() => {
        if (canProceed) {
            onValidated(editablePlayers);
        }
    }, [canProceed, editablePlayers, onValidated]);

    return (
        <div className={styles.container}>
            <div className={styles.header}>
                <h2 className={styles.title}>Validate Players</h2>
                <p className={styles.subtitle}>
                    Review and edit player names. Total: <strong>{editablePlayers.length}</strong> players
                </p>
            </div>

            <div className={styles.stats}>
                <div className={`${styles.stat} ${canProceed ? styles.statSuccess : ''}`}>
                    <span className={styles.statValue}>{editablePlayers.length}</span>
                    <span className={styles.statLabel}>Total Players</span>
                </div>
                <div className={`${styles.stat} ${!hasDuplicates ? styles.statSuccess : styles.statError}`}>
                    <span className={styles.statValue}>{duplicates.length}</span>
                    <span className={styles.statLabel}>Duplicates</span>
                </div>
                <div className={`${styles.stat} ${editablePlayers.length >= 4 && editablePlayers.length % 2 === 0 ? styles.statSuccess : styles.statError}`}>
                    <span className={styles.statValue}>{editablePlayers.length % 2 === 0 ? '✓' : '✗'}</span>
                    <span className={styles.statLabel}>Even Count</span>
                </div>
            </div>

            {(hasDuplicates || isOddCount || isTooFew) && (
                <div className={styles.warnings}>
                    {hasDuplicates && (
                        <div className={styles.warning}>
                            ⚠️ Duplicate names found: {duplicates.map(d => d.name).join(', ')}
                        </div>
                    )}
                    {isOddCount && (
                        <div className={styles.warning}>
                            ⚠️ Total players must be even. Add or remove one player.
                        </div>
                    )}
                    {isTooFew && (
                        <div className={styles.warning}>
                            ⚠️ Minimum 4 players required.
                        </div>
                    )}
                </div>
            )}

            <div className={styles.playerList}>
                {editablePlayers.map((player, index) => (
                    <div
                        key={player.id}
                        className={`${styles.playerCard} ${duplicates.some(d => d.name === player.name) ? styles.duplicate : ''}`}
                    >
                        <span className={styles.playerNumber}>{index + 1}</span>

                        {editingId === player.id ? (
                            <div className={styles.editForm}>
                                <input
                                    type="text"
                                    value={editValue}
                                    onChange={(e) => setEditValue(e.target.value)}
                                    onKeyDown={(e) => {
                                        if (e.key === 'Enter') handleSaveEdit();
                                        if (e.key === 'Escape') handleCancelEdit();
                                    }}
                                    className={styles.editInput}
                                    autoFocus
                                />
                                {error && <span className={styles.editError}>{error}</span>}
                                <div className={styles.editActions}>
                                    <button onClick={handleSaveEdit} className={styles.saveBtn}>✓</button>
                                    <button onClick={handleCancelEdit} className={styles.cancelBtn}>✗</button>
                                </div>
                            </div>
                        ) : (
                            <>
                                <span className={styles.playerName}>{player.name}</span>
                                <div className={styles.playerActions}>
                                    <button
                                        onClick={() => handleEdit(player)}
                                        className={styles.editBtn}
                                        title="Edit"
                                    >
                                        ✏️
                                    </button>
                                    <button
                                        onClick={() => handleRemove(player.id)}
                                        className={styles.removeBtn}
                                        title="Remove"
                                    >
                                        🗑️
                                    </button>
                                </div>
                            </>
                        )}
                    </div>
                ))}
            </div>

            <button onClick={handleAddPlayer} className={styles.addButton}>
                + Add Player
            </button>

            <div className={styles.actions}>
                <button onClick={onBack} className={styles.backButton}>
                    ← Back
                </button>
                <button
                    onClick={handleProceed}
                    className={styles.proceedButton}
                    disabled={!canProceed}
                >
                    Continue to Pairing →
                </button>
            </div>
        </div>
    );
};

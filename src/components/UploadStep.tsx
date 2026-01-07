import React, { useCallback } from 'react';
import { type Player, generateId } from '../types';
import styles from './UploadStep.module.css';

interface UploadStepProps {
    onPlayersLoaded: (players: Player[]) => void;
}

export const UploadStep: React.FC<UploadStepProps> = ({ onPlayersLoaded }) => {
    const handleFileChange = useCallback((event: React.ChangeEvent<HTMLInputElement>) => {
        const file = event.target.files?.[0];
        if (!file) return;

        const reader = new FileReader();
        reader.onload = (e) => {
            const text = e.target?.result as string;
            const lines = text.split(/\r?\n/);

            const players: Player[] = [];
            const seenNames = new Set<string>();

            for (const line of lines) {
                const name = line.trim().toUpperCase();
                if (name && !seenNames.has(name)) {
                    seenNames.add(name);
                    players.push({
                        id: generateId(),
                        name: name
                    });
                }
            }

            onPlayersLoaded(players);
        };
        reader.readAsText(file);
    }, [onPlayersLoaded]);

    const handleDragOver = useCallback((e: React.DragEvent) => {
        e.preventDefault();
        e.stopPropagation();
    }, []);

    const handleDrop = useCallback((e: React.DragEvent) => {
        e.preventDefault();
        e.stopPropagation();

        const file = e.dataTransfer.files[0];
        if (file && file.name.endsWith('.csv')) {
            const reader = new FileReader();
            reader.onload = (event) => {
                const text = event.target?.result as string;
                const lines = text.split(/\r?\n/);

                const players: Player[] = [];
                const seenNames = new Set<string>();

                for (const line of lines) {
                    const name = line.trim().toUpperCase();
                    if (name && !seenNames.has(name)) {
                        seenNames.add(name);
                        players.push({
                            id: generateId(),
                            name: name
                        });
                    }
                }

                onPlayersLoaded(players);
            };
            reader.readAsText(file);
        }
    }, [onPlayersLoaded]);

    return (
        <div className={styles.container}>
            <div className={styles.header}>
                <div className={styles.iconWrapper}>
                    <span className={styles.icon}>📋</span>
                </div>
                <h2 className={styles.title}>Upload Player List</h2>
                <p className={styles.subtitle}>
                    Upload a CSV file with player names (one per line)
                </p>
            </div>

            <label
                className={styles.dropzone}
                onDragOver={handleDragOver}
                onDrop={handleDrop}
            >
                <input
                    type="file"
                    accept=".csv"
                    onChange={handleFileChange}
                    id="csv-upload"
                />
                <div className={styles.dropzoneContent}>
                    <div className={styles.uploadIcon}>
                        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                            <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
                            <polyline points="17 8 12 3 7 8" />
                            <line x1="12" y1="3" x2="12" y2="15" />
                        </svg>
                    </div>
                    <span className={styles.dropzoneText}>
                        Drag & drop your CSV file here
                    </span>
                    <span className={styles.dropzoneSubtext}>
                        or click to browse
                    </span>
                </div>
            </label>

            <div className={styles.requirements}>
                <h4>Requirements:</h4>
                <ul>
                    <li>✓ One player name per line</li>
                    <li>✓ Minimum 4 players</li>
                    <li>✓ Even number of players</li>
                    <li>✓ No duplicate names</li>
                </ul>
            </div>

            <div className={styles.example}>
                <h4>Example CSV Format:</h4>
                <pre>
                    {`Rohit
Virat
Dhoni
Sachin
Dravid
Gambhir`}
                </pre>
            </div>
        </div>
    );
};

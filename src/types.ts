// Application Types

export type Step =
  | 'upload'
  | 'validate'
  | 'pairing'
  | 'captains'
  | 'first-pick-toss'
  | 'chit-picking'
  | 'final-toss'
  | 'results';

export interface Player {
  id: string;
  name: string;
}

export interface PlayerPair {
  id: string;
  player1: Player;
  player2: Player;
  chit1Player: Player; // Randomly assigned
  chit2Player: Player; // Randomly assigned
  resolved: boolean;
  pickedChit?: 1 | 2;
  pickedByCaptain?: 'A' | 'B';
}

export interface Team {
  captain: Player;
  players: Player[];
}

export interface GameState {
  step: Step;
  players: Player[];
  pairs: PlayerPair[];
  captainA: Player | null;
  captainB: Player | null;
  teamA: Team | null;
  teamB: Team | null;
  currentTurn: 'A' | 'B';
  firstPickWinner: 'A' | 'B' | null;
  finalTossWinner: 'A' | 'B' | null;
  battingTeam: 'A' | 'B' | null;
}

export const STEP_ORDER: Step[] = [
  'upload',
  'validate',
  'captains',      // Captains selected FIRST
  'pairing',       // Then pair the remaining players
  'first-pick-toss',
  'chit-picking',
  'final-toss',
  'results'
];

export const STEP_TITLES: Record<Step, string> = {
  'upload': 'Upload Players',
  'validate': 'Validate Players',
  'captains': 'Select Captains',
  'pairing': 'Create Pairs',
  'first-pick-toss': 'First Pick Toss',
  'chit-picking': 'Pick Chits',
  'final-toss': 'Final Toss',
  'results': 'Final Teams'
};

export const generateId = (): string => {
  return Math.random().toString(36).substring(2, 9);
};

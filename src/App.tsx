import { useState, useCallback, useEffect } from 'react';
import './App.css';
import {
  type Player,
  type PlayerPair,
  type Team,
  type GameState,
  STEP_ORDER,
  STEP_TITLES
} from './types';
import {
  UploadStep,
  ValidateStep,
  PairingStep,
  CaptainStep,
  TossStep,
  ChitPickingStep,
  FinalTossStep,
  ResultsStep,
  DinoGame
} from './components';


const STORAGE_KEY = 'cricket_team_maker_state';

const initialState: GameState = {
  step: 'upload',
  players: [],
  pairs: [],
  captainA: null,
  captainB: null,
  teamA: null,
  teamB: null,
  currentTurn: 'A',
  firstPickWinner: null,
  finalTossWinner: null,
  battingTeam: null
};

function App() {
  const [state, setState] = useState<GameState>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        return JSON.parse(saved);
      }
    } catch (e) {
      console.error('Failed to load saved state:', e);
    }
    return initialState;
  });

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch (e) {
      console.error('Failed to save state:', e);
    }
  }, [state]);

  const currentStepIndex = STEP_ORDER.indexOf(state.step);

  const handlePlayersLoaded = useCallback((players: Player[]) => {
    setState(prev => ({
      ...prev,
      players,
      step: 'validate'
    }));
  }, []);

  const handlePlayersValidated = useCallback((players: Player[]) => {
    setState(prev => ({
      ...prev,
      players,
      step: 'captains'  // Now go to captain selection first
    }));
  }, []);

  const handlePairsCreated = useCallback((pairs: PlayerPair[]) => {
    setState(prev => ({
      ...prev,
      pairs,
      step: 'first-pick-toss'  // Pairs done, go directly to toss
    }));
  }, []);

  const handleCaptainsSelected = useCallback((captainA: Player, captainB: Player) => {
    setState(prev => ({
      ...prev,
      captainA,
      captainB,
      step: 'pairing'  // After captains, go to pairing (with non-captains only)
    }));
  }, []);

  const handleFirstPickToss = useCallback((winner: 'A' | 'B') => {
    setState(prev => ({
      ...prev,
      firstPickWinner: winner,
      currentTurn: winner,
      step: 'chit-picking'
    }));
  }, []);

  const handlePickingComplete = useCallback((teamA: Team, teamB: Team) => {
    setState(prev => ({
      ...prev,
      teamA,
      teamB,
      step: 'final-toss'
    }));
  }, []);

  const handleFinalToss = useCallback((tossWinner: 'A' | 'B', battingTeam: 'A' | 'B') => {
    setState(prev => ({
      ...prev,
      finalTossWinner: tossWinner,
      battingTeam,
      step: 'results'
    }));
  }, []);

  const handleRestart = useCallback(() => {
    localStorage.removeItem(STORAGE_KEY);
    setState(initialState);
  }, []);

  const goBack = useCallback(() => {
    const prevIndex = currentStepIndex - 1;
    if (prevIndex >= 0) {
      setState(prev => ({
        ...prev,
        step: STEP_ORDER[prevIndex]
      }));
    }
  }, [currentStepIndex]);

  const renderStep = () => {
    switch (state.step) {
      case 'upload':
        return <UploadStep onPlayersLoaded={handlePlayersLoaded} />;

      case 'validate':
        return (
          <ValidateStep
            players={state.players}
            onValidated={handlePlayersValidated}
            onBack={goBack}
          />
        );

      case 'pairing':
        return state.captainA && state.captainB ? (
          <PairingStep
            players={state.players}
            captainA={state.captainA}
            captainB={state.captainB}
            onPairsCreated={handlePairsCreated}
            onBack={goBack}
          />
        ) : null;

      case 'captains':
        return (
          <CaptainStep
            players={state.players}
            onCaptainsSelected={handleCaptainsSelected}
            onBack={goBack}
          />
        );

      case 'first-pick-toss':
        return state.captainA && state.captainB ? (
          <TossStep
            captainA={state.captainA}
            captainB={state.captainB}
            title="First Pick Toss"
            description="Toss to decide who picks first"
            onTossComplete={handleFirstPickToss}
            onBack={goBack}
          />
        ) : null;

      case 'chit-picking':
        return state.captainA && state.captainB && state.firstPickWinner ? (
          <ChitPickingStep
            pairs={state.pairs}
            captainA={state.captainA}
            captainB={state.captainB}
            firstPicker={state.firstPickWinner}
            onPickingComplete={handlePickingComplete}
            onBack={goBack}
          />
        ) : null;

      case 'final-toss':
        return state.teamA && state.teamB ? (
          <FinalTossStep
            teamA={state.teamA}
            teamB={state.teamB}
            onComplete={handleFinalToss}
            onBack={goBack}
          />
        ) : null;

      case 'results':
        return state.teamA && state.teamB && state.finalTossWinner && state.battingTeam ? (
          <ResultsStep
            teamA={state.teamA}
            teamB={state.teamB}
            tossWinner={state.finalTossWinner}
            battingTeam={state.battingTeam}
            onRestart={handleRestart}
          />
        ) : null;

      default:
        return null;
    }
  };

  return (
    <div className="app">
      <header className="header">
        <div className="headerContent">
          <div className="logo">
            <span className="logoIcon">🏏</span>
            <span className="logoText">Cricket Team Maker</span>
          </div>

          <nav className="stepper">
            {STEP_ORDER.map((step, index) => (
              <div
                key={step}
                className={`stepItem ${index === currentStepIndex ? 'active' : ''}`}
              >
                <div
                  className={`stepDot ${index < currentStepIndex ? 'completed' :
                    index === currentStepIndex ? 'active' : ''
                    }`}
                />
                <span className="stepLabel">{STEP_TITLES[step]}</span>
                {index < STEP_ORDER.length - 1 && (
                  <div className={`stepLine ${index < currentStepIndex ? 'completed' : ''}`} />
                )}
              </div>
            ))}
          </nav>
        </div>
      </header>

      <main className="main">
        <div className="mainContent">
          {renderStep()}
        </div>
      </main>

      <footer className="footer">
        <p className="footerText">
          🏏 Fair teams, great matches • Built for turf cricket lovers
        </p>
      </footer>
      <DinoGame />
    </div>

  );
}

export default App;

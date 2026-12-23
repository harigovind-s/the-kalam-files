import React from 'react';
import { GameProvider, useGame } from './context/GameContext';
import { DustParticles } from './components/DustParticles';
import { TopBar } from './components/TopBar';
import { BadgeToast } from './components/BadgeToast';
import { MainMenu } from './components/MainMenu';
import { RegistrationScreen } from './components/RegistrationScreen';
import { HowToPlayScreen, LearningObjectivesScreen } from './components/InfoScreens';
import { DashboardScreen } from './components/DashboardScreen';
import { Level1WordDetective } from './components/levels/Level1WordDetective';
import { Level2Vocabulary } from './components/levels/Level2Vocabulary';
import { Level3TwinSuspects } from './components/levels/Level3TwinSuspects';
import { Level4GrammarCrimeScene } from './components/levels/Level4GrammarCrimeScene';
import { Level5DailyRoutine } from './components/levels/Level5DailyRoutine';
import { Level6FinalSecret } from './components/levels/Level6FinalSecret';
import { TeacherModeScreen } from './components/TeacherModeScreen';
import { LeaderboardScreen } from './components/LeaderboardScreen';
import { CertificateScreen } from './components/CertificateScreen';

const AppRouter: React.FC = () => {
  const { screen } = useGame();

  const renderScreen = () => {
    switch (screen) {
      case 'menu':
        return <MainMenu />;
      case 'register':
        return <RegistrationScreen />;
      case 'how-to-play':
        return <HowToPlayScreen />;
      case 'objectives':
        return <LearningObjectivesScreen />;
      case 'dashboard':
        return <DashboardScreen />;
      case 'level1':
        return <Level1WordDetective />;
      case 'level2':
        return <Level2Vocabulary />;
      case 'level3':
        return <Level3TwinSuspects />;
      case 'level4':
        return <Level4GrammarCrimeScene />;
      case 'level5':
        return <Level5DailyRoutine />;
      case 'level6':
        return <Level6FinalSecret />;
      case 'teacher':
        return <TeacherModeScreen />;
      case 'leaderboard':
        return <LeaderboardScreen />;
      case 'certificate':
        return <CertificateScreen />;
      default:
        return <MainMenu />;
    }
  };

  return (
    <div className="relative min-h-screen text-slate-100">
      <DustParticles count={22} />
      <TopBar />
      <BadgeToast />
      <main className="relative z-10">{renderScreen()}</main>
    </div>
  );
};

export function App() {
  return (
    <GameProvider>
      <AppRouter />
    </GameProvider>
  );
}

export default App;

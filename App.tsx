import React, { useState, useEffect } from 'react';
import { Layout } from './components/Layout';
import { Onboarding } from './pages/Onboarding';
import { Home } from './pages/Home';
import { Sounds } from './pages/Sounds';
import { Training } from './pages/Training';
import { BehaviorLog } from './pages/BehaviorLog';
import { PanicMode } from './pages/PanicMode';
import { Profile } from './pages/Profile';
import { Guide } from './pages/Guide';
import { Privacy } from './pages/Privacy';
import { Terms } from './pages/Terms';
import { ViewState, Pet } from './types';
import { usePets, migrateFromLocalStorage } from './services/db';
import { ProProvider } from './context/ProContext';
import { WifiOff } from 'lucide-react';

const App: React.FC = () => {
  const { pets, activePet, activePetId, loading, savePet, addPet, setActivePet, deleteAllData } = usePets();
  const [view, setView] = useState<ViewState>('HOME');
  const [isPanicMode, setIsPanicMode] = useState(false);
  const [migrated, setMigrated] = useState(false);
  const [showAddPet, setShowAddPet] = useState(false);
  const [isOnline, setIsOnline] = useState(navigator.onLine);

  // Run localStorage -> IndexedDB migration on first load
  useEffect(() => {
    migrateFromLocalStorage().then(() => setMigrated(true));
  }, []);

  // Track online/offline status
  useEffect(() => {
    const handleOnline = () => setIsOnline(true);
    const handleOffline = () => setIsOnline(false);
    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);
    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, []);

  // Set initial view based on pet existence
  useEffect(() => {
    if (!loading) {
      setView(activePet ? 'HOME' : 'ONBOARDING');
    }
  }, [loading, activePet]);

  const handleOnboardingComplete = async (newPet: Pet) => {
    await addPet(newPet);
    setView('HOME');
  };

  const handleAddPetComplete = async (newPet: Pet) => {
    await addPet(newPet);
    setShowAddPet(false);
  };

  const handleUpdatePet = async (updatedPet: Pet) => {
    await savePet(updatedPet);
  };

  const handleResetPet = async () => {
    await deleteAllData();
    setView('ONBOARDING');
  };

  // Show nothing while loading/migrating
  if (loading || !migrated) {
    return (
      <div className="flex items-center justify-center h-screen bg-neutral-bg max-w-md mx-auto">
        <div className="animate-pulse text-primary font-medium">Loading...</div>
      </div>
    );
  }

  const renderContent = () => {
    if (!activePet && view !== 'ONBOARDING') return null;

    switch (view) {
      case 'HOME':
        return (
          <Home
            pet={activePet!}
            pets={pets}
            activePetId={activePetId}
            onSwitchPet={setActivePet}
            onAddPet={() => setShowAddPet(true)}
            onNavigate={setView}
            onPanic={() => setIsPanicMode(true)}
          />
        );
      case 'SOUNDS':
        return <Sounds pet={activePet!} />;
      case 'TRAINING':
        return <Training />;
      case 'LOG':
        return <BehaviorLog petName={activePet!.name} petId={activePetId} />;
      case 'GUIDE':
        return <Guide />;
      case 'PROFILE':
        return (
          <Profile
            pet={activePet!}
            onUpdatePet={handleUpdatePet}
            onResetPet={handleResetPet}
            onNavigate={setView}
          />
        );
      case 'PRIVACY':
        return <Privacy />;
      case 'TERMS':
        return <Terms />;
      default:
        return null;
    }
  };

  if (view === 'ONBOARDING') {
    return <Onboarding onComplete={handleOnboardingComplete} />;
  }

  return (
    <ProProvider>
      {isPanicMode && <PanicMode onExit={() => setIsPanicMode(false)} petName={activePet?.name || 'Your Pet'} petType={activePet?.type || 'dog'} petPhotoUrl={activePet?.photoUrl} />}
      {showAddPet && (
        <div className="fixed inset-0 z-[60] bg-white">
          <Onboarding onComplete={handleAddPetComplete} onCancel={() => setShowAddPet(false)} />
        </div>
      )}
      {!isOnline && (
        <div className="fixed top-0 left-0 right-0 z-[100] flex items-center justify-center gap-2 bg-amber-500 text-white text-xs font-semibold py-2 px-4 max-w-md mx-auto">
          <WifiOff size={14} />
          No internet connection — AI features unavailable
        </div>
      )}
      <Layout currentView={view} onNavigate={setView} onPanic={() => setIsPanicMode(true)}>
        {renderContent()}
      </Layout>
    </ProProvider>
  );
};

export default App;

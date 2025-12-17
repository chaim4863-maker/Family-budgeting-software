import React from 'react';
import { ErrorBoundary } from './components/ErrorBoundary';
import { ConfigGuard } from './components/ConfigGuard';
import { AppProvider, useApp } from './context/AppContext';
import { LoginScreen } from './components/LoginScreen';
import { MainLayout } from './components/MainLayout';
import { getGlobalAuthState, setGlobalAuthState } from './authState';

function AppContent() {
  const { familyCode } = useApp();

  React.useEffect(() => {
    if (familyCode) {
      setGlobalAuthState(true);
    }
  }, [familyCode]);

  if (!getGlobalAuthState()) {
    return <LoginScreen />;
  }

  return <MainLayout />;
}

function App() {
  return (
    <ErrorBoundary>
      <ConfigGuard>
        <AppProvider>
          <AppContent />
        </AppProvider>
      </ConfigGuard>
    </ErrorBoundary>
  );
}

export default App;

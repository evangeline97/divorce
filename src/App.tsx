import React, { useState, useEffect } from 'react';
import { DivorceWelcomeView } from './components/DivorceWelcomeView';
import { DivorceHelpStationView, ModuleTab } from './components/DivorceHelpStationView';

export default function App() {
  const [hasEntered, setHasEntered] = useState(false);
  const [initialTab, setInitialTab] = useState<ModuleTab>('safety');

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [hasEntered]);

  if (!hasEntered) {
    return (
      <DivorceWelcomeView
        onEnter={(tab = 'safety') => {
          setInitialTab(tab);
          setHasEntered(true);
        }}
      />
    );
  }

  return (
    <DivorceHelpStationView
      initialTab={initialTab}
      onBackToWelcome={() => setHasEntered(false)}
    />
  );
}

import React, { createContext, useContext, useMemo } from 'react';

const DemoContext = createContext(null);
const DEMO_USER = {
  uid: 'local-demo-user',
  email: 'demo@fittrack.local',
  displayName: 'FitTrack üyesi',
};

export function DemoProvider({ children }) {
  const value = useMemo(() => ({ user: DEMO_USER }), []);
  return <DemoContext.Provider value={value}>{children}</DemoContext.Provider>;
}

export function useDemoUser() {
  const context = useContext(DemoContext);
  if (!context) {
    throw new Error('useDemoUser, DemoProvider içinde kullanılmalıdır.');
  }
  return context;
}

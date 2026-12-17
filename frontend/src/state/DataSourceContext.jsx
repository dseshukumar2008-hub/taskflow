import { createContext, useContext, useState } from 'react';

const DataSourceContext = createContext(null);

export function DataSourceProvider({ children }) {
  const [mode, setMode] = useState('integrated');

  return (
    <DataSourceContext.Provider value={{ mode, setMode }}>
      {children}
    </DataSourceContext.Provider>
  );
}

export function useDataSource() {
  const ctx = useContext(DataSourceContext);
  if (!ctx) throw new Error('useDataSource must be used inside DataSourceProvider');
  return ctx;
}

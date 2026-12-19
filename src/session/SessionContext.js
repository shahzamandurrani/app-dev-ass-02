import React, { createContext, useCallback, useContext, useRef, useState } from 'react';

const SessionContext = createContext(null);

export function SessionProvider({ children }) {
  // Laps for the run currently on the stopwatch screen.
  const [laps, setLaps] = useState([]);
  // Every lap from every finished run, oldest first.
  const [history, setHistory] = useState([]);
  const runNumber = useRef(1);

  // Hold the selected skin id in state, starting at 'classic'
  const [skinId, setSkinId] = useState('classic');

  const addLap = useCallback(ms => {
    setLaps(previous => [
      ...previous,
      { id: `${Date.now()}-${previous.length}`, ms },
    ]);
  }, []);

  // Called on reset: move the current run into the history and start a new one.
  const endRun = useCallback(() => {
    if (laps.length === 0) {
      return;
    }
    const run = runNumber.current;
    setHistory(previous => [
      ...previous,
      ...laps.map((lap, i) => ({ ...lap, run, index: i + 1 })),
    ]);
    runNumber.current += 1;
    setLaps([]);
  }, [laps]);

  // Empties the history and leaves the current run alone
  const clearHistory = useCallback(() => {
    setHistory([]);
  }, []);

  return (
    <SessionContext.Provider 
      value={{ 
        laps, 
        history, 
        addLap, 
        endRun,
        skinId,
        setSkinId,
        clearHistory
      }}
    >
      {children}
    </SessionContext.Provider>
  );
}

export function useSession() {
  return useContext(SessionContext);
}
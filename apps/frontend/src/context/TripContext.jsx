import { createContext, useContext } from 'react';
import { useTrips } from '../hooks/useTrips.js';

const TripContext = createContext(null);

export const TripProvider = ({ children }) => {
  const tripsState = useTrips();
  
  return (
    <TripContext.Provider value={tripsState}>
      {children}
    </TripContext.Provider>
  );
};

export const useTripContext = () => {
  const context = useContext(TripContext);
  if (!context) {
    throw new Error('useTripContext must be used within a TripProvider');
  }
  return context;
};

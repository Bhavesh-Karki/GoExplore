import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { apiRequest } from '../services/api';

const DestinationsContext = createContext({
  destinations: [],
  isLoading: false,
  error: null,
  refreshDestinations: async () => {},
});

export const DestinationsProvider = ({ children }) => {
  const [destinations, setDestinations] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState(null);

  const refreshDestinations = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      const data = await apiRequest('/destinations');
      setDestinations(Array.isArray(data) ? data : []);
    } catch {
      setError('Failed to load destinations. Make sure the API server is running.');
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    refreshDestinations();
  }, [refreshDestinations]);

  return (
    <DestinationsContext.Provider value={{ destinations, isLoading, error, refreshDestinations }}>
      {children}
    </DestinationsContext.Provider>
  );
};

// eslint-disable-next-line react-refresh/only-export-components
export const useDestinations = () => useContext(DestinationsContext);

export default DestinationsContext;

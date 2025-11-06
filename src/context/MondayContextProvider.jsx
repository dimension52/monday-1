import React, { createContext, useContext, useState, useEffect } from 'react';
import mondaySdk from 'monday-sdk-js';

const monday = mondaySdk();

const MondayContext = createContext(null);

export const MondayContextProvider = ({ children }) => {
  const [context, setContext] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchContext = async () => {
      try {
        setIsLoading(true);
        
        // Get context from Monday SDK
        const res = await monday.get('context');
        
        if (res?.data) {
          setContext(res.data);
          console.log('📋 Monday Context loaded:', res.data);
        } else {
          throw new Error('No context data received from Monday SDK');
        }
      } catch (err) {
        console.error('Failed to load Monday context:', err);
        setError(err);
      } finally {
        setIsLoading(false);
      }
    };

    fetchContext();

    // Listen for context changes
    const unsubscribe = monday.listen('context', (res) => {
      if (res?.data) {
        setContext(res.data);
        console.log('📋 Monday Context updated:', res.data);
      }
    });

    return () => {
      if (typeof unsubscribe === 'function') {
        unsubscribe();
      }
    };
  }, []);

  const value = {
    context,
    isLoading,
    error
  };

  return (
    <MondayContext.Provider value={value}>
      {children}
    </MondayContext.Provider>
  );
};

export const useMondayContext = () => {
  const context = useContext(MondayContext);
  
  if (context === undefined) {
    throw new Error('useMondayContext must be used within a MondayContextProvider');
  }
  
  return context;
};

export default MondayContextProvider;
'use client';

import { ReactNode, createContext, useContext, useState, useEffect, useCallback } from 'react';
import { financialStateApi, CanonicalFinancialState, getEmptyFinancialState } from '@/lib/api/financialState';

interface FinancialStateContextProps {
  financialState: CanonicalFinancialState;
  loading: boolean;
  error: string | null;
  refreshFinancialState: () => Promise<void>;
}

/**
 * Context for sharing canonical financial state across all screens
 * This ensures income, expenses, savings, obligations, surplus, goals,
 * risk level, and projection assumptions all come from the same source
 */
export const FinancialStateContext = createContext<FinancialStateContextProps | null>(null);

export function FinancialStateProvider({ children }: { children: ReactNode }) {
  const [financialState, setFinancialState] = useState<CanonicalFinancialState>(getEmptyFinancialState);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  /**
   * Fetch and update the canonical financial state
   */
  const refreshFinancialState = useCallback(async () => {
    const hasAuthToken = typeof window !== 'undefined' && !!localStorage.getItem('auth_token');

    if (!hasAuthToken) {
      setFinancialState(getEmptyFinancialState());
      setLoading(false);
      setError(null);
      return;
    }

    setLoading(true);
    try {
      const state = await financialStateApi.getCanonicalFinancialState();
      setFinancialState(state);
      setError(null); // Clear error on successful fetch
    } catch (err) {
      // Enhanced error handling with better error messages
      console.error('Error fetching financial state:', err);
      setFinancialState(getEmptyFinancialState());

      // Set user-friendly error message
      if (err instanceof Error) {
        setError(err.message);
      } else {
        setError('Failed to load financial data. Please try again.');
      }
    } finally {
      setLoading(false);
    }
  }, []);

  /**
   * Load financial state on mount
   */
  useEffect(() => {
    const timer = setTimeout(() => {
      void refreshFinancialState();
    }, 0);
    return () => clearTimeout(timer);
  }, [refreshFinancialState]);

  return (
    <FinancialStateContext.Provider value={{
      financialState,
      loading,
      error,
      refreshFinancialState
    }}>
      {children}
    </FinancialStateContext.Provider>
  );
}

/**
 * Hook to access the canonical financial state
 * Usage: const { financialState, loading, error } = useFinancialState();
 */
export function useFinancialState() {
  const context = useContext(FinancialStateContext);
  if (!context) {
    throw new Error('useFinancialState must be used within a FinancialStateProvider');
  }
  return context;
}

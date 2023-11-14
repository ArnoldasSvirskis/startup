import { useState, useCallback } from 'react';
import { SortConfig, SortDirection } from '@/core/types/common';

export function useSorting(initialKey?: string, initialDirection: SortDirection = 'asc') {
  const [sortConfig, setSortConfig] = useState<SortConfig>(
    initialKey ? { key: initialKey, direction: initialDirection } : null
  );

  const handleSort = useCallback((key: string) => {
    setSortConfig(prev => {
      if (!prev || prev.key !== key) {
        return { key, direction: 'asc' };
      }
      return {
        key,
        direction: prev.direction === 'asc' ? 'desc' : 'asc'
      };
    });
  }, []);

  const getSortDirection = useCallback((key: string): SortDirection | null => {
    if (!sortConfig || sortConfig.key !== key) return null;
    return sortConfig.direction;
  }, [sortConfig]);

  return {
    sortConfig,
    handleSort,
    getSortDirection,
    setSortConfig
  };
}

import React, { createContext, useContext } from 'react';

// Simple context to let widgets know when they're rendered in the maximized dialog
const MaximizedContext = createContext<boolean>(false);

export const MaximizedProvider = MaximizedContext.Provider;

export function useIsMaximized() {
  return useContext(MaximizedContext);
}

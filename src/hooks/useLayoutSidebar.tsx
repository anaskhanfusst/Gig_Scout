import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';

interface LayoutSidebarContextValue {
  drawerOpen: boolean;
  setDrawerOpen: (open: boolean) => void;
  openDrawer: () => void;
  closeDrawer: () => void;
  isImmersive: boolean;
  enterImmersive: () => () => void;
}

const LayoutSidebarContext = createContext<LayoutSidebarContextValue | null>(null);

export const LayoutSidebarProvider: React.FC<{
  drawerOpen: boolean;
  setDrawerOpen: (open: boolean) => void;
  isImmersive: boolean;
  enterImmersive: () => () => void;
  children: React.ReactNode;
}> = ({ drawerOpen, setDrawerOpen, isImmersive, enterImmersive, children }) => {
  const openDrawer = useCallback(() => setDrawerOpen(true), [setDrawerOpen]);
  const closeDrawer = useCallback(() => setDrawerOpen(false), [setDrawerOpen]);

  const value = useMemo<LayoutSidebarContextValue>(
    () => ({
      drawerOpen,
      setDrawerOpen,
      openDrawer,
      closeDrawer,
      isImmersive,
      enterImmersive,
    }),
    [drawerOpen, setDrawerOpen, openDrawer, closeDrawer, isImmersive, enterImmersive]
  );

  return <LayoutSidebarContext.Provider value={value}>{children}</LayoutSidebarContext.Provider>;
};

export function useLayoutSidebar(): LayoutSidebarContextValue | null {
  return useContext(LayoutSidebarContext);
}

/**
 * Registers a fullscreen preview / overlay so the host portal hides its docked
 * desktop sidebar (preventing any overlap) and exposes a hamburger menu trigger
 * to access the sidebar as a clean slide-over drawer.
 */
export function useImmersiveOverlay(active = true) {
  const ctx = useLayoutSidebar();
  const enter = ctx?.enterImmersive;

  useEffect(() => {
    if (!active || !enter) return;
    return enter();
  }, [active, enter]);

  return ctx;
}

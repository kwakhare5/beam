'use client';

import { useEffect, useRef } from 'react';
import { parseQuickCommand, type QuickCommandAction } from '@core/index.ts';
import type { BeamView, ViewKeyboardAdapter } from '../types';

const VIEW_ORDER: BeamView[] = ['today', 'calendar', 'files', 'clipboard', 'music'];

export interface UsePanelKeyboardOptions {
  bindGlobalHotkeys: boolean;
  collapseOnOutsideClick: boolean;
  hasNativeShell: boolean;
  shellRef: React.RefObject<HTMLDivElement | null>;
  panelOpen: boolean;
  commandOpen: boolean;
  searchQuery: string;
  searchInputRef: React.RefObject<HTMLInputElement | null>;
  keyboardNavActiveRef: React.RefObject<boolean>;
  keyboardAdapterRef: React.RefObject<ViewKeyboardAdapter | null>;
  setAutoFaded: (v: boolean) => void;
  setKeyboardNavActive: (v: boolean) => void;
  setSelectedRowIndex: React.Dispatch<React.SetStateAction<number>>;
  setSearchQuery: (q: string) => void;
  setPanelOpen: (open: boolean) => void;
  openRememberedView: () => void;
  openCommandBar: () => void;
  closeCommandBar: () => void;
  navigateView: (view: BeamView) => void;
  executeSelectedRow: (shiftKey: boolean) => void;
  executeCommandAction: (action: QuickCommandAction) => void;
}

export function usePanelKeyboard({
  bindGlobalHotkeys,
  collapseOnOutsideClick,
  hasNativeShell,
  shellRef,
  panelOpen,
  commandOpen,
  searchQuery,
  searchInputRef,
  keyboardNavActiveRef,
  keyboardAdapterRef,
  setAutoFaded,
  setKeyboardNavActive,
  setSelectedRowIndex,
  setSearchQuery,
  setPanelOpen,
  openRememberedView,
  openCommandBar,
  closeCommandBar,
  navigateView,
  executeSelectedRow,
  executeCommandAction,
}: UsePanelKeyboardOptions): void {
  const stateRef = useRef({
    panelOpen,
    commandOpen,
    searchQuery,
  });
  stateRef.current = { panelOpen, commandOpen, searchQuery };

  useEffect(() => {
    if (!bindGlobalHotkeys) return;
    const onKeyDown = (e: KeyboardEvent) => {
      const { panelOpen: isOpen, commandOpen: isCmd, searchQuery: query } = stateRef.current;
      if (e.altKey && e.code === 'Space') {
        if (hasNativeShell) return;
        e.preventDefault();
        setAutoFaded(false);
        setKeyboardNavActive(false);
        if (!isOpen) openRememberedView();
        openCommandBar();
        return;
      }
      if (!isOpen) return;

      if (e.key === 'Escape') {
        e.preventDefault();
        if (isCmd) {
          if (query.length > 0) {
            setSearchQuery('');
            setSelectedRowIndex(0);
            setKeyboardNavActive(false);
          } else {
            closeCommandBar();
            shellRef.current?.querySelector<HTMLButtonElement>('[data-search-trigger]')?.focus();
          }
          return;
        }
        setKeyboardNavActive(false);
        setPanelOpen(false);
        return;
      }

      if (e.ctrlKey && !e.altKey && !e.metaKey && e.key >= '1' && e.key <= '5') {
        e.preventDefault();
        const nextView = VIEW_ORDER[Number(e.key) - 1];
        if (nextView) {
          const moveFocus = Boolean((e.target as HTMLElement | null)?.closest('[role="tablist"]')) || isCmd;
          navigateView(nextView);
          if (moveFocus) shellRef.current?.querySelector<HTMLButtonElement>(`[data-view="${nextView}"]`)?.focus();
        }
        return;
      }

      if (e.ctrlKey && !e.altKey && !e.metaKey && e.key === ',') {
        e.preventDefault();
        navigateView('settings');
        return;
      }

      const target = e.target as HTMLElement | null;
      const isSearchInput = Boolean(searchInputRef.current && target === searchInputRef.current);
      const isOtherFormField = !isSearchInput && Boolean(target?.closest('input, textarea, select'));

      if (e.key === '/' && !e.ctrlKey && !e.altKey && !e.metaKey && !isSearchInput && !isOtherFormField) {
        e.preventDefault();
        openCommandBar();
        return;
      }

      if (e.key === 'ArrowDown') {
        if (isOtherFormField) return;
        const rowCount = keyboardAdapterRef.current?.rowCount ?? 0;
        if (rowCount <= 0) return;
        e.preventDefault();
        if (!keyboardNavActiveRef.current) {
          setKeyboardNavActive(true);
          setSelectedRowIndex(0);
        } else {
          setSelectedRowIndex((i) => Math.min(i + 1, rowCount - 1));
        }
      } else if (e.key === 'ArrowUp') {
        if (isOtherFormField) return;
        const rowCount = keyboardAdapterRef.current?.rowCount ?? 0;
        if (rowCount <= 0) return;
        e.preventDefault();
        if (!keyboardNavActiveRef.current) {
          setKeyboardNavActive(true);
          setSelectedRowIndex(0);
        } else {
          setSelectedRowIndex((i) => Math.max(0, i - 1));
        }
      } else if (e.key === 'Enter') {
        if (isSearchInput) {
          const trimmed = query.trim();
          const rowCount = keyboardAdapterRef.current?.rowCount ?? 0;
          if (trimmed.startsWith('>')) {
            if (rowCount > 0) {
              e.preventDefault();
              executeSelectedRow(e.shiftKey);
              return;
            }
            const parsed = parseQuickCommand(trimmed);
            if (parsed) {
              e.preventDefault();
              executeCommandAction(parsed);
            }
            return;
          }
          if ((trimmed.length > 0 || keyboardNavActiveRef.current) && rowCount > 0) {
            e.preventDefault();
            executeSelectedRow(e.shiftKey);
          }
          return;
        }

        if (target?.closest('button, a, input, textarea, select')) return;
        const rowCount = keyboardAdapterRef.current?.rowCount ?? 0;
        if (rowCount <= 0) return;
        e.preventDefault();
        executeSelectedRow(e.shiftKey);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [
    bindGlobalHotkeys,
    hasNativeShell,
    searchInputRef,
    keyboardNavActiveRef,
    keyboardAdapterRef,
    setAutoFaded,
    setKeyboardNavActive,
    setSelectedRowIndex,
    setSearchQuery,
    setPanelOpen,
    openRememberedView,
    openCommandBar,
    closeCommandBar,
    navigateView,
    executeSelectedRow,
    executeCommandAction,
  ]);

  useEffect(() => {
    if (!panelOpen || !collapseOnOutsideClick) return;
    const onDocPointerDown = (e: MouseEvent) => {
      const target = e.target as HTMLElement | null;
      if (target?.closest('[data-demo-strip="true"]')) return;
      if (shellRef.current && !shellRef.current.contains(target)) {
        setPanelOpen(false);
        closeCommandBar();
      }
    };
    document.addEventListener('mousedown', onDocPointerDown);
    return () => document.removeEventListener('mousedown', onDocPointerDown);
  }, [panelOpen, collapseOnOutsideClick, shellRef, setPanelOpen, closeCommandBar]);
}

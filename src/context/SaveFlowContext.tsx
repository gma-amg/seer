import React, { createContext, useCallback, useContext, useMemo, useState } from 'react';
import { Platform, View, ViewStyle } from 'react-native';
import { SaveSheet } from '@/components/flow/SaveSheet';
import type { SaveKind } from '@/services/mockSave';

interface SaveFlowValue {
  /** Opens the "Paste a link" sheet over the current screen. */
  openSave: (url?: string) => void;
  closeSave: () => void;
  /** Dev toggle: which sample the mock pipeline reads. */
  devKind: SaveKind;
  setDevKind: (kind: SaveKind) => void;
}

const SaveFlowContext = createContext<SaveFlowValue | null>(null);

export function SaveFlowProvider({ children }: { children: React.ReactNode }) {
  const [sheet, setSheet] = useState<{ url?: string; key: number } | null>(null);
  const [devKind, setDevKind] = useState<SaveKind>('recipe');

  const openSave = useCallback((url?: string) => setSheet({ url, key: Date.now() }), []);
  const closeSave = useCallback(() => setSheet(null), []);
  const value = useMemo(() => ({ openSave, closeSave, devKind, setDevKind }), [openSave, closeSave, devKind]);

  return (
    <SaveFlowContext.Provider value={value}>
      {/* DESIGN.md 4.3: the screen behind the sheet is blurred 2px. */}
      <View style={[{ flex: 1 }, sheet && Platform.OS === 'web' ? ({ filter: 'blur(2px)' } as ViewStyle) : null]}>{children}</View>
      {sheet ? <SaveSheet key={sheet.key} initialUrl={sheet.url} onClose={closeSave} devKind={devKind} setDevKind={setDevKind} /> : null}
    </SaveFlowContext.Provider>
  );
}

export function useSaveFlow(): SaveFlowValue {
  const ctx = useContext(SaveFlowContext);
  if (!ctx) throw new Error('useSaveFlow must be used inside SaveFlowProvider');
  return ctx;
}

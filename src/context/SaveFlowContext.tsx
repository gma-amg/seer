import React, { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { Platform, View, ViewStyle } from 'react-native';
import { SaveSheet } from '@/components/flow/SaveSheet';
import { createFallbackReel, detectPlatform } from '@/services/reelPipeline';
import { LinkPreview, previewLink, READING_STEPS, ReadingEvent, readSave, SaveKind, SaveOutcome } from '@/services/mockSave';
import { describeReel, LIVE_STEPS, readLink } from '@/services/savePipeline';
import type { ReelCategory } from '@/types/reel';

type Done = Extract<ReadingEvent, { type: 'done' }>;

/** The save Seer is reading right now (shown on Reading and as the "building your save" card on Home). */
export interface SaveJob {
  id: number;
  url: string;
  preview: LinkPreview;
  /** Set for the built-in sample links, which play the scripted demo. */
  sample?: SaveKind;
  labels: string[];
  completed: number;
  details: string[];
  done?: Done;
  startedAt: number;
}

interface SaveFlowValue {
  /** Opens the "Paste a link" sheet over the current screen. */
  openSave: (url?: string) => void;
  closeSave: () => void;
  /** Dev toggle: which sample link the sheet pre-fills. */
  devKind: SaveKind;
  setDevKind: (kind: SaveKind) => void;
  job: SaveJob | null;
  startSave: (url: string) => void;
  retrySave: () => void;
  cancelSave: () => void;
  /** Files a link Seer couldn't read, from the title and type the user gave. */
  resolveManual: (title: string, category: ReelCategory) => void;
  clearSave: () => void;
}

const SaveFlowContext = createContext<SaveFlowValue | null>(null);

export function readyReel(job: SaveJob | null) {
  const o: SaveOutcome | undefined = job?.done?.outcome;
  return o?.type === 'ready' ? o.reel : undefined;
}

export function SaveFlowProvider({ children }: { children: React.ReactNode }) {
  const [sheet, setSheet] = useState<{ url?: string; key: number } | null>(null);
  const [devKind, setDevKind] = useState<SaveKind>('recipe');
  const [job, setJob] = useState<SaveJob | null>(null);
  const abort = useRef<AbortController | null>(null);

  const openSave = useCallback((url?: string) => setSheet({ url, key: Date.now() }), []);
  const closeSave = useCallback(() => setSheet(null), []);

  const run = useCallback((url: string) => {
    const preview = previewLink(url);
    if (!preview) return;
    abort.current?.abort();
    const ctrl = new AbortController();
    abort.current = ctrl;
    const id = Date.now();
    const sample = preview.kind;
    setJob({ id, url: preview.url, preview, sample, labels: sample ? READING_STEPS[sample] : LIVE_STEPS, completed: 0, details: [], startedAt: id });

    const platform = detectPlatform(preview.url) ?? 'instagram';
    const stream = sample ? readSave(sample, ctrl.signal) : readLink(preview.url, platform, ctrl.signal);
    (async () => {
      try {
        for await (const e of stream) {
          setJob((j) => {
            if (!j || j.id !== id) return j;
            if (e.type === 'done') return { ...j, done: e };
            const details = [...j.details];
            details[e.index] = e.detail;
            return { ...j, completed: e.index + 1, details };
          });
        }
      } catch (err) {
        if ((err as Error)?.name !== 'AbortError') console.warn('[seer] save failed', err);
      }
    })();
  }, []);

  const startSave = useCallback((url: string) => run(url), [run]);
  const retrySave = useCallback(() => {
    if (job) run(job.url);
  }, [job, run]);
  const cancelSave = useCallback(() => {
    abort.current?.abort();
    setJob(null);
  }, []);
  const clearSave = cancelSave;

  const resolveManual = useCallback((title: string, category: ReelCategory) => {
    setJob((j) => {
      if (!j) return j;
      const reel = createFallbackReel({ url: j.url, platform: detectPlatform(j.url) ?? 'instagram', category, title, notes: '' });
      const text = describeReel(reel);
      const details = [...j.details];
      details[j.labels.length - 1] = text.found;
      return { ...j, completed: j.labels.length, details, done: { type: 'done', outcome: { type: 'ready', category, reel }, ...text } };
    });
  }, []);

  useEffect(() => () => abort.current?.abort(), []);

  const value = useMemo(
    () => ({ openSave, closeSave, devKind, setDevKind, job, startSave, retrySave, cancelSave, resolveManual, clearSave }),
    [openSave, closeSave, devKind, job, startSave, retrySave, cancelSave, resolveManual, clearSave],
  );

  return (
    <SaveFlowContext.Provider value={value}>
      {/* DESIGN.md 4.3: the screen behind the sheet is blurred 2px. */}
      <View style={[{ flex: 1 }, sheet && Platform.OS === 'web' ? ({ filter: 'blur(2px)' } as ViewStyle) : null]}>{children}</View>
      {sheet ? (
        <SaveSheet key={sheet.key} initialUrl={sheet.url} onClose={closeSave} onSave={startSave} devKind={devKind} setDevKind={setDevKind} />
      ) : null}
    </SaveFlowContext.Provider>
  );
}

export function useSaveFlow(): SaveFlowValue {
  const ctx = useContext(SaveFlowContext);
  if (!ctx) throw new Error('useSaveFlow must be used inside SaveFlowProvider');
  return ctx;
}

import { useEffect, useReducer } from 'react';

/**
 * Runs an async event stream and folds each event into state with `reduce`.
 * The stream is aborted on unmount or when `key` changes.
 */
export function useEventStream<E, S>(
  start: (signal: AbortSignal) => AsyncGenerator<E>,
  reduce: (state: S, event: E) => S,
  initial: S,
  key: unknown = null,
): S {
  const [state, dispatch] = useReducer(
    (s: S, a: { reset: true } | { event: E }) => ('reset' in a ? initial : reduce(s, a.event)),
    initial,
  );

  useEffect(() => {
    const controller = new AbortController();
    dispatch({ reset: true });
    (async () => {
      try {
        for await (const event of start(controller.signal)) {
          if (controller.signal.aborted) return;
          dispatch({ event });
        }
      } catch (err) {
        if ((err as Error)?.name !== 'AbortError') console.warn('[stream]', err);
      }
    })();
    return () => controller.abort();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key]);

  return state;
}

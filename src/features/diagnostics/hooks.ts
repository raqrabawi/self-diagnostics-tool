import { useCallback, useEffect, useRef, useState } from 'react';
import type { DiagnosticRequest, DiagnosticResult, ScanCheckId, SpeedSample } from '@/domain/types';
import { useServices } from '@/services/ServicesProvider';

export interface AsyncState<T> {
  data?: T;
  error?: unknown;
  loading: boolean;
  reload: () => void;
}

/** Loads data from a service and tracks loading / error state. */
export function useAsync<T>(load: () => Promise<T>, deps: unknown[]): AsyncState<T> {
  const [state, setState] = useState<{ data?: T; error?: unknown; loading: boolean }>({ loading: true });
  const [nonce, setNonce] = useState(0);

  useEffect(() => {
    let alive = true;
    setState((s) => ({ data: s.data, loading: true }));
    load().then(
      (data) => alive && setState({ data, loading: false }),
      (error) => alive && setState({ error, loading: false }),
    );
    return () => {
      alive = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [...deps, nonce]);

  const reload = useCallback(() => setNonce((n) => n + 1), []);
  return { ...state, reload };
}

export interface RunState {
  percent: number;
  check?: ScanCheckId;
  speed?: SpeedSample;
  error?: unknown;
}

/**
 * Runs the diagnostics service and exposes progress. Calls onComplete with
 * the result. Unmounting (or cancel) aborts the run.
 */
export function useDiagnosticRun(request: DiagnosticRequest | undefined, onComplete: (r: DiagnosticResult) => void) {
  const { diagnostics } = useServices();
  const [state, setState] = useState<RunState>({ percent: 0 });
  const [attempt, setAttempt] = useState(0);
  const completeRef = useRef(onComplete);
  completeRef.current = onComplete;

  useEffect(() => {
    if (!request) return;
    const controller = new AbortController();
    setState({ percent: 0 });
    (async () => {
      try {
        for await (const event of diagnostics.run(request, controller.signal)) {
          if (event.type === 'progress') setState((s) => ({ ...s, percent: event.percent, check: event.check }));
          else if (event.type === 'speed') setState((s) => ({ ...s, speed: event.sample }));
          else if (event.type === 'complete') {
            // Let the 100% state render briefly before moving on.
            await new Promise((r) => setTimeout(r, 400));
            if (!controller.signal.aborted) completeRef.current(event.result);
          }
        }
      } catch (error) {
        if (!controller.signal.aborted) setState((s) => ({ ...s, error }));
      }
    })();
    return () => controller.abort();
  }, [diagnostics, request, attempt]);

  return { ...state, retry: () => setAttempt((a) => a + 1) };
}

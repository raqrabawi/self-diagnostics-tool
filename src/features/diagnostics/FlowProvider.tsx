import { createContext, useContext, useEffect, useReducer, type Dispatch, type ReactNode } from 'react';
import type { Issue, IssueCategory, ServiceOption } from '@/domain/types';
import { useServices } from '@/services/ServicesProvider';
import { flowReducer, initialFlow, type FlowAction, type FlowState } from './flow';
import { useAsync } from './hooks';

interface FlowContextValue {
  state: FlowState;
  dispatch: Dispatch<FlowAction>;
}

const FlowContext = createContext<FlowContextValue | null>(null);

export function FlowProvider({ children, initial = initialFlow }: { children: ReactNode; initial?: FlowState }) {
  const [state, dispatch] = useReducer(flowReducer, initial);

  // Scroll to top on every screen change, except when returning from a
  // check's details: the checklist brings that check's card into view instead.
  useEffect(() => {
    if (state.screen === 'checklist' && state.detailStepId) return;
    window.scrollTo?.({ top: 0 });
  }, [state.screen, state.detailStepId]);

  return <FlowContext.Provider value={{ state, dispatch }}>{children}</FlowContext.Provider>;
}

export function useFlow(): FlowContextValue {
  const ctx = useContext(FlowContext);
  if (!ctx) throw new Error('useFlow must be used inside <FlowProvider>');
  return ctx;
}

/** Resolves the chosen service, category and issue to catalog objects. */
export function useSelection(): { service?: ServiceOption; category?: IssueCategory; issue?: Issue } {
  const { catalog } = useServices();
  const { state } = useFlow();
  const { data } = useAsync(async () => {
    const [services, categories, issue] = await Promise.all([
      catalog.listServices(),
      state.service ? catalog.listCategories(state.service) : Promise.resolve([]),
      state.issueId ? catalog.getIssue(state.issueId) : Promise.resolve(undefined),
    ]);
    return {
      service: services.find((s) => s.id === state.service),
      category: categories.find((c) => c.id === state.categoryId),
      issue,
    };
  }, [catalog, state.service, state.categoryId, state.issueId]);
  return data ?? {};
}

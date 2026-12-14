import { flowReducer, initialFlow, progressFor, type FlowState } from '@/features/diagnostics/flow';

const at = (patch: Partial<FlowState>): FlowState => ({ ...initialFlow, ...patch });

describe('flowReducer', () => {
  it('walks service → category → issue → checklist', () => {
    let s = flowReducer(initialFlow, { type: 'select-service', service: 'fiber' });
    expect(s.screen).toBe('category');
    s = flowReducer(s, { type: 'select-category', categoryId: 'fiber-internet' });
    expect(s.screen).toBe('issue');
    s = flowReducer(s, { type: 'select-issue', issueId: 'fiber-no-internet' });
    expect(s).toMatchObject({ screen: 'checklist', completedStepIds: [] });
  });

  it('keeps the earlier category when re-selecting the same service', () => {
    const s = flowReducer(at({ service: 'gsm', categoryId: 'gsm-calls', screen: 'service' }), {
      type: 'select-service',
      service: 'gsm',
    });
    expect(s.categoryId).toBe('gsm-calls');
  });

  it('toggles checks on the one-page list without double counting', () => {
    let s = at({ screen: 'checklist' });
    s = flowReducer(s, { type: 'toggle-step', stepId: 'a' });
    s = flowReducer(s, { type: 'toggle-step', stepId: 'b' });
    expect(s.completedStepIds).toEqual(['a', 'b']);
    s = flowReducer(s, { type: 'toggle-step', stepId: 'a' });
    expect(s.completedStepIds).toEqual(['b']);
    expect(s.screen).toBe('checklist');
  });

  it('opens a check’s details and returns to the list when marked done', () => {
    let s = at({ screen: 'checklist', completedStepIds: ['a'] });
    s = flowReducer(s, { type: 'open-step-details', stepId: 'b' });
    expect(s).toMatchObject({ screen: 'step-details', detailStepId: 'b' });
    expect(progressFor(s.screen)).toBe(4);
    s = flowReducer(s, { type: 'complete-step', stepId: 'b' });
    s = flowReducer(s, { type: 'complete-step', stepId: 'b' });
    expect(s).toMatchObject({ screen: 'checklist', completedStepIds: ['a', 'b'], detailStepId: 'b' });
  });

  it('back goes details → checklist → issues', () => {
    let s = at({ screen: 'step-details', detailStepId: 'a' });
    s = flowReducer(s, { type: 'back' });
    expect(s.screen).toBe('checklist');
    s = flowReducer(s, { type: 'back' });
    expect(s).toMatchObject({ screen: 'issue', detailStepId: undefined });
  });

  it('only reviews a payment once a method is chosen', () => {
    let s = at({ screen: 'payment' });
    expect(flowReducer(s, { type: 'review-payment' }).screen).toBe('payment');
    s = flowReducer(s, { type: 'choose-payment-method', method: 'card' });
    expect(flowReducer(s, { type: 'review-payment' }).screen).toBe('payment-review');
  });

  it('maps screens to header progress', () => {
    expect(progressFor('service')).toBe(1);
    expect(progressFor('scan')).toBe(5);
    expect(progressFor('invoices')).toBe(6);
  });
});

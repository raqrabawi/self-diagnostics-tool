import { flowReducer, initialFlow, progressFor, type FlowState } from '@/features/diagnostics/flow';

const at = (patch: Partial<FlowState>): FlowState => ({ ...initialFlow, ...patch });

describe('flowReducer', () => {
  it('walks service → category → issue → checklist', () => {
    let s = flowReducer(initialFlow, { type: 'select-service', service: 'fiber' });
    expect(s.screen).toBe('category');
    s = flowReducer(s, { type: 'select-category', categoryId: 'fiber-internet' });
    expect(s.screen).toBe('issue');
    s = flowReducer(s, { type: 'select-issue', issueId: 'fiber-no-internet' });
    expect(s).toMatchObject({ screen: 'checklist', stepIndex: 0, completedStepIds: [] });
  });

  it('keeps the earlier category when re-selecting the same service', () => {
    const s = flowReducer(at({ service: 'gsm', categoryId: 'gsm-calls', screen: 'service' }), {
      type: 'select-service',
      service: 'gsm',
    });
    expect(s.categoryId).toBe('gsm-calls');
  });

  it('advances steps and does not double count', () => {
    let s = at({ screen: 'checklist' });
    s = flowReducer(s, { type: 'complete-step', stepId: 'a', totalSteps: 3 });
    s = flowReducer(s, { type: 'previous-step' });
    s = flowReducer(s, { type: 'complete-step', stepId: 'a', totalSteps: 3 });
    expect(s.completedStepIds).toEqual(['a']);
    expect(s.stepIndex).toBe(1);
  });

  it('back from checklist goes to the previous step first, then to issues', () => {
    let s = at({ screen: 'checklist', stepIndex: 1 });
    s = flowReducer(s, { type: 'back' });
    expect(s).toMatchObject({ screen: 'checklist', stepIndex: 0 });
    s = flowReducer(s, { type: 'back' });
    expect(s.screen).toBe('issue');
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

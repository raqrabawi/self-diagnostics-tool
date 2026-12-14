/**
 * The troubleshooting journey as a pure reducer: no React, no I/O.
 * Screens dispatch intents; this decides where the user goes next.
 */
import type {
  DiagnosticResult,
  EvidenceUpload,
  PaymentMethod,
  PaymentReceipt,
  ServiceType,
  SupportChannel,
} from '@/domain/types';

export type Screen =
  | 'service'
  | 'category'
  | 'issue'
  | 'checklist'
  | 'step-details'
  | 'scan'
  | 'result'
  | 'invoices'
  | 'payment'
  | 'payment-review'
  | 'payment-complete'
  | 'contact';

export interface FlowState {
  screen: Screen;
  service?: ServiceType;
  categoryId?: string;
  issueId?: string;
  /** The check open on the details screen (kept after closing, to return to its card). */
  detailStepId?: string;
  completedStepIds: string[];
  evidence: Record<string, EvidenceUpload>;
  result?: DiagnosticResult;
  paymentInvoiceIds: string[];
  paymentMethod?: PaymentMethod;
  receipt?: PaymentReceipt;
  /** Where the payment flow returns to. */
  paymentOrigin?: 'result' | 'invoices';
  /** Support channel already requested before opening Contact (e.g. site visit). */
  contactRequested?: SupportChannel;
}

export type FlowAction =
  | { type: 'select-service'; service: ServiceType }
  | { type: 'select-category'; categoryId: string }
  | { type: 'select-issue'; issueId: string }
  | { type: 'complete-step'; stepId: string }
  | { type: 'toggle-step'; stepId: string }
  | { type: 'open-step-details'; stepId: string }
  | { type: 'add-evidence'; evidence: EvidenceUpload }
  | { type: 'start-scan' }
  | { type: 'scan-complete'; result: DiagnosticResult }
  | { type: 'cancel-scan' }
  | { type: 'open-invoices' }
  | { type: 'pay'; invoiceIds: string[]; origin: 'result' | 'invoices' }
  | { type: 'choose-payment-method'; method: PaymentMethod }
  | { type: 'review-payment' }
  | { type: 'payment-done'; receipt: PaymentReceipt }
  | { type: 'return-to-result' }
  | { type: 'open-contact'; requested?: SupportChannel }
  | { type: 'back' }
  | { type: 'restart' };

export const initialFlow: FlowState = {
  screen: 'service',
  completedStepIds: [],
  evidence: {},
  paymentInvoiceIds: [],
};

/** 1-based position in the six-segment header progress bar. */
export function progressFor(screen: Screen): number {
  switch (screen) {
    case 'service':
      return 1;
    case 'category':
      return 2;
    case 'issue':
      return 3;
    case 'checklist':
    case 'step-details':
      return 4;
    case 'scan':
      return 5;
    default:
      return 6;
  }
}

export function allStepsDone(state: FlowState, totalSteps: number) {
  return totalSteps > 0 && state.completedStepIds.length >= totalSteps;
}

export function flowReducer(state: FlowState, action: FlowAction): FlowState {
  switch (action.type) {
    case 'select-service':
      return {
        ...initialFlow,
        service: action.service,
        // Keep the earlier category when the service did not change.
        categoryId: state.service === action.service ? state.categoryId : undefined,
        screen: 'category',
      };
    case 'select-category':
      return {
        ...state,
        categoryId: action.categoryId,
        issueId: state.categoryId === action.categoryId ? state.issueId : undefined,
        screen: 'issue',
      };
    case 'select-issue':
      return {
        ...state,
        issueId: action.issueId,
        detailStepId: undefined,
        completedStepIds: [],
        evidence: {},
        result: undefined,
        screen: 'checklist',
      };
    case 'complete-step': {
      // From the details screen: mark it done and return to the list.
      const completed = state.completedStepIds.includes(action.stepId)
        ? state.completedStepIds
        : [...state.completedStepIds, action.stepId];
      return { ...state, completedStepIds: completed, screen: 'checklist' };
    }
    case 'toggle-step': {
      const done = state.completedStepIds.includes(action.stepId);
      return {
        ...state,
        completedStepIds: done
          ? state.completedStepIds.filter((id) => id !== action.stepId)
          : [...state.completedStepIds, action.stepId],
      };
    }
    case 'open-step-details':
      return { ...state, screen: 'step-details', detailStepId: action.stepId };
    case 'add-evidence':
      return { ...state, evidence: { ...state.evidence, [action.evidence.stepId]: action.evidence } };
    case 'start-scan':
      return { ...state, screen: 'scan', result: undefined };
    case 'scan-complete':
      return { ...state, screen: 'result', result: action.result };
    case 'cancel-scan':
      return { ...state, screen: 'checklist' };
    case 'open-invoices':
      return { ...state, screen: 'invoices' };
    case 'pay':
      return {
        ...state,
        screen: 'payment',
        paymentInvoiceIds: action.invoiceIds,
        paymentMethod: undefined,
        receipt: undefined,
        paymentOrigin: action.origin,
      };
    case 'choose-payment-method':
      return { ...state, paymentMethod: action.method };
    case 'review-payment':
      return state.paymentMethod ? { ...state, screen: 'payment-review' } : state;
    case 'payment-done':
      return { ...state, screen: 'payment-complete', receipt: action.receipt };
    case 'return-to-result':
      return { ...state, screen: 'result' };
    case 'open-contact':
      return { ...state, screen: 'contact', contactRequested: action.requested };
    case 'restart':
      return initialFlow;
    case 'back':
      return back(state);
  }
}

function back(state: FlowState): FlowState {
  switch (state.screen) {
    case 'category':
      return { ...state, screen: 'service' };
    case 'issue':
      return { ...state, screen: 'category' };
    case 'checklist':
      return { ...state, screen: 'issue', detailStepId: undefined };
    case 'step-details':
      return { ...state, screen: 'checklist' };
    case 'scan':
      return { ...state, screen: 'checklist' };
    case 'invoices':
    case 'contact':
      return { ...state, screen: 'result' };
    case 'payment':
      return { ...state, screen: state.paymentOrigin === 'invoices' ? 'invoices' : 'result' };
    case 'payment-review':
      return { ...state, screen: 'payment' };
    case 'payment-complete':
      return { ...state, screen: 'result' };
    default:
      return state;
  }
}

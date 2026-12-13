/**
 * Service ports: the only way the UI talks to the outside world.
 *
 * Each port has a mock adapter (src/services/mock) and an HTTP adapter
 * (src/services/http). To connect a new system (a router management
 * platform, a billing system, a CRM...) implement the matching port and
 * register it in src/services/registry.ts. No UI change is needed.
 */
import type {
  CheckStep,
  DiagnosticRequest,
  EvidenceUpload,
  Invoice,
  Issue,
  IssueCategory,
  PaymentReceipt,
  PaymentRequest,
  RouterStatus,
  ScanEvent,
  ServiceOption,
  ServiceType,
  SpeedSample,
  SupportRequest,
  SupportTicket,
} from '@/domain/types';

/** Services, issue categories, issues and check steps. */
export interface CatalogService {
  listServices(): Promise<ServiceOption[]>;
  listCategories(service: ServiceType): Promise<IssueCategory[]>;
  listIssues(service: ServiceType, categoryId: string): Promise<Issue[]>;
  getIssue(issueId: string): Promise<Issue | undefined>;
  listCheckSteps(issueId: string): Promise<CheckStep[]>;
}

/** Runs the service-side diagnosis and reports progress as it goes. */
export interface DiagnosticsService {
  /**
   * Starts a diagnostic run. Yields progress, optional speed samples and
   * exactly one `complete` event. Abort with the signal to cancel.
   */
  run(request: DiagnosticRequest, signal?: AbortSignal): AsyncIterable<ScanEvent>;
}

/** Customer equipment: routers, ONTs, modems (e.g. via TR-069 / USP / vendor APIs). */
export interface DeviceService {
  getRouterStatus(subscriberId?: string): Promise<RouterStatus | undefined>;
  runSpeedTest(subscriberId?: string, signal?: AbortSignal): Promise<SpeedSample>;
}

export interface BillingService {
  listOpenInvoices(service: ServiceType, subscriberId?: string): Promise<Invoice[]>;
  pay(request: PaymentRequest): Promise<PaymentReceipt>;
}

export interface SupportService {
  createRequest(request: SupportRequest): Promise<SupportTicket>;
}

export interface EvidenceService {
  upload(stepId: string, file: File): Promise<EvidenceUpload>;
}

/** Everything the app needs, injected through React context. */
export interface Services {
  catalog: CatalogService;
  diagnostics: DiagnosticsService;
  device: DeviceService;
  billing: BillingService;
  support: SupportService;
  evidence: EvidenceService;
  /** True while any adapter returns sample data, so the UI keeps its demo labels. */
  isDemo: boolean;
}

export type ServiceKey = Exclude<keyof Services, 'isDemo'>;

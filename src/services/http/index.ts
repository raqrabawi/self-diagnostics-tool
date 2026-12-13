/**
 * HTTP adapters for the service ports. Endpoints follow docs/openapi.yaml.
 * Point them at an API gateway / BFF that fronts the real systems
 * (router management, OSS fault checks, billing, CRM ticketing...).
 *
 * If a backend returns a different shape, change only the mapper in the
 * matching adapter; the UI keeps working with the domain types.
 */
import type {
  CheckStep,
  DiagnosticResult,
  EvidenceUpload,
  Invoice,
  Issue,
  IssueCategory,
  PaymentReceipt,
  RouterStatus,
  ScanCheckId,
  ScanEvent,
  ServiceOption,
  SpeedSample,
  SupportTicket,
} from '@/domain/types';
import type {
  BillingService,
  CatalogService,
  DeviceService,
  DiagnosticsService,
  EvidenceService,
  SupportService,
} from '@/services/ports';
import type { HttpClient } from './client';

export function createHttpCatalog(http: HttpClient): CatalogService {
  return {
    listServices: () => http.get<ServiceOption[]>('/catalog/services'),
    listCategories: (service) => http.get<IssueCategory[]>(`/catalog/services/${service}/categories`),
    listIssues: (service, categoryId) =>
      http.get<Issue[]>(`/catalog/services/${service}/categories/${encodeURIComponent(categoryId)}/issues`),
    getIssue: (issueId) => http.get<Issue>(`/catalog/issues/${encodeURIComponent(issueId)}`),
    listCheckSteps: (issueId) => http.get<CheckStep[]>(`/catalog/issues/${encodeURIComponent(issueId)}/steps`),
  };
}

interface RunStatusDto {
  runId: string;
  status: 'running' | 'completed' | 'failed';
  percent: number;
  currentCheck: ScanCheckId;
  speed?: SpeedSample;
  result?: DiagnosticResult;
  error?: string;
}

/**
 * Starts a run with POST /diagnostics/runs and polls GET /diagnostics/runs/{id}.
 * Polling works through any gateway; swap in SSE/WebSocket here if the
 * backend supports streaming.
 */
export function createHttpDiagnostics(http: HttpClient, pollMs = 1000): DiagnosticsService {
  return {
    async *run(request, signal): AsyncGenerator<ScanEvent> {
      const { runId } = await http.post<{ runId: string }>('/diagnostics/runs', request, { signal });
      let sentSpeed = false;
      while (true) {
        const status = await http.get<RunStatusDto>(`/diagnostics/runs/${encodeURIComponent(runId)}`, { signal });
        yield { type: 'progress', percent: status.percent, check: status.currentCheck };
        if (status.speed && !sentSpeed) {
          sentSpeed = true;
          yield { type: 'speed', sample: status.speed };
        }
        if (status.status === 'completed' && status.result) {
          yield { type: 'complete', result: status.result };
          return;
        }
        if (status.status === 'failed') throw new Error(status.error ?? 'Diagnostic run failed');
        await new Promise((resolve, reject) => {
          const timer = setTimeout(resolve, pollMs);
          signal?.addEventListener('abort', () => {
            clearTimeout(timer);
            reject(new DOMException('Aborted', 'AbortError'));
          });
        });
      }
    },
  };
}

export function createHttpDevice(http: HttpClient): DeviceService {
  return {
    getRouterStatus: (subscriberId) => http.get<RouterStatus>('/devices/router/status', { query: { subscriberId } }),
    runSpeedTest: (subscriberId, signal) =>
      http.post<SpeedSample>('/devices/speed-tests', { subscriberId }, { signal }),
  };
}

export function createHttpBilling(http: HttpClient): BillingService {
  return {
    listOpenInvoices: (service, subscriberId) =>
      http.get<Invoice[]>('/billing/invoices', { query: { service, subscriberId, status: 'open' } }),
    pay: (request) => http.post<PaymentReceipt>('/billing/payments', request),
  };
}

export function createHttpSupport(http: HttpClient): SupportService {
  return {
    createRequest: (request) => http.post<SupportTicket>('/support/requests', request),
  };
}

export function createHttpEvidence(http: HttpClient): EvidenceService {
  return {
    upload(stepId, file) {
      const form = new FormData();
      form.set('stepId', stepId);
      form.set('file', file);
      return http.upload<EvidenceUpload>('/evidence', form);
    },
  };
}

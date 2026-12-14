/**
 * Mock adapters. They return the sample data from the Figma screens with
 * small delays so loading states are visible. Nothing leaves the device.
 */
import { categories, issues, services, stepsByIssue, stepsByService } from '@/content/catalog';
import type { DiagnosticResult, Invoice, ScanEvent, SpeedSample } from '@/domain/types';
import type {
  BillingService,
  CatalogService,
  DeviceService,
  DiagnosticsService,
  EvidenceService,
  SupportService,
} from '@/services/ports';
import { scenarioFor } from './scenarios';

export interface MockOptions {
  /** Multiplies every delay. Tests use 0. */
  speed?: number;
}

function sleep(ms: number, signal?: AbortSignal): Promise<void> {
  return new Promise((resolve, reject) => {
    if (signal?.aborted) return reject(new DOMException('Aborted', 'AbortError'));
    const timer = setTimeout(resolve, ms);
    signal?.addEventListener(
      'abort',
      () => {
        clearTimeout(timer);
        reject(new DOMException('Aborted', 'AbortError'));
      },
      { once: true },
    );
  });
}

let counter = 0;
const nextId = (prefix: string) => `${prefix}-${Date.now().toString(36)}-${(counter++).toString(36)}`;

export const sampleInvoices: Invoice[] = [
  {
    id: 'INV-2026-1042',
    title: { en: 'Monthly GSM plan', ar: 'رسوم باقة الموبايل الشهرية' },
    period: { en: 'Oct 2026', ar: 'أكتوبر ٢٠٢٦' },
    dueDate: '2026-10-24',
    amount: { amount: 11.25, currency: 'JOD' },
    status: 'past-due',
  },
  {
    id: 'INV-2026-1081',
    title: { en: 'GSM add-on charges', ar: 'رسوم الخدمات الإضافية للموبايل' },
    period: { en: 'Oct 2026', ar: 'أكتوبر ٢٠٢٦' },
    dueDate: '2026-10-30',
    amount: { amount: 7.5, currency: 'JOD' },
    status: 'past-due',
  },
];

export const sampleSpeed: SpeedSample = { downloadMbps: 26.76, uploadMbps: 14.3, latencyMs: 16, measured: false };

export function createMockCatalog(_opts: MockOptions = {}): CatalogService {
  // Catalog data is static, so no artificial delay: screens open straight away.
  const wait = () => sleep(0);
  return {
    async listServices() {
      await wait();
      return services;
    },
    async listCategories(service) {
      await wait();
      return categories.filter((c) => c.service === service);
    },
    async listIssues(service, categoryId) {
      await wait();
      return issues.filter((i) => i.service === service && i.categoryId === categoryId);
    },
    async getIssue(issueId) {
      return issues.find((i) => i.id === issueId);
    },
    async listCheckSteps(issueId) {
      await wait();
      const issue = issues.find((i) => i.id === issueId);
      if (!issue) return [];
      return stepsByIssue[issueId] ?? stepsByService[issue.service];
    },
  };
}

export function createMockDiagnostics(opts: MockOptions = {}): DiagnosticsService {
  const speed = opts.speed ?? 1;
  return {
    async *run(request, signal): AsyncGenerator<ScanEvent> {
      const issue = issues.find((i) => i.id === request.issueId) ?? {
        id: request.issueId,
        service: request.service,
        measuresSpeed: false,
      };
      const scenario = scenarioFor(issue);
      const ticks = 12;
      for (let i = 1; i <= ticks; i++) {
        await sleep(450 * speed, signal);
        const percent = Math.round((i / ticks) * 100);
        yield { type: 'progress', percent, check: scenario.checks[i % scenario.checks.length] };
        if (issue.measuresSpeed && i === Math.round(ticks * 0.6)) {
          yield { type: 'speed', sample: sampleSpeed };
        }
      }
      const total = sampleInvoices.reduce((sum, inv) => sum + inv.amount.amount, 0);
      const result: DiagnosticResult = {
        id: nextId('result'),
        kind: scenario.kind,
        service: request.service,
        issueId: request.issueId,
        kicker: scenario.kicker,
        title: scenario.title,
        description: scenario.description,
        reference: scenario.referencePrefix ? `${scenario.referencePrefix}-204851` : undefined,
        billing:
          scenario.kind === 'billing'
            ? { pendingInvoices: sampleInvoices.length, amountDue: { amount: total, currency: 'JOD' } }
            : undefined,
        speed: issue.measuresSpeed ? sampleSpeed : undefined,
        checks: scenario.checks.map((id) => ({ id, outcome: id === scenario.flagged ? 'issue' : 'clear' })),
        completedAt: new Date().toISOString(),
        actions: scenario.actions,
        completedChecks: request.completedStepIds.length,
        totalChecks: request.completedStepIds.length,
      };
      yield { type: 'complete', result };
    },
  };
}

export function createMockDevice(opts: MockOptions = {}): DeviceService {
  return {
    async getRouterStatus() {
      await sleep(200 * (opts.speed ?? 1));
      return { online: true, opticalSignalDbm: -21.4, connectedDevices: 7, lights: { power: 'on', internet: 'on' } };
    },
    async runSpeedTest(_subscriberId, signal) {
      await sleep(1500 * (opts.speed ?? 1), signal);
      return sampleSpeed;
    },
  };
}

export function createMockBilling(opts: MockOptions = {}): BillingService {
  return {
    async listOpenInvoices() {
      await sleep(200 * (opts.speed ?? 1));
      return sampleInvoices;
    },
    async pay(request) {
      await sleep(900 * (opts.speed ?? 1));
      return { id: nextId('pay'), status: 'succeeded', amount: request.amount };
    },
  };
}

export function createMockSupport(opts: MockOptions = {}): SupportService {
  return {
    async createRequest(request) {
      await sleep(300 * (opts.speed ?? 1));
      return { id: nextId('ticket'), channel: request.channel };
    },
  };
}

export function createMockEvidence(): EvidenceService {
  return {
    async upload(stepId, file) {
      // Kept on the device: the demo never uploads files.
      return { id: nextId('evidence'), stepId, fileName: file.name, uploaded: false };
    },
  };
}

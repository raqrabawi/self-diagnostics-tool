/**
 * Builds the Services object from configuration. Each service can use the
 * mock or HTTP adapter independently, so systems can be connected one at a
 * time (e.g. real billing first, router platform later).
 *
 * To plug in a vendor SDK instead of HTTP (e.g. a router management
 * platform), pass it through `overrides`.
 */
import { HttpClient, type HttpClientConfig } from './http/client';
import {
  createHttpBilling,
  createHttpCatalog,
  createHttpDevice,
  createHttpDiagnostics,
  createHttpEvidence,
  createHttpSupport,
} from './http';
import {
  createMockBilling,
  createMockCatalog,
  createMockDevice,
  createMockDiagnostics,
  createMockEvidence,
  createMockSupport,
  type MockOptions,
} from './mock';
import type { ServiceKey, Services } from './ports';

export type AdapterMode = 'mock' | 'http';

export interface ServicesConfig {
  /** Default adapter for every service. */
  mode: AdapterMode;
  /** Per-service adapter mode. */
  modes?: Partial<Record<ServiceKey, AdapterMode>>;
  http?: HttpClientConfig;
  mock?: MockOptions;
  /** Ready-made implementations, e.g. a vendor router SDK wrapper. */
  overrides?: Partial<Omit<Services, 'isDemo'>>;
}

const KEYS: ServiceKey[] = ['catalog', 'diagnostics', 'device', 'billing', 'support', 'evidence'];

export function createServices(config: ServicesConfig): Services {
  const modeOf = (key: ServiceKey): AdapterMode => config.modes?.[key] ?? config.mode;
  const needsHttp = KEYS.some((key) => modeOf(key) === 'http' && !config.overrides?.[key]);
  if (needsHttp && !config.http?.baseUrl) {
    throw new Error('HTTP adapters need http.baseUrl (VITE_API_BASE_URL).');
  }
  const http = needsHttp ? new HttpClient(config.http!) : undefined;

  const pick = <K extends ServiceKey>(key: K, mock: () => Services[K], real: (c: HttpClient) => Services[K]) =>
    (config.overrides?.[key] as Services[K] | undefined) ?? (modeOf(key) === 'http' ? real(http!) : mock());

  return {
    catalog: pick('catalog', () => createMockCatalog(config.mock), createHttpCatalog),
    diagnostics: pick('diagnostics', () => createMockDiagnostics(config.mock), createHttpDiagnostics),
    device: pick('device', () => createMockDevice(config.mock), createHttpDevice),
    billing: pick('billing', () => createMockBilling(config.mock), createHttpBilling),
    support: pick('support', () => createMockSupport(config.mock), createHttpSupport),
    evidence: pick('evidence', () => createMockEvidence(), createHttpEvidence),
    // Results stay labelled as samples until diagnostics and billing are real.
    isDemo: (['diagnostics', 'billing'] as ServiceKey[]).some((k) => modeOf(k) === 'mock' && !config.overrides?.[k]),
  };
}

/** Reads Vite env variables (see .env.example). */
export function configFromEnv(env: Record<string, string | undefined> = import.meta.env): ServicesConfig {
  const asMode = (v?: string): AdapterMode | undefined => (v === 'http' || v === 'mock' ? v : undefined);
  const modes: Partial<Record<ServiceKey, AdapterMode>> = {};
  for (const key of KEYS) {
    const mode = asMode(env[`VITE_API_MODE_${key.toUpperCase()}`]);
    if (mode) modes[key] = mode;
  }
  return {
    mode: asMode(env.VITE_API_MODE) ?? 'mock',
    modes,
    http: env.VITE_API_BASE_URL
      ? { baseUrl: env.VITE_API_BASE_URL, timeoutMs: Number(env.VITE_API_TIMEOUT_MS) || 15000 }
      : undefined,
  };
}

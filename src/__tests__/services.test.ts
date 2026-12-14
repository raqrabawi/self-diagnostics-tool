import type { DiagnosticRequest, ScanEvent } from '@/domain/types';
import { ApiError, HttpClient } from '@/services/http/client';
import { createHttpDiagnostics } from '@/services/http';
import { configFromEnv, createServices } from '@/services/registry';

const request = (issueId: string, service: DiagnosticRequest['service']): DiagnosticRequest => ({
  service,
  categoryId: 'x',
  issueId,
  completedStepIds: ['a', 'b', 'c'],
  evidenceIds: [],
  locale: 'en',
});

async function collect(iter: AsyncIterable<ScanEvent>) {
  const events: ScanEvent[] = [];
  for await (const e of iter) events.push(e);
  return events;
}

describe('mock services', () => {
  const services = createServices({ mode: 'mock', mock: { speed: 0 } });

  it('is flagged as demo', () => {
    expect(services.isDemo).toBe(true);
  });

  it('serves the catalog from Figma content', async () => {
    expect((await services.catalog.listServices()).map((s) => s.id)).toEqual(['gsm', 'fiber', 'mobile']);
    const calls = await services.catalog.listIssues('gsm', 'gsm-calls');
    expect(calls).toHaveLength(6);
    expect(await services.catalog.listCheckSteps('fiber-no-internet')).toHaveLength(3);
  });

  it.each([
    ['gsm-call-out-local', 'gsm', 'billing'],
    ['gsm-call-out-intl', 'gsm', 'network-issue'],
    ['fiber-no-internet', 'fiber', 'network-issue'],
    ['fiber-slow', 'fiber', 'no-issue'],
    ['mobile-sim-settings', 'mobile', 'no-issue'],
  ] as const)('%s ends with a %s result', async (issueId, service, kind) => {
    const events = await collect(services.diagnostics.run(request(issueId, service)));
    const last = events.at(-1)!;
    expect(last.type).toBe('complete');
    if (last.type === 'complete') {
      expect(last.result.kind).toBe(kind);
      // A found cause is flagged on exactly one check; a clear result flags none.
      const flagged = last.result.checks?.filter((c) => c.outcome === 'issue') ?? [];
      expect(flagged).toHaveLength(kind === 'no-issue' ? 0 : 1);
    }
    expect(events.some((e) => e.type === 'progress' && e.percent === 100)).toBe(true);
  });

  it('streams a speed sample for speed issues only', async () => {
    const slow = await collect(services.diagnostics.run(request('fiber-slow', 'fiber')));
    const none = await collect(services.diagnostics.run(request('fiber-no-internet', 'fiber')));
    expect(slow.some((e) => e.type === 'speed')).toBe(true);
    expect(none.some((e) => e.type === 'speed')).toBe(false);
  });

  it('can be cancelled', async () => {
    const slowServices = createServices({ mode: 'mock' });
    const controller = new AbortController();
    const run = collect(slowServices.diagnostics.run(request('fiber-slow', 'fiber'), controller.signal));
    controller.abort();
    await expect(run).rejects.toThrow(/Abort/);
  });
});

describe('registry', () => {
  it('mixes adapters per service', () => {
    const services = createServices({
      mode: 'mock',
      modes: { billing: 'http' },
      http: { baseUrl: 'https://api.test/v1' },
    });
    expect(services.isDemo).toBe(true); // diagnostics still mocked
  });

  it('requires a base URL for http adapters', () => {
    expect(() => createServices({ mode: 'http' })).toThrow(/baseUrl/);
  });

  it('reads env config', () => {
    const config = configFromEnv({
      VITE_API_MODE: 'http',
      VITE_API_BASE_URL: 'https://api.test/v1',
      VITE_API_MODE_DEVICE: 'mock',
    });
    expect(config).toMatchObject({ mode: 'http', modes: { device: 'mock' }, http: { baseUrl: 'https://api.test/v1' } });
  });
});

describe('HttpClient', () => {
  it('sends auth, JSON and query params', async () => {
    const fetchImpl = vi.fn(async () => new Response(JSON.stringify({ ok: true }), { status: 200 }));
    const http = new HttpClient({ baseUrl: 'https://api.test/v1', getAccessToken: () => 'tkn', fetchImpl });
    await http.post('/billing/payments', { a: 1 }, { query: { lang: 'ar' } });
    const [url, init] = fetchImpl.mock.calls[0] as unknown as [URL, RequestInit];
    expect(String(url)).toBe('https://api.test/v1/billing/payments?lang=ar');
    expect((init.headers as Record<string, string>).Authorization).toBe('Bearer tkn');
    expect(init.body).toBe('{"a":1}');
  });

  it('retries GET on 5xx and throws ApiError on 4xx', async () => {
    const fetchImpl = vi
      .fn()
      .mockResolvedValueOnce(new Response('', { status: 503 }))
      .mockResolvedValueOnce(new Response('[]', { status: 200 }));
    const http = new HttpClient({ baseUrl: 'https://api.test', fetchImpl, retries: 1 });
    await expect(http.get('/x')).resolves.toEqual([]);

    const notFound = new HttpClient({
      baseUrl: 'https://api.test',
      fetchImpl: async () => new Response(JSON.stringify({ message: 'nope', code: 'E1' }), { status: 404 }),
    });
    await expect(notFound.get('/x')).rejects.toMatchObject({ status: 404, code: 'E1' } satisfies Partial<ApiError>);
  });
});

describe('HTTP diagnostics adapter', () => {
  it('starts a run and polls until complete', async () => {
    const responses = [
      { runId: 'r1' },
      { runId: 'r1', status: 'running', percent: 40, currentCheck: 'known-outage' },
      {
        runId: 'r1',
        status: 'completed',
        percent: 100,
        currentCheck: 'known-outage',
        result: { id: 'res', kind: 'no-issue' },
      },
    ];
    const fetchImpl = vi.fn(async () => new Response(JSON.stringify(responses.shift()), { status: 200 }));
    const diagnostics = createHttpDiagnostics(new HttpClient({ baseUrl: 'https://api.test', fetchImpl }), 0);
    const events = await collect(diagnostics.run(request('fiber-slow', 'fiber')));
    expect(events.map((e) => e.type)).toEqual(['progress', 'progress', 'complete']);
    expect(fetchImpl).toHaveBeenCalledTimes(3);
  });
});

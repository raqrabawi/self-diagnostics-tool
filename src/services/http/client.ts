/**
 * Small typed HTTP client shared by every HTTP adapter.
 * Handles base URL, auth headers, JSON, timeouts, retries and typed errors.
 */

export interface HttpClientConfig {
  baseUrl: string;
  timeoutMs?: number;
  /** Retries for idempotent requests (GET) on network errors and 5xx. */
  retries?: number;
  /** Returns the bearer token, e.g. from the host app's session. */
  getAccessToken?: () => string | undefined | Promise<string | undefined>;
  /** Extra headers on every call (API keys, channel id, locale...). */
  headers?: Record<string, string>;
  fetchImpl?: typeof fetch;
}

export class ApiError extends Error {
  constructor(
    message: string,
    readonly status: number,
    readonly code?: string,
    readonly details?: unknown,
  ) {
    super(message);
    this.name = 'ApiError';
  }

  get isRetryable() {
    return this.status === 0 || this.status === 429 || this.status >= 500;
  }
}

export interface RequestOptions {
  query?: Record<string, string | number | boolean | undefined>;
  body?: unknown;
  signal?: AbortSignal;
  headers?: Record<string, string>;
}

export class HttpClient {
  private readonly fetchImpl: typeof fetch;

  constructor(private readonly config: HttpClientConfig) {
    this.fetchImpl = config.fetchImpl ?? ((...args) => fetch(...args));
  }

  get<T>(path: string, opts: RequestOptions = {}) {
    return this.request<T>('GET', path, opts);
  }

  post<T>(path: string, body?: unknown, opts: RequestOptions = {}) {
    return this.request<T>('POST', path, { ...opts, body });
  }

  async upload<T>(path: string, form: FormData, opts: RequestOptions = {}) {
    return this.request<T>('POST', path, { ...opts, body: form });
  }

  async request<T>(method: string, path: string, opts: RequestOptions = {}): Promise<T> {
    const attempts = method === 'GET' ? (this.config.retries ?? 2) + 1 : 1;
    let lastError: unknown;
    for (let attempt = 0; attempt < attempts; attempt++) {
      try {
        return await this.once<T>(method, path, opts);
      } catch (error) {
        lastError = error;
        const retryable = error instanceof ApiError && error.isRetryable;
        if (!retryable || attempt === attempts - 1 || opts.signal?.aborted) throw error;
        await new Promise((r) => setTimeout(r, 300 * 2 ** attempt));
      }
    }
    throw lastError;
  }

  private async once<T>(method: string, path: string, opts: RequestOptions): Promise<T> {
    const url = new URL(path.replace(/^\//, ''), this.config.baseUrl.replace(/\/?$/, '/'));
    for (const [key, value] of Object.entries(opts.query ?? {})) {
      if (value !== undefined) url.searchParams.set(key, String(value));
    }

    const headers: Record<string, string> = { Accept: 'application/json', ...this.config.headers, ...opts.headers };
    const token = await this.config.getAccessToken?.();
    if (token) headers.Authorization = `Bearer ${token}`;

    let body: BodyInit | undefined;
    if (opts.body instanceof FormData) body = opts.body;
    else if (opts.body !== undefined) {
      headers['Content-Type'] = 'application/json';
      body = JSON.stringify(opts.body);
    }

    const timeout = new AbortController();
    const timer = setTimeout(() => timeout.abort(), this.config.timeoutMs ?? 15000);
    const onAbort = () => timeout.abort();
    opts.signal?.addEventListener('abort', onAbort, { once: true });

    try {
      const response = await this.fetchImpl(url, { method, headers, body, signal: timeout.signal });
      const text = await response.text();
      const data = text ? safeJson(text) : undefined;
      if (!response.ok) {
        const problem = (data ?? {}) as { message?: string; title?: string; code?: string };
        throw new ApiError(problem.message ?? problem.title ?? response.statusText, response.status, problem.code, data);
      }
      return data as T;
    } catch (error) {
      if (error instanceof ApiError) throw error;
      if (opts.signal?.aborted) throw new DOMException('Aborted', 'AbortError');
      throw new ApiError(timeout.signal.aborted ? 'Request timed out' : 'Network error', 0, undefined, error);
    } finally {
      clearTimeout(timer);
      opts.signal?.removeEventListener('abort', onAbort);
    }
  }
}

function safeJson(text: string): unknown {
  try {
    return JSON.parse(text);
  } catch {
    return { message: text };
  }
}

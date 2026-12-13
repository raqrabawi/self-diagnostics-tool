# Connecting real systems

The app is split into three layers:

1. **Screens** (`src/screens`) render state and dispatch user intents.
2. **Journey logic** (`src/features/diagnostics/flow.ts`) is a pure reducer
   that decides the next screen. It has no I/O and is unit tested.
3. **Services** (`src/services`) are the only code that talks to the outside
   world, through the interfaces in `ports.ts`.

Diagnostic decisions (is it billing, a network fault, or the customer's
setup?) belong to the backend behind `DiagnosticsService`. The mock version
lives in `services/mock/scenarios.ts` only so the demo can show every result
screen.

## Option A: one API gateway (recommended)

Expose the endpoints in `openapi.yaml` from a gateway or backend-for-frontend
that calls the internal systems. Then set:

```bash
VITE_API_MODE=http
VITE_API_BASE_URL=https://<gateway>/self-diagnostics/v1
```

Keeping secrets and vendor credentials in the gateway means the browser only
ever holds the customer's own session token.

## Option B: adapter per system

Write a class or factory that implements one port, and pass it through
`overrides`:

```ts
import type { DeviceService } from '@/services/ports';

export function createAcmeRouterAdapter(sdk: AcmeRouterSdk): DeviceService {
  return {
    async getRouterStatus(subscriberId) {
      const cpe = await sdk.devices.find({ subscriberId });
      return {
        online: cpe.connectionState === 'UP',
        opticalSignalDbm: cpe.ponRxPower,
        connectedDevices: cpe.hosts.length,
        lights: { power: 'on', internet: cpe.connectionState === 'UP' ? 'on' : 'red' },
      };
    },
    runSpeedTest: (subscriberId, signal) => sdk.diagnostics.speedTest({ subscriberId, signal }),
  };
}
```

Map vendor payloads to the domain types inside the adapter so no screen
changes.

## Diagnostic runs

`POST /diagnostics/runs` starts a run and returns `{ runId }`. The HTTP adapter
polls `GET /diagnostics/runs/{runId}` every second until `status` is
`completed` or `failed`. If the backend can stream (SSE or WebSocket), replace
the loop in `createHttpDiagnostics` and keep emitting the same `ScanEvent`s.

## Demo labels

`services.isDemo` is true while diagnostics or billing use mock adapters. The
UI then shows "sample" wording and disclaimers; with real adapters those are
hidden automatically.

## Checklist when connecting a system

- Implement the port, or the endpoints in `openapi.yaml`.
- Return localized text (`{ en, ar }`) for any copy the backend owns.
- Keep amounts as numbers with a currency, and dates as ISO strings.
- Add tests next to `src/__tests__/services.test.ts` with a fake `fetch`.

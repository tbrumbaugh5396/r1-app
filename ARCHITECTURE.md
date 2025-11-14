R1 App Architecture (Clean Architecture Overview)

Purpose
This document explains how the client and server are structured around clean architecture so contributors can navigate, change and extend the system confidently.

Layers and Directories
- Web (React + Vite + TypeScript)
  - src/presentation/: UI components, pages, and context. These render data and raise events. No direct backend knowledge.
  - src/App.tsx + src/routes.tsx: top-level shell and routing.
- Native (React Native)
  - App.tsx uses the shared core package; platform-specific storage wiring lives here.
- Core (shared domain/application code)
  - src/application/services/: Thin service modules that orchestrate calls and adapt responses for the UI. Knows API shapes, not transport details.
  - src/infrastructure/: Platform specifics (HTTP base URL, storage port). Swappable without changing UI.
- Server (Express + TypeScript)
  - interfaces/http/: Express routing only. Parses HTTP, delegates to use cases, returns JSON.
  - application/: Use cases (business flows) and ports (interfaces) that define what the domain needs from infrastructure.
  - domain/: Core types and models. No framework imports.
  - infrastructure/: Adapters implementing ports. Here we wire the mock DB to the application layer.

Key Principles
- Dependency direction: presentation → application → domain. Infrastructure sits on the side and is injected via interfaces/ports.
- Stable domain: business types live in domain and do not depend on frameworks.
- Testability: use cases depend on ports, so we can test them with in‑memory fakes.
- Replaceability: infrastructure (HTTP, DB, SDKs) is swappable by implementing the same ports.

How data flows (example: water tracking)
1. Client UI (e.g., `web/src/presentation/components/WaterIntakeVariants.tsx`) calls shared services from `core/src/application/services/waterService.ts`
2. waterService uses `core/src/infrastructure/http/apiClient.ts` to hit server endpoints
3. Server interfaces/http/router.ts maps routes to application/usecases (e.g., getWaterToday)
4. Use case relies on application/ports/repositories.ts interfaces and calls the water repository
5. infrastructure/db/mockAdapters.ts implements those ports with mockDb
6. domain/types.ts defines WaterLog and related types used across layers

Adding a new feature
Client (web/native):
1) Add (or extend) a service in core/src/application/services that calls existing or new endpoints.
2) Use that service inside a presentation component/page (web/src/presentation or native screens).
3) If you need new endpoints, coordinate response shapes with the server and keep the component free of transport concerns.

Server:
1) Define or reuse domain types in server/src/domain/types.ts
2) Create a use case in server/src/application/usecases that accepts Ports and returns plain data
3) If new persistence or integration is needed, add a method to the relevant port interface in server/src/application/ports/repositories.ts
4) Implement that port in server/src/infrastructure/... (e.g., db adapter, SDK adapter)
5) Expose the use case via server/src/interfaces/http/router.ts

API versioning
We label APIs using MAJOR.MINOR.PATCH. MINOR/PATCH changes must be backward‑compatible. For breaking changes, bump MAJOR and keep the older version available during a transition period so existing clients keep working.

Local development
- Web: web/ (Vite dev server)
- Core: core/ (shared services + infra used by both web and native)
- Native: native/ (React Native scaffold using core services)
- Server: server/ (Express). Starts on port 4000 and will auto‑increment if in use.

Notes
- Mock data is in memory; restart resets state.
- Replace mock adapters with real implementations by implementing the same port interfaces.

Transition plan (web/native)
- Core contains application services and HTTP config used by both web and native.
- Native is a scaffolded React Native app demonstrating reuse of the water service.
- Next steps: continue fleshing out native screens that mirror web pages, and introduce real storage backends (e.g., AsyncStorage) via the storage port.



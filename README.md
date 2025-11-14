# R1 App (Web + Native + Mock API)

This monorepo contains:
- `core/`: shared services + infrastructure used by every frontend
- `web/`: React (Vite + TypeScript) presentation layer
- `native/`: React Native scaffold that consumes the shared core package
- `server/`: Express mock API following a lightweight clean architecture

Install and run (three terminals)
```
cd server && npm install && npm run dev
```
```
cd core && npm install
```
```
cd web && npm install && npm run dev
```

Optionally, run the native scaffold (`cd native && npm install && npx expo start`) once a full RN toolchain is ready.

- Server: `http://localhost:4000`
- Web: `http://localhost:5173`

Configuration
- API base: `core/src/infrastructure/config.ts` (or set `VITE_API_BASE`)
- Mock DB seeds: `server/src/infrastructure/db/mockDb.ts`

Notes
- Data is in-memory; restart resets state.
- Endpoints include athletes, forecast (7–14d), team distribution, messages, water tracking, etc.

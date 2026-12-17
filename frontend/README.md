# TaskFlow Frontend

Interactive React + Vite DSA Visualizer for the TaskFlow C++17 + SQLite3 backend.

## Running in Fixture Mode (without C++ HTTP server)

```powershell
$env:VITE_USE_FIXTURES="true"
npm run dev
```

## Running against the C++ HTTP Bridge

Start the C++ HTTP server on `http://localhost:8080`, then run:

```powershell
npm run dev
```

Vite proxies `/api/*` to `http://localhost:8080` (configurable via `VITE_API_BASE_URL`).

## Build & Lint

```powershell
npm run build
npm run lint
```

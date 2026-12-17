# TaskFlow

TaskFlow – Task Planner and Priority-Based Scheduler in C++17 (with SQLite3) and a React + Vite DSA Visualizer frontend.

## Project Structure

- `cpp/` — C++17 DSA backend (`LinkedList`, `HashTable`, `MaxHeap`, `BST`), SQLite3 database, and HTTP integration server.
- `frontend/` — React + Vite interactive DSA visualizer UI.
- `docs/` — Shared project documentation.

## C++ Backend (from `cpp/`)

```powershell
cd cpp
cmake -B build -G "Ninja" -DCMAKE_EXPORT_COMPILE_COMMANDS=ON
cmake --build build
.\build\taskflow.exe
```

To run the HTTP integration server on `http://localhost:8080`:

```powershell
cd cpp
.\integration\taskflow_server.exe
```

## Frontend (from `frontend/`)

```powershell
cd frontend
npm install
npm run dev
```

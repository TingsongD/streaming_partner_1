# streaming_partner_1

A small **Streaming Partner** dashboard for tracking streaming partners and their live viewership.
It is a Node.js + Express app that serves a JSON API and a static web dashboard.

## Requirements

- Node.js >= 20 (developed against Node 22)
- npm

## Getting started

```bash
npm ci        # install dependencies
npm run dev   # start the dev server (auto-reload) on http://localhost:3000
```

Then open http://localhost:3000 in your browser.

For a non-watch server use `npm start`.

## Scripts

| Command | Description |
| --- | --- |
| `npm run dev` | Start the server with auto-reload (`node --watch`). |
| `npm start` | Start the server. |
| `npm test` | Run the API/unit tests (`node --test`). |

## API

| Method | Path | Description |
| --- | --- | --- |
| `GET` | `/api/health` | Service health check. |
| `GET` | `/api/stats` | Aggregate stats (partners, live count, viewers). |
| `GET` | `/api/partners` | List partners, sorted by live status then viewers. |
| `POST` | `/api/partners` | Add a partner (`{ name, platform, viewers?, live? }`). |

Data is stored in memory and reseeds on restart.

## Project layout

```
server/        Express app, routes, and in-memory store
public/        Static dashboard (HTML/CSS/JS)
test/          API tests (node:test)
```

## Cloud Agent environment

`.cursor/environment.json` installs dependencies with `npm ci` and runs the dev
server (`npm run dev`) on port 3000 in a persistent terminal.

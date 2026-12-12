# Advanced Data Analytics Dashboard
**Advanced Data Analytics Dashboard** · Category: Frontend

> The repository contains the first implementation batch. It has not been deployed.

## Project target
An interactive dashboard with more than 15 D3.js chart types and real-time streaming.

## Targets not yet verified
- WCAG 2.1 AA accessible components
- 97/100 Lighthouse with Virtual Scrolling
- Customizable widget system with drag-and-drop

## Role
Frontend Developer: building interfaces, state management, API integration, performance optimization, and user experience.

## Technologies
React, TypeScript, D3.js, Chart.js, TanStack Query, Tailwind CSS, WebSockets, Recharts

Details in [TECHSTACK.md](./TECHSTACK.md).

## Implemented in batch 1

- React and TypeScript application shell with English and Arabic (RTL) layouts.
- Node serves the built app, `/health`, `/api/summary`, and `/ws`. The server generates the sample metrics; they are not external telemetry.
- GitHub Actions runs the Docker build, including the frontend and server tests. Deployment is manual and has not started.

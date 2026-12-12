# Advanced Data Analytics Dashboard
**Advanced Data Analytics Dashboard** · Category: Frontend

> The dashboard uses generated sample data, not customer activity.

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

## Implemented

- React and TypeScript interface with 16 D3 chart views, a data table, and English and Arabic (RTL) layouts.
- Reorder three widgets by dragging or with the move buttons. Read 1,000 generated history records in a windowed list or a paged table.
- Node serves the built app, `/health`, `/api/summary`, and `/ws`. The server generates the sample metrics; they are not external telemetry.
- GitHub Actions runs the Docker build, including the frontend and server tests. Deployment is manual.

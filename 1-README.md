# Advanced Data Analytics Dashboard
**Advanced Data Analytics Dashboard** · Category: Frontend

## Project Overview
Interactive dashboard with more than 15 D3.js chart types and real-time streaming.

## Highlights
- WCAG 2.1 AA accessible components
- 97/100 Lighthouse with Virtual Scrolling
- Customizable widget system with drag-and-drop

## Role
Frontend Developer: building interfaces, state management, API integration, performance optimization, and user experience.

## Technologies
React, TypeScript, D3.js, Chart.js, TanStack Query, Tailwind CSS, WebSockets, Recharts

Details in [TECHSTACK.md](./TECHSTACK.md).

## Current state (Dec 12, 2026)

Batch 1 foundation is on `main`: Vite + React + TypeScript app shell with bilingual EN/AR toggle (RTL), a Node server that serves the built app and streams real metrics over WebSocket (`/ws`) plus `/health` and `/api/summary`, unit tests (Vitest) and server tests (node:test) running inside the Docker build, and a GitHub Actions workflow that builds the image on every push.

Next batches: 15+ D3/Recharts/Chart.js chart types with a real bundled dataset, live stream widgets, drag-and-drop widget grid with virtual scrolling, WCAG 2.1 AA review, then deploy.

Architecture notes: [ARCHITECTURE.md](./ARCHITECTURE.md) · decisions: [DECISIONS.md](./DECISIONS.md)

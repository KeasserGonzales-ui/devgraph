# DevGraph

DevGraph is a graph-based developer knowledge application built for the Wexa AI CognoDB assessment.

It uses CognoDB through the Neo4j driver and provides a REST API for graph exploration, search, node details, and label filtering.

The frontend provides an interactive graph interface with search, label filters, node details, and connected-node navigation.
## Tech Stack

### Backend

- Node.js
- TypeScript
- Express
- Neo4j Driver
- CognoDB
- dotenv
- CORS

### Frontend

- React
- TypeScript
- Vite
- SVG-based graph visualization

## Project Structure

```text
devgraph/
├── backend/
│   ├── src/
│   │   ├── config/
│   │   ├── controllers/
│   │   ├── routes/
│   │   ├── services/
│   │   └── types/
│   ├── .env.example
│   ├── package.json
│   └── tsconfig.json
│
├── frontend/
│   ├── src/
│   │   ├── api/
│   │   ├── assets/
│   │   ├── types/
│   │   ├── App.tsx
│   │   └── App.css
│   ├── .env.example
│   ├── package.json
│   └── vite.config.ts
│
└── README.md

## Graph Data Model

The graph uses three node labels:

- `Person`
- `Project`
- `Technology`

The supported relationship types are:

- `WORKED_ON`
- `USES`
- `KNOWS`
- `WORKS_WITH`

Current graph:

```text
(Person)
Keasser Dune
     |
     | WORKED_ON
     v
(Project)
DevGraph
     |
     | USES
     v
(Technology)
TypeScript

## Seeded Graph Data

### Person

```text
id: person-001
name: Keasser Dune
role: Full Stack Developer

## Backend API

Backend runs locally on:

`http://localhost:5000`

### Health Check

```http
GET /api/health

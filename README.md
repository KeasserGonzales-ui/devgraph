# DevGraph

DevGraph is a graph-based developer knowledge application built for the Wexa AI CognoDB assessment.

## Use Case

DevGraph models the relationships between developers, projects, and technologies.

A user can explore who worked on a project, which technologies a project uses, search the graph, filter nodes by type, inspect node details, and navigate through connected nodes.

The current example graph represents:

```text
Keasser Dune
    ↓ WORKED_ON
DevGraph
    ↓ USES
TypeScript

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
│   │   ├── types/
│   │   └── seed.ts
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

### Nodes

The graph uses three node labels:

- `Person`
- `Project`
- `Technology`

### Relationships

The current relationship types are:

- `WORKED_ON`
- `USES`
- `KNOWS`
- `WORKS_WITH`

### Data Model Diagram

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

## Seed Data & Cypher Queries

### Seed Script

The repository includes a runnable seed script that creates the example graph data in CognoDB.

From the backend directory:

```bash
npm run seed

## CognoDB Setup

1. Create a CognoDB Cloud account at:

   https://console.cognodb.com/signup

2. Create a free `c0` instance and choose a region.

3. Copy the generated connection details. The backend uses the official Neo4j driver with:
   - CognoDB Bolt URI
   - username: `cognodb`
   - generated password

4. Store the connection details in `backend/.env`.

### Backend Environment

Create:

```text
backend/.env

## Setup & Run

### Backend

```bash
cd backend
npm install
npm run seed
npm run dev

## API Endpoints

### Health Check

```http
GET /api/health

## Application Features

The web application provides an interactive graph exploration experience.

### Graph Visualization

Displays:

- People
- Projects
- Technologies
- Relationships between nodes

### Search

Users can search graph nodes by values such as names, roles, descriptions, categories, and IDs.

### Label Filters

Users can filter the graph by:

- Person
- Project
- Technology

### Node Details

Selecting a node opens a detail panel showing:

- Node label
- Node properties
- Connected nodes
- Relationships

### Connected Node Navigation

Connected nodes in the detail panel are clickable, allowing users to navigate through the graph.

Example:

```text
TypeScript
    ↓
DevGraph
    ↓
Keasser Dune

## Validation & Error Handling

The backend validates graph label filters and returns appropriate HTTP errors.

Examples:

```text
Invalid graph label
→ 400 Bad Request

Unknown graph node
→ 404 Not Found

## Screenshots

### Graph Overview

![DevGraph graph overview](docs/screenshots/graph-overview.png)

### Search and Node Details

![DevGraph node detail panel](docs/screenshots/graph-node-detail-panel.png)

### Label Filtering

![DevGraph label filtering](docs/screenshots/graph-label-filter.png)

## Submission Notes

The application is designed to demonstrate graph-based exploration of developers, projects, technologies, and their relationships using CognoDB.

The repository includes:

- Full application source code
- Runnable seed script
- Parameterized Cypher queries
- Graph data model documentation
- Setup and run instructions
- UI screenshots

The CognoDB instance should remain running for evaluation while the application is being reviewed.

## Live Demo

### Hosted Frontend

https://devgraph-1-wrpk.onrender.com

### Backend Health Check

https://devgraph-4eon.onrender.com/api/health

### GitHub Repository

https://github.com/KeasserGonzales-ui/devgraph

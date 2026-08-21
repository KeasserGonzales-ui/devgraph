import { useEffect, useState, type FormEvent } from "react";
import { apiFetch } from "./api/client";
import type { GraphData, GraphNode } from "./types/graph";
import "./App.css";

const nodePositions: Record<string, { x: number; y: number }> = {
  "person-001": { x: 180, y: 280 },
  "project-001": { x: 450, y: 180 },
  "technology-001": { x: 720, y: 280 },
};

interface SearchResponse {
  success: true;
  data: GraphNode[];
}

function getNodeName(node: GraphNode): string {
  const name = node.properties.name;

  return typeof name === "string" ? name : node.id;
}

function getNodeLabel(node: GraphNode): string {
  return node.labels[0] ?? "Node";
}

function App() {
  const [graph, setGraph] = useState<GraphData | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [searchResults, setSearchResults] = useState<GraphNode[]>([]);
  const [searching, setSearching] = useState(false);
  const [searchError, setSearchError] = useState<string | null>(null);

  useEffect(() => {
    async function loadGraph() {
      try {
        const response = await apiFetch<{ success: true; data: GraphData }>(
          "/api/graph",
        );

        setGraph(response.data);
      } catch (requestError) {
        console.error("Failed to load graph:", requestError);
        setError("Failed to load graph data.");
      }
    }

    loadGraph();
  }, []);

  async function handleSearch(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const query = searchQuery.trim();

    if (!query) {
      setSearchResults([]);
      setSearchError(null);
      return;
    }

    setSearching(true);
    setSearchError(null);

    try {
      const response = await apiFetch<SearchResponse>(
        `/api/graph/search?q=${encodeURIComponent(query)}`,
      );

      setSearchResults(response.data);
    } catch (requestError) {
      console.error("Graph search failed:", requestError);
      setSearchResults([]);
      setSearchError("Failed to search the graph.");
    } finally {
      setSearching(false);
    }
  }

  return (
    <main className="graph-page">
      <header className="graph-header">
        <div>
          <p className="graph-eyebrow">DevGraph</p>
          <h1>Developer Knowledge Graph</h1>
          <p className="graph-description">
            Explore people, projects, technologies, and their relationships.
          </p>
        </div>
      </header>

      <section className="graph-workspace" aria-label="Graph workspace">
        <div className="graph-toolbar">
          <div className="graph-toolbar-heading">
            <div>
              <h2>Graph</h2>
              <p>
                {graph
                  ? `${graph.nodes.length} nodes · ${graph.relationships.length} relationships`
                  : "Loading graph data..."}
              </p>
            </div>

            <form className="graph-search" onSubmit={handleSearch}>
              <label htmlFor="graph-search-input">Search graph</label>
              <div className="graph-search-controls">
                <input
                  id="graph-search-input"
                  type="search"
                  value={searchQuery}
                  onChange={(event) => setSearchQuery(event.target.value)}
                  placeholder="Search nodes..."
                  autoComplete="off"
                />
                <button type="submit" disabled={searching}>
                  {searching ? "Searching..." : "Search"}
                </button>
              </div>
            </form>
          </div>

          {searchError ? (
            <p className="graph-search-message graph-search-error">
              {searchError}
            </p>
          ) : searchQuery.trim() && !searching ? (
            <div className="graph-search-results">
              <p className="graph-search-message">
                {searchResults.length === 0
                  ? `No nodes found for "${searchQuery.trim()}".`
                  : `${searchResults.length} result${
                      searchResults.length === 1 ? "" : "s"
                    } found.`}
              </p>

              {searchResults.length > 0 && (
                <ul>
                  {searchResults.map((node) => (
                    <li key={node.id}>
                      <strong>{getNodeName(node)}</strong>
                      <span>{getNodeLabel(node)}</span>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          ) : null}
        </div>

        <div className="graph-canvas">
          {error ? (
            <div className="graph-empty-state">
              <span className="graph-empty-icon" aria-hidden="true">
                !
              </span>
              <h2>Unable to load graph</h2>
              <p>{error}</p>
            </div>
          ) : graph ? (
            <svg
              className="graph-svg"
              viewBox="0 0 900 560"
              role="img"
              aria-label="DevGraph visualization"
            >
              <defs>
                <marker
                  id="graph-arrow"
                  markerWidth="10"
                  markerHeight="10"
                  refX="9"
                  refY="3"
                  orient="auto"
                  markerUnits="strokeWidth"
                >
                  <path d="M0,0 L0,6 L9,3 z" fill="currentColor" />
                </marker>
              </defs>

              {graph.relationships.map((relationship) => {
                const from = nodePositions[relationship.from];
                const to = nodePositions[relationship.to];

                if (!from || !to) {
                  return null;
                }

                return (
                  <g
                    key={`${relationship.from}-${relationship.to}-${relationship.type}`}
                    className="graph-relationship"
                  >
                    <line
                      x1={from.x}
                      y1={from.y}
                      x2={to.x}
                      y2={to.y}
                      markerEnd="url(#graph-arrow)"
                    />
                    <text
                      x={(from.x + to.x) / 2}
                      y={(from.y + to.y) / 2 - 12}
                      textAnchor="middle"
                    >
                      {relationship.type}
                    </text>
                  </g>
                );
              })}

              {graph.nodes.map((node) => {
                const position = nodePositions[node.id];

                if (!position) {
                  return null;
                }

                return (
                  <g
                    key={node.id}
                    className="graph-node"
                    transform={`translate(${position.x}, ${position.y})`}
                  >
                    <circle r="58" />
                    <text
                      className="graph-node-label"
                      textAnchor="middle"
                      y="-6"
                    >
                      {getNodeLabel(node)}
                    </text>
                    <text
                      className="graph-node-name"
                      textAnchor="middle"
                      y="18"
                    >
                      {getNodeName(node)}
                    </text>
                  </g>
                );
              })}
            </svg>
          ) : (
            <div className="graph-empty-state">
              <span className="graph-empty-icon" aria-hidden="true">
                ◇
              </span>
              <h2>Loading graph</h2>
              <p>Retrieving graph data from the DevGraph API.</p>
            </div>
          )}
        </div>
      </section>
    </main>
  );
}

export default App;
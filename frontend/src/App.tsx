import { useEffect, useState, type FormEvent } from "react";
import { apiFetch } from "./api/client";
import type {
  GraphData,
  GraphNode,
  GraphNodeDetail,
  GraphNodeLabel,
} from "./types/graph";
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
  const [selectedNode, setSelectedNode] = useState<GraphNodeDetail | null>(
    null,
  );
  const [loadingNodeDetail, setLoadingNodeDetail] = useState(false);
  const [nodeDetailError, setNodeDetailError] = useState<string | null>(null);
  const [selectedLabel, setSelectedLabel] = useState<GraphNodeLabel | "All">(
    "All",
  );
  const [filtering, setFiltering] = useState(false);
  const [filterError, setFilterError] = useState<string | null>(null);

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
  async function handleLabelFilter(label: GraphNodeLabel | "All") {
    setSelectedLabel(label);
    setFilterError(null);

    setFiltering(true);

    try {
      const endpoint =
        label === "All"
          ? "/api/graph"
          : `/api/graph/filter?label=${encodeURIComponent(label)}`;

      const response = await apiFetch<{ success: true; data: GraphData }>(
        endpoint,
      );

      setGraph(response.data);
      setSelectedNode(null);
      setNodeDetailError(null);
    } catch (requestError) {
      console.error("Graph label filter failed:", requestError);
      setFilterError("Failed to filter the graph.");
    } finally {
      setFiltering(false);
    }
  }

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

  async function handleNodeClick(nodeId: string) {
    setLoadingNodeDetail(true);
    setNodeDetailError(null);

    try {
      const response = await apiFetch<{
        success: true;
        data: GraphNodeDetail;
      }>(`/api/graph/node/${encodeURIComponent(nodeId)}`);

      setSelectedNode(response.data);
    } catch (requestError) {
      console.error("Failed to load node detail:", requestError);
      setSelectedNode(null);
      setNodeDetailError("Failed to load node details.");
    } finally {
      setLoadingNodeDetail(false);
    }
  }

  function closeNodeDetail() {
    setSelectedNode(null);
    setNodeDetailError(null);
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
            <div className="graph-filter">
              <span className="graph-filter-label">Filter by label</span>

              <div className="graph-filter-controls">
                {(["All", "Person", "Project", "Technology"] as const).map((label) => (
                  <button
                    key={label}
                    type="button"
                    className={selectedLabel === label ? "active" : ""}
                    onClick={() => handleLabelFilter(label)}
                    disabled={filtering}
                  >
                    {label}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {filterError ? (
            <p className="graph-search-message graph-search-error">
              {filterError}
            </p>
          ) : searchError ? (
            <p className="graph-search-message graph-search-error">
              {searchError}
            </p>
          ) : searchQuery.trim() && !searching ? (
            <div className="graph-search-results">
              <p className="graph-search-message">
                {searchResults.length === 0
                  ? `No nodes found for "${searchQuery.trim()}".`
                  : `${searchResults.length} result${searchResults.length === 1 ? "" : "s"
                  } found.`}
              </p>

              {searchResults.length > 0 && (
                <ul>
                  {searchResults.map((node) => (
                    <li key={node.id}>
                      <button
                        type="button"
                        className="graph-search-result"
                        onClick={() => handleNodeClick(node.id)}
                      >
                        <strong>{getNodeName(node)}</strong>
                        <span>{getNodeLabel(node)}</span>
                      </button>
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
          ) : graph && graph.nodes.length > 0 ? (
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
                    role="button"
                    tabIndex={0}
                    aria-label={`View details for ${getNodeName(node)}`}
                    onClick={() => handleNodeClick(node.id)}
                    onKeyDown={(event) => {
                      if (event.key === "Enter" || event.key === " ") {
                        event.preventDefault();
                        handleNodeClick(node.id);
                      }
                    }}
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
              <h2>No graph data</h2>
              <p>No nodes are available to display.</p>
            </div>
          )}

          {loadingNodeDetail && (
            <aside className="graph-detail-panel" aria-live="polite">
              <p>Loading node details...</p>
            </aside>
          )}

          {!loadingNodeDetail && nodeDetailError && (
            <aside className="graph-detail-panel" aria-live="assertive">
              <button
                type="button"
                className="graph-detail-close"
                onClick={closeNodeDetail}
                aria-label="Close node details"
              >
                ×
              </button>
              <h2>Unable to load node</h2>
              <p>{nodeDetailError}</p>
            </aside>
          )}

          {!loadingNodeDetail && selectedNode && (
            <aside className="graph-detail-panel" aria-label="Node details">
              <button
                type="button"
                className="graph-detail-close"
                onClick={closeNodeDetail}
                aria-label="Close node details"
              >
                ×
              </button>

              <p className="graph-detail-label">
                {getNodeLabel(selectedNode.node)}
              </p>
              <h2>{getNodeName(selectedNode.node)}</h2>
              <p className="graph-detail-id">{selectedNode.node.id}</p>

              <section className="graph-detail-section">
                <h3>Properties</h3>
                <dl>
                  {Object.entries(selectedNode.node.properties).map(
                    ([key, value]) => (
                      <div key={key}>
                        <dt>{key}</dt>
                        <dd>{String(value)}</dd>
                      </div>
                    ),
                  )}
                </dl>
              </section>

              <section className="graph-detail-section">
                <h3>
                  Connected nodes ({selectedNode.connectedNodes.length})
                </h3>

                {selectedNode.connectedNodes.length > 0 ? (
                  <ul className="graph-connected-list">
                    {selectedNode.connectedNodes.map((node) => (
                      <li key={node.id}>
                        <button
                          type="button"
                          className="graph-connected-node"
                          onClick={() => handleNodeClick(node.id)}
                        >
                          <strong>{getNodeName(node)}</strong>
                          <span>{getNodeLabel(node)}</span>
                        </button>
                      </li>
                    ))}
                  </ul>
                ) : (
                  <p>No connected nodes.</p>
                )}
              </section>

              <section className="graph-detail-section">
                <h3>
                  Relationships ({selectedNode.relationships.length})
                </h3>

                {selectedNode.relationships.length > 0 ? (
                  <ul className="graph-connected-list">
                    {selectedNode.relationships.map((relationship) => (
                      <li
                        key={`${relationship.from}-${relationship.to}-${relationship.type}`}
                      >
                        <strong>{relationship.type}</strong>
                        <span>
                          {relationship.from} → {relationship.to}
                        </span>
                      </li>
                    ))}
                  </ul>
                ) : (
                  <p>No relationships.</p>
                )}
              </section>
            </aside>
          )}
        </div>
      </section>
    </main>
  );
}

export default App;
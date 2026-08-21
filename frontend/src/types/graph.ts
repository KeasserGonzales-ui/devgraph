export type GraphNodeLabel = "Person" | "Project" | "Technology";

export type RelationshipType =
  | "WORKED_ON"
  | "USES"
  | "KNOWS"
  | "WORKS_WITH";

export interface GraphNode {
  id: string;
  labels: GraphNodeLabel[];
  properties: Record<string, unknown>;
}

export interface GraphRelationship {
  type: RelationshipType;
  from: string;
  to: string;
}

export interface GraphData {
  nodes: GraphNode[];
  relationships: GraphRelationship[];
}

export interface GraphNodeDetail {
  node: GraphNode;
  connectedNodes: GraphNode[];
  relationships: GraphRelationship[];
}

export interface ApiSuccessResponse<T> {
  success: true;
  data: T;
}

export interface ApiErrorResponse {
  success: false;
  message: string;
}
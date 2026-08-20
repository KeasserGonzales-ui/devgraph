export type GraphNodeLabel = "Person" | "Project" | "Technology";

export interface PersonNode {
  id: string;
  name: string;
  role?: string;
}

export interface ProjectNode {
  id: string;
  name: string;
  description?: string;
}

export interface TechnologyNode {
  id: string;
  name: string;
  category?: string;
}

export type RelationshipType =
  | "WORKED_ON"
  | "USES"
  | "KNOWS"
  | "WORKS_WITH";

export interface GraphRelationship {
  type: RelationshipType;
  from: string;
  to: string;
}
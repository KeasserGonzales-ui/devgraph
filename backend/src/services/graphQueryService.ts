import driver from "../config/database";
import type {
  GraphNodeLabel,
  GraphRelationship,
} from "../types/graph";

export interface GraphNode {
  id: string;
  labels: GraphNodeLabel[];
  properties: Record<string, unknown>;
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

export async function getGraphData(): Promise<GraphData> {
  const session = driver.session();

  try {
    const result = await session.run(`
      MATCH (n)
      OPTIONAL MATCH (n)-[r]->(m)
      RETURN n, r, m
    `);

    const nodes = new Map<string, GraphNode>();
    const relationships = new Map<string, GraphRelationship>();

    for (const record of result.records) {
      const source = record.get("n");
      const relationship = record.get("r");
      const target = record.get("m");

      if (source) {
        nodes.set(source.elementId, {
          id: source.properties.id,
          labels: source.labels as GraphNodeLabel[],
          properties: source.properties,
        });
      }

      if (target) {
        nodes.set(target.elementId, {
          id: target.properties.id,
          labels: target.labels as GraphNodeLabel[],
          properties: target.properties,
        });
      }

      if (relationship && source && target) {
        relationships.set(relationship.elementId, {
          type: relationship.type,
          from: source.properties.id,
          to: target.properties.id,
        });
      }
    }

    return {
      nodes: Array.from(nodes.values()),
      relationships: Array.from(relationships.values()),
    };
  } finally {
    await session.close();
  }
}

export async function searchGraph(query: string): Promise<GraphNode[]> {
  const session = driver.session();

  try {
    const result = await session.run(
      `
        MATCH (n)
        WHERE
          toLower(coalesce(n.id, "")) CONTAINS toLower($query)
          OR toLower(coalesce(n.name, "")) CONTAINS toLower($query)
          OR toLower(coalesce(n.role, "")) CONTAINS toLower($query)
          OR toLower(coalesce(n.description, "")) CONTAINS toLower($query)
          OR toLower(coalesce(n.category, "")) CONTAINS toLower($query)
        RETURN n
      `,
      { query: query.trim() },
    );

    return result.records.map((record) => {
      const node = record.get("n");

      return {
        id: node.properties.id,
        labels: node.labels as GraphNodeLabel[],
        properties: node.properties,
      };
    });
  } finally {
    await session.close();
  }
}

export async function getGraphNodeDetail(
  id: string,
): Promise<GraphNodeDetail | null> {
  const session = driver.session();

  try {
    const result = await session.run(
      `
        MATCH (n {id: $id})
        OPTIONAL MATCH (n)-[r]-(m)
        RETURN n, r, m
      `,
      { id: id.trim() },
    );

    if (result.records.length === 0) {
      return null;
    }

    const firstNode = result.records[0].get("n");

    const node: GraphNode = {
      id: firstNode.properties.id,
      labels: firstNode.labels as GraphNodeLabel[],
      properties: firstNode.properties,
    };

    const connectedNodes = new Map<string, GraphNode>();
    const relationships = new Map<string, GraphRelationship>();

    for (const record of result.records) {
      const relationship = record.get("r");
      const connectedNode = record.get("m");

      if (!relationship || !connectedNode) {
        continue;
      }

      connectedNodes.set(connectedNode.elementId, {
        id: connectedNode.properties.id,
        labels: connectedNode.labels as GraphNodeLabel[],
        properties: connectedNode.properties,
      });

      const relationshipFrom =
        relationship.startNodeElementId === firstNode.elementId
          ? firstNode.properties.id
          : connectedNode.properties.id;

      const relationshipTo =
        relationship.startNodeElementId === firstNode.elementId
          ? connectedNode.properties.id
          : firstNode.properties.id;

      relationships.set(relationship.elementId, {
        type: relationship.type,
        from: relationshipFrom,
        to: relationshipTo,
      });
    }

    return {
      node,
      connectedNodes: Array.from(connectedNodes.values()),
      relationships: Array.from(relationships.values()),
    };
  } finally {
    await session.close();
  }
}

export async function getGraphByLabel(
  label: GraphNodeLabel,
): Promise<GraphData> {
  const session = driver.session();

  try {
    const result = await session.run(
      `
        MATCH (n:${label})
        OPTIONAL MATCH (n)-[r]->(m)
        RETURN n, r, m
      `,
    );

    const nodes = new Map<string, GraphNode>();
    const relationships = new Map<string, GraphRelationship>();

    for (const record of result.records) {
      const source = record.get("n");
      const relationship = record.get("r");
      const target = record.get("m");

      if (source) {
        nodes.set(source.elementId, {
          id: source.properties.id,
          labels: source.labels as GraphNodeLabel[],
          properties: source.properties,
        });
      }

      if (target) {
        nodes.set(target.elementId, {
          id: target.properties.id,
          labels: target.labels as GraphNodeLabel[],
          properties: target.properties,
        });
      }

      if (relationship && source && target) {
        relationships.set(relationship.elementId, {
          type: relationship.type,
          from: source.properties.id,
          to: target.properties.id,
        });
      }
    }

    return {
      nodes: Array.from(nodes.values()),
      relationships: Array.from(relationships.values()),
    };
  } finally {
    await session.close();
  }
}
export interface TwoHopPath {
  personId: string;
  personName: string;
  projectId: string;
  projectName: string;
  technologyId: string;
  technologyName: string;
}

export async function getTwoHopTechnologyPaths(
  personId: string,
): Promise<TwoHopPath[]> {
  const session = driver.session();

  try {
    const result = await session.run(
      `
        MATCH (person:Person {id: $personId})
              -[:WORKED_ON]->(project:Project)
              -[:USES]->(technology:Technology)
        RETURN
          person.id AS personId,
          person.name AS personName,
          project.id AS projectId,
          project.name AS projectName,
          technology.id AS technologyId,
          technology.name AS technologyName
      `,
      { personId: personId.trim() },
    );

    return result.records.map((record) => ({
      personId: record.get("personId"),
      personName: record.get("personName"),
      projectId: record.get("projectId"),
      projectName: record.get("projectName"),
      technologyId: record.get("technologyId"),
      technologyName: record.get("technologyName"),
    }));
  } finally {
    await session.close();
  }
}

export async function getTechnologiesUsedByPerson(
  personId: string,
): Promise<TwoHopPath[]> {
  const session = driver.session();

  try {
    const result = await session.run(
      `
        MATCH (person:Person {id: $personId})
              -[:WORKED_ON]->(project:Project)
              -[:USES]->(technology:Technology)
        RETURN
          person.id AS personId,
          person.name AS personName,
          project.id AS projectId,
          project.name AS projectName,
          technology.id AS technologyId,
          technology.name AS technologyName
        ORDER BY technology.name
      `,
      { personId: personId.trim() },
    );

    return result.records.map((record) => ({
      personId: record.get("personId"),
      personName: record.get("personName"),
      projectId: record.get("projectId"),
      projectName: record.get("projectName"),
      technologyId: record.get("technologyId"),
      technologyName: record.get("technologyName"),
    }));
  } finally {
    await session.close();
  }
}
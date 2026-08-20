import type { Request, Response } from "express";
import {
  getGraphByLabel,
  getGraphData,
  getGraphNodeDetail,
  searchGraph,
} from "../services/graphQueryService";
import type { GraphNodeLabel } from "../types/graph";

export async function getGraph(
  _req: Request,
  res: Response,
): Promise<void> {
  try {
    const graph = await getGraphData();

    res.json({
      success: true,
      data: graph,
    });
  } catch (error) {
    console.error("Graph query failed:", error);

    res.status(500).json({
      success: false,
      message: "Failed to retrieve graph data",
    });
  }
}

export async function searchGraphNodes(
  req: Request,
  res: Response,
): Promise<void> {
  try {
    const query =
      typeof req.query.q === "string"
        ? req.query.q.trim()
        : "";

    if (!query) {
      res.status(400).json({
        success: false,
        message: "Search query is required",
      });

      return;
    }

    const results = await searchGraph(query);

    res.json({
      success: true,
      data: results,
    });
  } catch (error) {
    console.error("Graph search failed:", error);

    res.status(500).json({
      success: false,
      message: "Failed to search graph",
    });
  }
}

export async function getGraphNode(
  req: Request,
  res: Response,
): Promise<void> {
  try {
    const id =
      typeof req.params.id === "string"
        ? req.params.id.trim()
        : "";

    if (!id) {
      res.status(400).json({
        success: false,
        message: "Node id is required",
      });

      return;
    }

    const result = await getGraphNodeDetail(id);

    if (!result) {
      res.status(404).json({
        success: false,
        message: "Graph node not found",
      });

      return;
    }

    res.json({
      success: true,
      data: result,
    });
  } catch (error) {
    console.error("Graph node detail query failed:", error);

    res.status(500).json({
      success: false,
      message: "Failed to retrieve graph node",
    });
  }
}

export async function getGraphByNodeLabel(
  req: Request,
  res: Response,
): Promise<void> {
  try {
    const label =
      typeof req.query.label === "string"
        ? req.query.label.trim()
        : "";

    const allowedLabels: GraphNodeLabel[] = [
      "Person",
      "Project",
      "Technology",
    ];

    if (!label) {
      res.status(400).json({
        success: false,
        message: "Graph label is required",
      });

      return;
    }

    if (!allowedLabels.includes(label as GraphNodeLabel)) {
      res.status(400).json({
        success: false,
        message: "Invalid graph label",
      });

      return;
    }

    const graph = await getGraphByLabel(label as GraphNodeLabel);

    res.json({
      success: true,
      data: graph,
    });
  } catch (error) {
    console.error("Graph label filter failed:", error);

    res.status(500).json({
      success: false,
      message: "Failed to filter graph",
    });
  }
}
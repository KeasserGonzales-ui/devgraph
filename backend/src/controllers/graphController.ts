import type { Request, Response } from "express";
import {
  getGraphData,
  searchGraph,
} from "../services/graphQueryService";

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
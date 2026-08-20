import type { Request, Response } from "express";
import { getGraphData } from "../services/graphQueryService";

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
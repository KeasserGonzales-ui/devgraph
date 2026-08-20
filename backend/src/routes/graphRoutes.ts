import { Router } from "express";

import {
  getGraph,
  getGraphNode,
  searchGraphNodes,
} from "../controllers/graphController";

const router = Router();

router.get("/", getGraph);
router.get("/search", searchGraphNodes);
router.get("/node/:id", getGraphNode);

export default router;
import { Router } from "express";

import {
  getGraph,
  getGraphByNodeLabel,
  getGraphNode,
  searchGraphNodes,
} from "../controllers/graphController";

const router = Router();

router.get("/", getGraph);
router.get("/search", searchGraphNodes);
router.get("/node/:id", getGraphNode);
router.get("/filter", getGraphByNodeLabel);

export default router;
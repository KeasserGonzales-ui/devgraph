import { Router } from "express";

import {
  getGraph,
  searchGraphNodes,
} from "../controllers/graphController";

const router = Router();

router.get("/", getGraph);
router.get("/search", searchGraphNodes);

export default router;
// FILE: candidate.route.js
import express from "express";
import authMiddleware from "../middlewares/auth.middleware.js";

import {
  getCandidates,
  getCandidate,
  createCandidateController,
  updateCandidateController,
  deleteCandidateController,
} from "../controllers/candidate.controller.js";

const router = express.Router();

router.get("/test", (req, res) => {
  res.send("CANDIDATE ROUTE WORKS");
});

// Only authMiddleware — no role-based authorize
router.get("/", authMiddleware, getCandidates);
router.get("/:id", authMiddleware, getCandidate);

router.post("/", authMiddleware, createCandidateController);
router.put("/:id", authMiddleware, updateCandidateController);
router.delete("/:id", authMiddleware, deleteCandidateController);

export default router;
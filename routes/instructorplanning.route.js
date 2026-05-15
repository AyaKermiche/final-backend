// FILE: instructorplanning.route.js
import express from "express";
import authMiddleware from "../middlewares/auth.middleware.js";
import IPlanningController from "../controllers/iplanning.controller.js";

const router = express.Router();

router.get("/test", (req, res) => res.send("INSTRUCTOR PLANNING ROUTE WORKS"));

// ⚠️ Named routes MUST come before /:instructorId to avoid Express swallowing them

// your feature: GET /api/planning/candidate/:candidateId/available-schedules?date=
router.get("/candidate/:candidateId/available-schedules", authMiddleware, IPlanningController.getAvailableForCandidate);

// GET all schedules
router.get("/", authMiddleware, IPlanningController.getAll);

// GET schedules for one instructor — ?startOfWeek optional
router.get("/:instructorId", authMiddleware, IPlanningController.getByInstructor);

// CREATE single slot or bulk
router.post("/", authMiddleware, IPlanningController.create);

// BULK REPLACE by instructorId
router.put("/:id", authMiddleware, IPlanningController.update);

// DELETE single slot
router.delete("/:id", authMiddleware, IPlanningController.remove);

export default router;
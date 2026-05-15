// FILE: session.route.js
import express from "express";
import authMiddleware from "../middlewares/auth.middleware.js";
import {
  getAllSessionsController,
  getSessionByIdController,
  getSessionsByInstructorController,
  getSessionsByCandidateController,
  createSessionController,
  updateSessionController,
  deleteSessionController,
  getTodaySessionsController,
  getAvailableSlotsController,
} from "../controllers/session.controller.js";

const router = express.Router();

// ⚠️ Named routes MUST come before /:id — otherwise Express matches them as id params

router.get("/today",           authMiddleware, getTodaySessionsController);       // your feature
router.get("/available-slots", authMiddleware, getAvailableSlotsController);      // your feature
router.get("/instructor/:instructorId", authMiddleware, getSessionsByInstructorController);
router.get("/candidate/:candidateId",   authMiddleware, getSessionsByCandidateController);

router.get("/",    authMiddleware, getAllSessionsController);    // supports ?today=true, ?startDate=, etc.
router.get("/:id", authMiddleware, getSessionByIdController);

router.post("/",    authMiddleware, createSessionController);
router.put("/:id",  authMiddleware, updateSessionController);
router.delete("/:id", authMiddleware, deleteSessionController);

export default router;
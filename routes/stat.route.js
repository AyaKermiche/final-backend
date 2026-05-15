import express from "express";
import { getDashboardStatsController } from "../controllers/stat.controller.js";
import authMiddleware from "../middlewares/auth.middleware.js";

const router = express.Router();

// GET /api/dashboard?period=week&revenuePeriod=month
// period: 'week' (default), 'today', 'month' - pour les sessions
// revenuePeriod: 'month' (default), 'total' - pour le revenu
router.get("/", authMiddleware, getDashboardStatsController);

export default router;
// FILE: drivingSchool.route.js
import express from "express";
import authMiddleware from "../middlewares/auth.middleware.js";
import {
  getDrivingSchools,
  getDrivingSchool,
  updateDrivingSchoolController,
} from "../controllers/drivingSchool.controller.js";

const router = express.Router();

// ⚠️ GET "/" before "/:id" — already correct order
router.get("/",    authMiddleware, getDrivingSchools);
router.get("/:id", authMiddleware, getDrivingSchool);

router.put("/:id", authMiddleware, updateDrivingSchoolController);

export default router;
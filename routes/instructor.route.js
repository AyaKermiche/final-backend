// FILE: instructor.route.js
import express from "express";
import authMiddleware from "../middlewares/auth.middleware.js";
import InstructorController from "../controllers/instructor.controller.js";

const router = express.Router();

router.get("/test", (req, res) => {
  res.send("INSTRUCTOR ROUTE WORKS");
});

router.get("/",    authMiddleware, InstructorController.list);
router.get("/:id", authMiddleware, InstructorController.getById);

router.post("/",   authMiddleware, InstructorController.create);
router.put("/:id", authMiddleware, InstructorController.update);

// ⚠️ Must be before /:id catch-all — named segment avoids conflict
router.patch("/:id/password", authMiddleware, InstructorController.updatePassword);

router.delete("/:id", authMiddleware, InstructorController.remove);

export default router;
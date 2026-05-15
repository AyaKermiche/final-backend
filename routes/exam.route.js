// FILE: exam.route.js
import express from "express";
import authMiddleware from "../middlewares/auth.middleware.js";
import ExamController from "../controllers/exam.controller.js";

const router = express.Router();

router.get("/test", (req, res) => {
  res.send("EXAM ROUTE WORKS");
});

// ⚠️ /candidate/:candidateId MUST come before /:id
router.get('/candidate/:candidateId', authMiddleware, ExamController.getByCandidate);

router.get("/",    authMiddleware, ExamController.list);
router.get("/:id", authMiddleware, ExamController.getById);

router.post("/",    authMiddleware, ExamController.create);
router.put("/:id",  authMiddleware, ExamController.update);
router.delete("/:id", authMiddleware, ExamController.remove);

export default router;
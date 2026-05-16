// FILE: admin.route.js
import express from "express";
import authMiddleware from "../middlewares/auth.middleware.js";
import AdminController from "../controllers/admin.controller.js";   // ← default import

const router = express.Router();

router.get("/test", (req, res) => {
  res.send("ADMIN ROUTE WORKS");
});

router.get("/", authMiddleware, AdminController.list);
router.get("/:id", authMiddleware, AdminController.getById);

router.post("/", authMiddleware, AdminController.create);
//router.post("/", AdminController.create);
router.put("/:id", authMiddleware, AdminController.update);
router.delete("/:id", authMiddleware, AdminController.remove);

export default router;
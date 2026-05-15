import dotenv from "dotenv";
dotenv.config();

import express from "express";
import cors from "cors";
import cookieParser from "cookie-parser";
import authRoutes from "./routes/auth.route.js"; // Note le .js
import candidateRoutes from "./routes/candidate.route.js"; 
import sessionRoutes from "./routes/session.route.js"; 
import planningRoutes from "./routes/instructorplanning.route.js"; 
import instructorRoutes from "./routes/instructor.route.js"; 
import adminRoutes from "./routes/admin.route.js"; 
import examRoutes from "./routes/exam.route.js"; 
import paymentRoutes from "./routes/payment.route.js";
import drivingSchoolRoutes from "./routes/drivingSchool.route.js"; 
import  statisticsRouter from "./routes/stat.route.js";
import chatbotRoutes from "./routes/chatbot.route.js";
const app = express();

// MIDDLEWARES (Ordre important)
app.use(cors({
  origin: ["http://localhost:4200"], 
  origin: true,        // Autorise toutes les origines (pratique en dev)
  credentials: true// Remplace par l'URL de ton frontend
 
}));
app.use(express.json()); // <--- Remplis req.body
app.use(cookieParser());

// ROUTES
app.use("/api/auth", authRoutes);
app.use("/api/instructor", instructorRoutes); 
app.use("/api/admin", adminRoutes);
// ROUTES
app.use("/api/payment", paymentRoutes);
app.use("/api/dashboard", statisticsRouter);
app.use("/api/planning", planningRoutes);
app.use("/api/candidate", candidateRoutes); 
app.use("/api/session", sessionRoutes);
app.use("/api/exam", examRoutes);
app.use("/api/driving-school", drivingSchoolRoutes);
app.use("/api/chatbot", chatbotRoutes);
const PORT = 3500;
app.listen(PORT, () => {
  console.log(`🚀 Serveur lancé sur http://localhost:${PORT}`);
});
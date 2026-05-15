// FILE: session.controller.js
import {
  getAllSessions,
  getSessionById,
  getSessionsByInstructor,
  getSessionsByCandidate,
  getTodaySessions,
  getTodaySessionsByInstructor,
  getAvailableSlots,
  createSession,
  updateSession,
  deleteSession,
} from "../services/session.service.js";
import { canBookSessionType } from "../services/session.rules.js";

// GET /api/session
// Supports ?today=true for global today filter, or ?startDate=&endDate=&instructorId= for range
export const getAllSessionsController = async (req, res) => {
  try {
    let sessions;

    if (req.query.today === "true") {
      sessions = await getTodaySessions();
    } else {
      sessions = await getAllSessions(req.query);
    }

    return res.status(200).json(sessions);
  } catch (error) {
    console.error(error);
    return res.status(500).json({ message: "Erreur serveur", error: error.message });
  }
};

// GET /api/session/:id
export const getSessionByIdController = async (req, res) => {
  try {
    const id = Number(req.params.id);

    if (!id) {
      return res.status(400).json({ message: "Missing session id" });
    }

    const session = await getSessionById(id);

    if (!session) {
      return res.status(404).json({ message: "Séance non trouvée" });
    }

    return res.status(200).json(session);
  } catch (error) {
    console.error(error);
    return res.status(500).json({ message: "Erreur serveur", error: error.message });
  }
};

// GET /api/session/instructor/:instructorId
export const getSessionsByInstructorController = async (req, res) => {
  try {
    const sessions = await getSessionsByInstructor(req.params.instructorId);
    return res.status(200).json(sessions);
  } catch (error) {
    console.error(error);
    return res.status(500).json({ message: "Erreur serveur", error: error.message });
  }
};

// GET /api/session/candidate/:candidateId
export const getSessionsByCandidateController = async (req, res) => {
  try {
    const sessions = await getSessionsByCandidate(req.params.candidateId);
    return res.status(200).json(sessions);
  } catch (error) {
    console.error(error);
    return res.status(500).json({ message: "Erreur serveur", error: error.message });
  }
};

// POST /api/session
// Your rule: check canBookSessionType before creating
export const createSessionController = async (req, res) => {
  try {
    const { startTime, endTime, candidateId, instructorId, typeSession, status } = req.body;

    if (!startTime || !endTime || !candidateId || !instructorId) {
      return res.status(400).json({ message: "Champs manquants" });
    }

    const allowed = await canBookSessionType(candidateId, typeSession);
    if (!allowed) {
      return res.status(403).json({
        message: "Vous devez réussir l'examen de code avant de réserver ce type de séance"
      });
    }

    const session = await createSession(req.body);

    return res.status(201).json({
      message: "Session créée avec succès",
      session,
    });
  } catch (error) {
    return res.status(400).json({ message: error.message });
  }
};

// PUT /api/session/:id
export const updateSessionController = async (req, res) => {
  try {
    const session = await updateSession(req.params.id, req.body);
    return res.status(200).json({
      message: "Séance mise à jour avec succès",
      session
    });
  } catch (error) {
    console.error(error);
    const status = error.message.includes("INVALID") ? 400 : 500;
    return res.status(status).json({
      message: error.message || "Erreur lors de la mise à jour",
      error: error.message
    });
  }
};

// DELETE /api/session/:id
export const deleteSessionController = async (req, res) => {
  try {
    await deleteSession(req.params.id);
    return res.status(200).json({ message: "Séance supprimée avec succès" });
  } catch (error) {
    console.error(error);
    return res.status(500).json({
      message: "Erreur lors de la suppression de la séance",
      error: error.message
    });
  }
};

// GET /api/session/today  (your feature — reads logged-in instructor from req.user)
export const getTodaySessionsController = async (req, res) => {
  try {
    const instructorId = req.user.id;
    const sessions = await getTodaySessionsByInstructor(instructorId);
    return res.status(200).json(sessions);
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
};

// GET /api/session/available-slots?candidateId=&date=  (your feature)
export const getAvailableSlotsController = async (req, res) => {
  try {
    const { candidateId, date } = req.query;
    console.log("1. params received:", { candidateId, date });
    const slots = await getAvailableSlots(candidateId, date);
    console.log("2. slots result:", slots);
    return res.status(200).json(slots);
  } catch (error) {
    console.error("3. EXACT ERROR:", error.message);
    console.error("4. STACK:", error.stack);
    return res.status(500).json({ message: error.message, stack: error.stack });
  }
};
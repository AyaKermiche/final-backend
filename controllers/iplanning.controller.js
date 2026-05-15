// FILE: iplanning.controller.js
import {
  getAllSchedules,
  getSchedulesByInstructor,
  getAvailableSchedulesForCandidate,
  createSchedule,
  updateSchedule,
  deleteSchedule,
  updateAllInstructorSchedules,
} from "../services/instructorplanning.service.js";

const IPlanningController = {

  // GET /api/planning
  async getAll(req, res) {
    try {
      const schedules = await getAllSchedules();
      return res.status(200).json({ records: schedules });
    } catch (error) {
      console.error("[IPlanningController.getAll]", error);
      return res.status(500).json({ message: "Erreur serveur" });
    }
  },

  // GET /api/planning/:instructorId
  // ?startOfWeek=YYYY-MM-DD is optional — her frontend sends it, yours doesn't
  async getByInstructor(req, res) {
    try {
      const instructorId = Number(req.params.instructorId);
      const { startOfWeek } = req.query;

      if (isNaN(instructorId) || instructorId <= 0) {
        return res.status(400).json({ message: "ID instructeur invalide" });
      }

      // startOfWeek is optional — service handles both cases
      const schedules = await getSchedulesByInstructor(instructorId, startOfWeek);
      return res.status(200).json(schedules || []);

    } catch (error) {
      console.error("[IPlanningController.getByInstructor]", error);
      return res.status(500).json({ message: "Erreur serveur" });
    }
  },

  // POST /api/planning
  // Accepts single slot OR { schedules: [...] } bulk payload
  async create(req, res) {
    try {
      const data = req.body;

      if (data.schedules && Array.isArray(data.schedules)) {
        const instructorId = data.schedules[0]?.instructorId;

        if (!instructorId) {
          return res.status(400).json({ message: "instructorId manquant dans les données" });
        }

        const result = await updateAllInstructorSchedules(instructorId, data.schedules);
        return res.status(201).json({
          message: "Planning créé avec succès (chaque créneau est une ligne)",
          data: result
        });
      }

      // Single slot
      const schedule = await createSchedule(data);
      return res.status(201).json({
        message: "Créneau créé avec succès",
        data: schedule
      });

    } catch (error) {
      console.error("[IPlanningController.create]", error);
      if (error.message === "TIME_SLOT_CONFLICT") {
        return res.status(409).json({ message: "Conflit de créneau" });
      }
      return res.status(500).json({ message: "Erreur serveur" });
    }
  },

  // PUT /api/planning/:id
  // Accepts array body OR { schedules: [...] } — bulk replace by instructorId
  async update(req, res) {
    try {
      const instructorId = Number(req.params.id);

      if (isNaN(instructorId) || instructorId <= 0) {
        return res.status(400).json({ message: "ID instructeur invalide" });
      }

      const schedules = Array.isArray(req.body) ? req.body : req.body.schedules;

      if (!schedules) {
        return res.status(400).json({
          message: "Données de planning manquantes. Envoyez un tableau ou un objet { schedules: [] }"
        });
      }

      const result = await updateAllInstructorSchedules(instructorId, schedules);
      return res.status(200).json({
        message: "Planning mis à jour avec succès",
        count: result.count
      });

    } catch (error) {
      console.error("[IPlanningController.update]", error);
      return res.status(500).json({ message: "Erreur serveur lors de la mise à jour" });
    }
  },

  // DELETE /api/planning/:id
  async remove(req, res) {
    try {
      const id = Number(req.params.id);

      if (isNaN(id) || id <= 0) {
        return res.status(400).json({ message: "ID invalide" });
      }

      await deleteSchedule(id);
      return res.status(200).json({ message: "Créneau supprimé avec succès" });

    } catch (error) {
      console.error("[IPlanningController.remove]", error);
      return res.status(500).json({ message: "Erreur serveur" });
    }
  },

  // GET /api/planning/candidate/:candidateId/available?date=YYYY-MM-DD  — your feature
  async getAvailableForCandidate(req, res) {
    try {
      const { candidateId } = req.params;
      const { date } = req.query;

      if (!date) {
        return res.status(400).json({ message: "date manquante" });
      }

      const data = await getAvailableSchedulesForCandidate(candidateId, date);
      return res.status(200).json(data);

    } catch (error) {
      console.error("[IPlanningController.getAvailableForCandidate]", error);
      return res.status(500).json({ message: "Erreur serveur" });
    }
  },
};

export default IPlanningController;
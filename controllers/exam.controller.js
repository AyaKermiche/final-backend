// FILE: exam.controller.js
import { ExamService } from '../services/exam.service.js';

const ExamController = {

  // GET /exam  — passes req.query for date filtering, returns { records } wrapper
  async list(req, res) {
    try {
      const records = await ExamService.getAll(req.query);
      res.json({ records });
    } catch (error) {
      console.error('[ExamController.list]', error);
      res.status(500).json({
        message: error.message || 'Internal server error.',
      });
    }
  },

  // GET /exam/:id
  async getById(req, res) {
    try {
      const id = Number(req.params.id);
      if (!Number.isInteger(id) || id <= 0) {
        return res.status(400).json({ message: 'Invalid exam ID.' });
      }

      const record = await ExamService.getOne(id);
      res.json(record);
    } catch (error) {
      console.error('[ExamController.getById]', error);
      res.status(404).json({
        message: error.message || 'Exam not found.',
      });
    }
  },

  // POST /exam
  async create(req, res) {
    try {
      const id = await ExamService.create(req.body);
      res.status(201).json({ id });
    } catch (error) {
      console.error('[ExamController.create]', error);
      res.status(400).json({
        message: error.message || 'Failed to create exam.',
      });
    }
  },

  // PUT /exam/:id
  async update(req, res) {
    try {
      const id = Number(req.params.id);
      if (!Number.isInteger(id) || id <= 0) {
        return res.status(400).json({ message: 'Invalid exam ID.' });
      }

      const count = await ExamService.update(id, req.body);
      res.json({ updated: count });
    } catch (error) {
      console.error('[ExamController.update]', error);
      res.status(400).json({
        message: error.message || 'Failed to update exam.',
      });
    }
  },

  // DELETE /exam/:id
  async remove(req, res) {
    try {
      const id = Number(req.params.id);
      if (!Number.isInteger(id) || id <= 0) {
        return res.status(400).json({ message: 'Invalid exam ID.' });
      }

      const count = await ExamService.delete(id);
      res.json({ deleted: count });
    } catch (error) {
      console.error('[ExamController.remove]', error);
      res.status(400).json({
        message: error.message || 'Failed to delete exam.',
      });
    }
  },

  // GET /exam/candidate/:candidateId  — your feature
  async getByCandidate(req, res) {
    try {
      const candidateId = Number(req.params.candidateId);
      if (!Number.isInteger(candidateId) || candidateId <= 0) {
        return res.status(400).json({ message: 'Invalid candidateId.' });
      }

      const records = await ExamService.getByCandidate(candidateId);
      return res.json(records);
    } catch (error) {
      console.error('[ExamController.getByCandidate]', error);
      return res.status(500).json({
        message: error.message || 'Internal server error.',
      });
    }
  },
};

export default ExamController;
// FILE: instructor.controller.js
import { InstructorService } from '../services/instructor.service.js';

const InstructorController = {

  // GET /instructor
  async list(req, res) {
    try {
      const records = await InstructorService.getAll();
      res.json({ records });
    } catch (error) {
      console.error(error);
      res.status(500).json({ message: error.message || 'Internal server error' });
    }
  },

  // GET /instructor/:id
  async getById(req, res) {
    try {
      const id = Number(req.params.id);
      const record = await InstructorService.getOne(id);
      res.json(record);
    } catch (error) {
      console.error(error);
      res.status(404).json({ message: error.message || 'Instructor not found' });
    }
  },

  // POST /instructor
  async create(req, res) {
    try {
      const id = await InstructorService.create(req.body);
      res.status(201).json({ id });
    } catch (error) {
      console.error(error);
      res.status(400).json({ message: error.message || 'Creation failed' });
    }
  },

  // PUT /instructor/:id
  async update(req, res) {
    try {
      const id = Number(req.params.id);
      const result = await InstructorService.update(id, req.body);
      res.json({ updated: result });
    } catch (error) {
      console.error(error);
      res.status(400).json({ message: error.message || 'Update failed' });
    }
  },

  // DELETE /instructor/:id
  async remove(req, res) {
    try {
      const id = Number(req.params.id);
      const result = await InstructorService.delete(id);
      res.json({ deleted: result });
    } catch (error) {
      console.error(error);
      res.status(400).json({ message: error.message || 'Delete failed' });
    }
  },

  // PATCH /instructor/:id/password  (your feature)
  async updatePassword(req, res) {
    try {
      const id = Number(req.params.id);
      const result = await InstructorService.updatePassword(id, req.body);
      res.json({ updated: result });
    } catch (error) {
      console.error(error);
      res.status(400).json({ message: error.message || 'Password update failed' });
    }
  },
};

export default InstructorController;
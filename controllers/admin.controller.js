// FILE: admin.controller.js
import { AdminService } from '../services/admin.service.js';

const AdminController = {

  // GET /admin
  async list(req, res) {
    try {
      const records = await AdminService.getAll();
      res.json({ records });
    } catch (error) {
      console.error(error);
      res.status(500).json({ message: error.message || 'Internal server error' });
    }
  },

  // GET /admin/:id
  async getById(req, res) {
    try {
      const id = Number(req.params.id);
      const record = await AdminService.getOne(id); // fixed: was getById (doesn't exist)
      res.json(record);
    } catch (error) {
      console.error(error);
      res.status(404).json({ message: error.message || 'Admin not found' });
    }
  },

  // POST /admin
  async create(req, res) {
    try {
      const id = await AdminService.create(req.body);
      res.status(201).json({ id });
    } catch (error) {
      console.error(error);
      res.status(400).json({ message: error.message || 'Creation failed' });
    }
  },

  // PUT /admin/:id
  async update(req, res) {
    try {
      const id = Number(req.params.id);
      const result = await AdminService.update(id, req.body);

      res.json({
        success: true,
        message: 'Mise à jour réussie',
        updated: result,
      });

    } catch (error) {
      console.error('Update Controller Error:', error.message);

      // Her frontend: maps specific errors to HTTP codes
      if (error.message === 'INVALID_CURRENT_PASSWORD') {
        return res.status(401).json({ message: "L'ancien mot de passe est incorrect." });
      }

      if (error.message === 'PASSWORD_CONFIRMATION_MISMATCH') {
        return res.status(400).json({ message: "La confirmation du nouveau mot de passe ne correspond pas." });
      }

      if (error.message === 'CURRENT_PASSWORD_REQUIRED') {
        return res.status(400).json({ message: "Le mot de passe actuel est requis pour changer de mot de passe." });
      }

      // Your frontend: generic error still works fine
      res.status(400).json({ message: error.message || 'La mise à jour a échoué' });
    }
  },

  // DELETE /admin/:id
  async remove(req, res) {
    try {
      const id = Number(req.params.id);
      const result = await AdminService.delete(id);
      res.json({ deleted: result });
    } catch (error) {
      console.error(error);
      res.status(400).json({ message: error.message || 'Delete failed' });
    }
  }
};

export default AdminController;
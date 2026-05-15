// FILE: exam.service.js
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

// Merged: includes both casings so 'En attente' (default) and 'en attente' both pass validation
const ALLOWED_STATUS = ['réussi', 'échoué', 'En attente', 'en attente'];

const CANDIDATE_SELECT = {
  id: true,
  firstName: true,
  lastName: true,
  phone: true,
};

function sanitizeUpdatePayload(data) {
  const forbidden = ['id', 'candidateId', 'createdAt'];
  const clean = { ...data };
  forbidden.forEach((key) => delete clean[key]);
  return clean;
}

export const ExamService = {

  // ── GET ALL ──────────────────────────────────────────────────────────────────
  // Her version: supports optional ?startDate= & ?endDate= filters, orders by examDate asc
  async getAll(filters = {}) {
    const { startDate, endDate } = filters;
    let where = {};

    if (startDate && endDate) {
      where.examDate = {
        gte: new Date(startDate),
        lte: new Date(endDate),
      };
    }

    return prisma.exam.findMany({
      where,
      include: {
        candidate: {
          select: { id: true, firstName: true, lastName: true, phone: true },
        },
      },
      orderBy: { examDate: 'asc' },
    });
  },

  // ── GET ONE ──────────────────────────────────────────────────────────────────
  async getOne(id) {
    const exam = await prisma.exam.findUnique({
      where: { id },
      include: {
        candidate: { select: CANDIDATE_SELECT },
      },
    });

    if (!exam) {
      const err = new Error('Exam not found.');
      err.statusCode = 404;
      throw err;
    }

    return exam;
  },

  // ── CREATE ───────────────────────────────────────────────────────────────────
  async create(data) {
    const { examDate, examType, candidateId, status } = data;

    const missing = ['examDate', 'examType', 'candidateId'].filter(
      (f) => !data[f] || String(data[f]).trim() === ''
    );
    if (missing.length) {
      const err = new Error(`Missing required fields: ${missing.join(', ')}.`);
      err.statusCode = 400;
      throw err;
    }

    const parsedDate = new Date(examDate);
    if (isNaN(parsedDate.getTime())) {
      const err = new Error('Invalid exam date.');
      err.statusCode = 400;
      throw err;
    }

    const parsedCandidateId = Number(candidateId);
    if (!Number.isInteger(parsedCandidateId) || parsedCandidateId <= 0) {
      const err = new Error('Invalid candidateId.');
      err.statusCode = 400;
      throw err;
    }

    // Default to 'En attente' — capital E to match your frontend
    const resolvedStatus = status || 'En attente';
    if (!ALLOWED_STATUS.includes(resolvedStatus)) {
      const err = new Error(`Invalid status. Allowed: ${ALLOWED_STATUS.join(', ')}.`);
      err.statusCode = 400;
      throw err;
    }

    const candidate = await prisma.candidate.findUnique({
      where: { id: parsedCandidateId },
      select: { id: true },
    });
    if (!candidate) {
      const err = new Error('Candidate not found.');
      err.statusCode = 404;
      throw err;
    }

    const exam = await prisma.exam.create({
      data: {
        examDate:    parsedDate,
        examType:    examType.trim(),
        status:      resolvedStatus,
        candidateId: parsedCandidateId,
      },
    });

    return exam.id;
  },

  // ── UPDATE ───────────────────────────────────────────────────────────────────
  async update(id, rawData) {
    const existing = await prisma.exam.findUnique({
      where: { id },
      select: { id: true },
    });
    if (!existing) {
      const err = new Error('Exam not found.');
      err.statusCode = 404;
      throw err;
    }

    const data = sanitizeUpdatePayload(rawData);

    if (Object.keys(data).length === 0) {
      const err = new Error('No valid fields provided for update.');
      err.statusCode = 400;
      throw err;
    }

    const safeData = {};

    if (data.examDate !== undefined) {
      const parsed = new Date(data.examDate);
      if (isNaN(parsed.getTime())) {
        const err = new Error('Invalid exam date.');
        err.statusCode = 400;
        throw err;
      }
      safeData.examDate = parsed;
    }

    if (data.examType !== undefined) {
      if (!String(data.examType).trim()) {
        const err = new Error('examType cannot be empty.');
        err.statusCode = 400;
        throw err;
      }
      safeData.examType = data.examType.trim();
    }

    if (data.status !== undefined) {
      if (!ALLOWED_STATUS.includes(data.status)) {
        const err = new Error(`Invalid status. Allowed: ${ALLOWED_STATUS.join(', ')}.`);
        err.statusCode = 400;
        throw err;
      }
      safeData.status = data.status;
    }

    await prisma.exam.update({ where: { id }, data: safeData });
    return 1;
  },

  // ── DELETE ───────────────────────────────────────────────────────────────────
  async delete(id) {
    const existing = await prisma.exam.findUnique({
      where: { id },
      select: { id: true },
    });
    if (!existing) {
      const err = new Error('Exam not found.');
      err.statusCode = 404;
      throw err;
    }

    await prisma.exam.delete({ where: { id } });
    return 1;
  },

  // ── GET BY CANDIDATE — your feature ─────────────────────────────────────────
  async getByCandidate(candidateId) {
    return prisma.exam.findMany({
      where: { candidateId: Number(candidateId) },
      orderBy: { examDate: 'asc' },
    });
  },
};
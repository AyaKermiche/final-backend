// FILE: session.service.js
import prisma from "../lib/prisma.js";

// Her SESSION_INCLUDE: more candidate fields (email, phone, licenseType) — additive, safe for both frontends
const SESSION_INCLUDE = {
  candidate: {
    select: { id: true, firstName: true, lastName: true, email: true, phone: true, licenseType: true }
  },
  instructor: {
    select: { id: true, firstName: true, lastName: true }
  }
};

// ======================
// GET ALL (with optional filters: startDate, endDate, instructorId)
// ======================
export const getAllSessions = async (filters = {}) => {
  const { startDate, endDate, instructorId } = filters;

  let where = {};

  if (instructorId) {
    where.instructorId = Number(instructorId);
  }

  if (startDate && endDate) {
    where.startTime = {
      gte: new Date(startDate),
      lte: new Date(endDate)
    };
  }

  return await prisma.session.findMany({
    where,
    include: SESSION_INCLUDE,
    orderBy: { startTime: "asc" }
  });
};

// ======================
// GET ALL SESSIONS TODAY (Global — no instructor filter)
// Used by her ?today=true query param
// ======================
export const getTodaySessions = async () => {
  const start = new Date();
  start.setHours(0, 0, 0, 0);

  const end = new Date();
  end.setHours(23, 59, 59, 999);

  return await prisma.session.findMany({
    where: {
      startTime: { gte: start, lte: end }
    },
    include: SESSION_INCLUDE,
    orderBy: { startTime: "asc" }
  });
};

// ======================
// GET BY ID
// ======================
export const getSessionById = async (id) => {
  if (!id || isNaN(id)) throw new Error("INVALID_ID");

  return await prisma.session.findUnique({
    where: { id: Number(id) },
    include: SESSION_INCLUDE
  });
};

// ======================
// GET BY INSTRUCTOR
// ======================
export const getSessionsByInstructor = async (instructorId) => {
  return await prisma.session.findMany({
    where: { instructorId: Number(instructorId) },
    include: SESSION_INCLUDE,
    orderBy: { startTime: "asc" }
  });
};

// ======================
// GET BY CANDIDATE
// ======================
export const getSessionsByCandidate = async (candidateId) => {
  return await prisma.session.findMany({
    where: { candidateId: Number(candidateId) },
    include: SESSION_INCLUDE,
    orderBy: { startTime: "asc" }
  });
};

// ======================
// CREATE
// Accepts both camelCase (startTime) and snake_case (start_time) — handles both frontends
// ======================
export const createSession = async (data) => {
  const startTime = new Date(data.startTime || data.start_time);
  const endTime   = new Date(data.endTime   || data.end_time);

  if (isNaN(startTime.getTime()) || isNaN(endTime.getTime())) {
    throw new Error("INVALID_DATE");
  }

  if (endTime <= startTime) {
    throw new Error("INVALID_TIME_RANGE");
  }

  return await prisma.session.create({
    data: {
      candidateId:  Number(data.candidateId  || data.candidate_id),
      instructorId: Number(data.instructorId || data.instructor_id),
      startTime,
      endTime,
      typeSession: data.typeSession || data.type_session || "Conduite",
      status:      data.status      || "Planifiée",
    },
    include: SESSION_INCLUDE
  });
};

// ======================
// UPDATE
// Her version: validates date parsing + throws NO_DATA_TO_UPDATE
// ======================
export const updateSession = async (id, data) => {
  const updateData = {};

  if (data.start_time) {
    const d = new Date(data.start_time);
    if (isNaN(d.getTime())) throw new Error("INVALID_START_TIME");
    updateData.startTime = d;
  }

  if (data.end_time) {
    const d = new Date(data.end_time);
    if (isNaN(d.getTime())) throw new Error("INVALID_END_TIME");
    updateData.endTime = d;
  }

  if (data.candidate_id != null) {
    updateData.candidateId = Number(data.candidate_id);
  }

  if (data.instructor_id != null) {
    updateData.instructorId = Number(data.instructor_id);
  }

  if (data.type_session) {
    updateData.typeSession = data.type_session;
  }

  if (data.status) {
    updateData.status = data.status;
  }

  if (Object.keys(updateData).length === 0) {
    throw new Error("NO_DATA_TO_UPDATE");
  }

  return await prisma.session.update({
    where: { id: Number(id) },
    data: updateData,
    include: SESSION_INCLUDE
  });
};

// ======================
// DELETE
// ======================
export const deleteSession = async (id) => {
  return await prisma.session.delete({
    where: { id: Number(id) }
  });
};

// ======================
// GET TODAY BY INSTRUCTOR
// Used by your getTodaySessions controller (reads req.user.id)
// ======================
export const getTodaySessionsByInstructor = async (instructorId) => {
  const start = new Date();
  start.setHours(0, 0, 0, 0);

  const end = new Date();
  end.setHours(23, 59, 59, 999);

  return await prisma.session.findMany({
    where: {
      instructorId: Number(instructorId),
      startTime: { gte: start, lte: end }
    },
    include: SESSION_INCLUDE,
    orderBy: { startTime: "asc" }
  });
};

// ======================
// GET AVAILABLE SLOTS (your feature — not in her version)
// ======================
export const getAvailableSlots = async (candidateId, date) => {
  const selectedDate = new Date(date);
  const day = selectedDate.getDay();

  const candidate = await prisma.candidate.findUnique({
    where: { id: Number(candidateId) }
  });

  if (!candidate) throw new Error("CANDIDATE_NOT_FOUND");

  const instructorId = candidate.instructorId;

  const codeExam = await prisma.exam.findFirst({
    where: { candidateId: Number(candidateId), examType: "code" }
  });

  // Handles both with and without accent
  const passedCode = codeExam?.status === "réussi" || codeExam?.status === "reussi";
  const allowedTypes = passedCode ? ["creneau", "conduite"] : ["code"];

  const schedules = await prisma.instructorSchedule.findMany({
    where: {
      instructorId,
      scheduleDay: day,
      isAvailable: true,
      typeWork: { in: allowedTypes }
    }
  });

  const start = new Date(date);
  start.setHours(0, 0, 0, 0);
  const end = new Date(date);
  end.setHours(23, 59, 59, 999);

  const sessions = await prisma.session.findMany({
    where: {
      instructorId,
      startTime: { gte: start, lte: end }
    }
  });

  const slots = schedules.map(s => {
    const rawStart = new Date(s.startTime);
    const rawEnd   = new Date(s.endTime);

    const slotStart = new Date(date);
    slotStart.setHours(rawStart.getUTCHours(), rawStart.getUTCMinutes(), 0, 0);

    const slotEnd = new Date(date);
    slotEnd.setHours(rawEnd.getUTCHours(), rawEnd.getUTCMinutes(), 0, 0);

    return {
      startTime:    slotStart,
      endTime:      slotEnd,
      instructorId: s.instructorId,
      type_work:    s.typeWork
    };
  });

  return slots.filter(slot =>
    !sessions.some(sess =>
      new Date(sess.startTime).getTime() === slot.startTime.getTime()
    )
  );
};
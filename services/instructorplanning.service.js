// FILE: instructorplanning.service.js
import prisma from "../lib/prisma.js";

// ========================
// GET ALL SCHEDULES
// ========================
export const getAllSchedules = async () => {
  return await prisma.instructorSchedule.findMany({
    include: {
      instructor: {
        select: { id: true, firstName: true, lastName: true }
      }
    },
    orderBy: { startTime: "asc" }
  });
};

// ========================
// GET BY INSTRUCTOR
// Supports optional ?startOfWeek for weekly view (her frontend)
// Falls back to all schedules for instructor when not provided (your frontend)
// ========================
export const getSchedulesByInstructor = async (instructorId, startOfWeek) => {
  try {
    // If startOfWeek is provided, filter to that week range
    if (startOfWeek) {
      const start = new Date(startOfWeek);
      start.setHours(0, 0, 0, 0);

      const end = new Date(start);
      end.setDate(end.getDate() + 6);
      end.setHours(23, 59, 59, 999);

      return await prisma.instructorSchedule.findMany({
        where: {
          instructorId: Number(instructorId),
          scheduleDate: { gte: start, lte: end }
        },
        include: {
          instructor: { select: { id: true, firstName: true, lastName: true } }
        },
        orderBy: { startTime: "asc" }
      });
    }

    // No date filter — return all schedules for this instructor (your frontend)
    return await prisma.instructorSchedule.findMany({
      where: { instructorId: Number(instructorId) },
      include: {
        instructor: { select: { id: true, firstName: true, lastName: true } }
      },
      orderBy: { startTime: "asc" }
    });

  } catch (error) {
    console.error("Erreur dans getSchedulesByInstructor:", error);
    throw error;
  }
};

// ========================
// CREATE SCHEDULE
// Her version: accepts string times "HH:mm" + typeWork + scheduleDay conflict check
// ========================
export const createSchedule = async (data) => {
  const { startTime, endTime, typeWork, scheduleDay, instructorId, isAvailable } = data;

  if (!startTime || !endTime) {
    throw new Error("MISSING_TIME_DATA");
  }

  // Conflict check by scheduleDay (her approach — works with string times)
  const conflict = await prisma.instructorSchedule.findFirst({
    where: {
      instructorId: Number(instructorId),
      scheduleDay: Number(scheduleDay),
      AND: [
        { startTime: { lt: endTime } },
        { endTime: { gt: startTime } },
      ],
    },
  });

  if (conflict) {
    throw new Error("TIME_SLOT_CONFLICT");
  }

  return await prisma.instructorSchedule.create({
    data: {
      scheduleDay: Number(scheduleDay),
      startTime: startTime,   // "HH:mm" string
      endTime: endTime,       // "HH:mm" string
      typeWork: typeWork,
      isAvailable: isAvailable ?? true,
      instructorId: Number(instructorId),
    },
    include: {
      instructor: {
        select: { id: true, firstName: true, lastName: true }
      }
    }
  });
};

// ========================
// UPDATE SCHEDULE
// Her version + scheduleDate/scheduleDay sync from yours
// ========================
export const updateSchedule = async (id, data) => {
  const updateData = {};

  if (data.startTime) {
    updateData.startTime = data.startTime;
    // Sync scheduleDate and scheduleDay if a full Date is parseable (your frontend)
    const parsed = new Date(data.startTime);
    if (!isNaN(parsed.getTime())) {
      updateData.scheduleDate = parsed;
      updateData.scheduleDay = parsed.getDay();
    }
  }

  if (data.endTime) {
    updateData.endTime = data.endTime;
  }

  if (data.scheduleDay !== undefined) {
    updateData.scheduleDay = Number(data.scheduleDay);
  }

  if (data.typeWork) {
    updateData.typeWork = data.typeWork;
  }

  if (data.isAvailable !== undefined) {
    updateData.isAvailable = data.isAvailable;
  }

  if (Object.keys(updateData).length === 0) {
    throw new Error("NO_DATA_TO_UPDATE");
  }

  return await prisma.instructorSchedule.update({
    where: { id: Number(id) },
    data: updateData,
    include: {
      instructor: {
        select: { id: true, firstName: true, lastName: true }
      }
    }
  });
};

// ========================
// DELETE SCHEDULE
// ========================
export const deleteSchedule = async (id) => {
  return await prisma.instructorSchedule.delete({
    where: { id: Number(id) }
  });
};

// ========================
// BULK REPLACE — her feature
// Used by "Enregistrer tout" button: deletes all slots for instructor then recreates
// ========================
export const updateAllInstructorSchedules = async (instructorId, schedules) => {
  const id = Number(instructorId);

  return await prisma.$transaction(async (tx) => {
    await tx.instructorSchedule.deleteMany({
      where: { instructorId: id }
    });

    if (schedules && schedules.length > 0) {
      return await tx.instructorSchedule.createMany({
        data: schedules.map(slot => ({
          startTime: slot.startTime,
          endTime: slot.endTime,
          scheduleDay: Number(slot.scheduleDay),
          scheduleDate: new Date(slot.scheduleDate),
          typeWork: slot.typeWork || 'conduite',
          instructorId: id,
          isAvailable: slot.isAvailable ?? true
        }))
      });
    }

    return { count: 0 };
  });
};

// ========================
// GET AVAILABLE SLOTS FOR CANDIDATE — your feature
// ========================
export const getAvailableSchedulesForCandidate = async (candidateId, date) => {
  // 1. Get candidate & their instructor
  const candidate = await prisma.candidate.findUnique({
    where: { id: Number(candidateId) },
    select: { instructorId: true }
  });

  if (!candidate?.instructorId) throw new Error("CANDIDATE_NOT_FOUND");

  // 2. Build stable UTC date range
  const startDay = new Date(`${date}T00:00:00.000Z`);
  const endDay   = new Date(`${date}T23:59:59.999Z`);

  console.log(`Searching for Instructor ${candidate.instructorId} between:`);
  console.log(`START: ${startDay.toISOString()}`);
  console.log(`END:   ${endDay.toISOString()}`);

  // 3. Fetch available schedules
  const schedules = await prisma.instructorSchedule.findMany({
    where: {
      instructorId: candidate.instructorId,
      isAvailable: true,
      startTime: { gte: startDay, lte: endDay }
    }
  });

  console.log(`Found ${schedules.length} schedules in DB`);

  if (schedules.length === 0) return [];

  // 4. Fetch already booked sessions that day
  const sessions = await prisma.session.findMany({
    where: {
      instructorId: candidate.instructorId,
      startTime: { gte: startDay, lte: endDay }
    }
  });

  // 5. Filter out booked slots
  return schedules.filter(slot =>
    !sessions.some(s =>
      new Date(s.startTime).getTime() === new Date(slot.startTime).getTime()
    )
  );
};
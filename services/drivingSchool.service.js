// FILE: drivingSchool.service.js
import prisma from "../lib/prisma.js";

const DRIVING_SCHOOL_INCLUDE = {
  admins: {
    select: { id: true, firstName: true, lastName: true, email: true, phone: true }
  },
};

// ======================
// GET ALL
// ======================
export const getAllDrivingSchools = async () => {
  return await prisma.drivingSchool.findMany({
    include: DRIVING_SCHOOL_INCLUDE,
    orderBy: { createdAt: "desc" }
  });
};

// ======================
// GET ONE
// Throws with statusCode so your resolveStatus helper works
// ======================
export const getDrivingSchoolById = async (id) => {
  if (!id || isNaN(id)) throw new Error("INVALID_ID");

  const school = await prisma.drivingSchool.findUnique({
    where: { id: Number(id) },
    include: DRIVING_SCHOOL_INCLUDE
  });

  if (!school) {
    const err = new Error("Driving school not found");
    err.statusCode = 404;
    throw err;
  }

  return school;
};

// ======================
// UPDATE
// Her version: field-by-field sanitization + NO_DATA_TO_UPDATE guard
// ======================
export const updateDrivingSchool = async (id, data) => {
  const updateData = {};

  if (data.name)                  updateData.name        = data.name;
  if (data.logo !== undefined)    updateData.logo        = data.logo;
  if (data.address !== undefined) updateData.address     = data.address;
  if (data.phone !== undefined)   updateData.phone       = data.phone;
  if (data.email !== undefined)   updateData.email       = data.email;
  if (data.description !== undefined) updateData.description = data.description;

  if (Object.keys(updateData).length === 0) {
    throw new Error("NO_DATA_TO_UPDATE");
  }

  return await prisma.drivingSchool.update({
    where: { id: Number(id) },
    data: updateData,
    include: DRIVING_SCHOOL_INCLUDE
  });
};
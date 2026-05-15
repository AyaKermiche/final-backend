// FILE: auth.service.js
import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
import prisma from "../lib/prisma.js";

// ========================
// TOKEN
// ========================
const generateToken = (payload) => {
  return jwt.sign(payload, process.env.JWT_SECRET, {
    expiresIn: "7d",
  });
};

// ========================
// FIND USER (ADMIN / INSTRUCTOR / CANDIDATE)
// Returns { type, user } so login can attach type-specific fields
// ========================
const findUserByEmail = async (email) => {
  const admin = await prisma.admin.findFirst({ where: { email } });
  if (admin) return { type: "admin", user: admin };

  const instructor = await prisma.instructor.findFirst({ where: { email } });
  if (instructor) return { type: "instructor", user: instructor };

  const candidate = await prisma.candidate.findFirst({ where: { email } });
  if (candidate) return { type: "candidate", user: candidate };

  return null;
};

// ========================
// LOGIN
// ========================
export const loginUser = async ({ email, password }) => {
  const result = await findUserByEmail(email);

  if (!result) {
    throw new Error("INVALID_email");
  }

  const { user, type } = result;

  const isPasswordValid = await bcrypt.compare(password, user.password);
  if (!isPasswordValid) {
    throw new Error("mafihach");
  }

  const token = generateToken({ id: user.id });

  // Base fields — common to all user types
  const userResponse = {
    id:        user.id,
    email:     user.email,
    firstName: user.firstName,
    lastName:  user.lastName,
    phone:     user.phone || null,
    role:      user.role  || null,   // admins have role in schema; instructors/candidates don't
  };

  // Candidate needs both school and instructor
  if (type === "candidate") {
    userResponse.drivingSchoolId = user.drivingSchoolId;
    userResponse.instructorId    = user.instructorId;
  }

  // Instructor needs school
  if (type === "instructor") {
    userResponse.drivingSchoolId = user.drivingSchoolId;
  }

  return { token, user: userResponse };
};

// ========================
// GET CONNECTED USER PROFILE (/me)
// Merged: all fields both frontends need per user type
// ========================
export const getConnectedUserProfile = async (userId) => {
  const admin = await prisma.admin.findFirst({
    where: { id: userId },
    select: {
      id:        true,
      email:     true,
      firstName: true,
      lastName:  true,
      phone:     true,   // your frontend needs this
      role:      true,   // your frontend needs this
    },
  });
  if (admin) return admin;

  const instructor = await prisma.instructor.findFirst({
    where: { id: userId },
    select: {
      id:             true,
      email:          true,
      firstName:      true,
      lastName:       true,
      phone:          true,
      hireDate:       true,
      drivingSchoolId: true,  // her frontend needs this
    },
  });
  if (instructor) return instructor;

  const candidate = await prisma.candidate.findFirst({
    where: { id: userId },
    select: {
      id:             true,
      email:          true,
      firstName:      true,
      lastName:       true,
      phone:          true,          // her frontend needs this
      drivingSchoolId: true,         // her frontend needs this
      instructorId:   true,          // her frontend needs this
    },
  });
  if (candidate) return candidate;

  return null;
};
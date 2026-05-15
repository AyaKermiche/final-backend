// FILE: session.rules.js
import prisma from "../lib/prisma.js";

export const canBookSessionType = async (candidateId, typeSession) => {
  const exams = await prisma.exam.findMany({
    where: { candidateId },
    orderBy: { createdAt: "desc" }
  });

  const codeExam = exams.find(e => e.examType === "code");

  // Handles both with and without accent
  const passedCode = codeExam?.status === "réussi" || codeExam?.status === "reussi";

  // Must pass code exam before booking any non-code session
  if (!passedCode && typeSession !== "code") {
    return false;
  }

  return true;
};
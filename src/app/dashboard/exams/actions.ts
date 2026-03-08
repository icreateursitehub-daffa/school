"use server"

import { PrismaClient, ExamType } from "@prisma/client";
import { revalidatePath } from "next/cache";

const prisma = new PrismaClient();

export async function createExam(formData: FormData) {
  const title = formData.get("title") as string;
  const type = formData.get("type") as ExamType;
  const classId = formData.get("classId") as string;
  const term = parseInt(formData.get("term") as string);
  const academicYear = formData.get("academicYear") as string;
  const schoolId = formData.get("schoolId") as string; // Usually fetched from user session

  if (!title || !type || !classId || !term || !academicYear || !schoolId) {
    return { error: "All fields are required" };
  }

  try {
    await prisma.examDefinition.create({
      data: {
        title,
        type,
        term,
        academicYear,
        classId,
        schoolId,    
      }
    });

    revalidatePath("/dashboard/exams");
    return { success: true };
  } catch (error) {
    console.error("Failed to create exam:", error);
    return { error: "Failed to create exam" };
  }
}

export async function saveMark(studentId: string, examDefinitionId: string, subjectId: string, score: number, maxScore: number) {
  try {
    const { calculateNectaGrade } = await import("@/lib/necta-grading");
    const grading = calculateNectaGrade(score, maxScore);

    const result = await prisma.examResult.upsert({
      where: {
        studentId_examDefinitionId_subjectId: {
          studentId,
          examDefinitionId,
          subjectId
        }
      },
      update: {
        score,
        grade: grading.grade,
        remarks: grading.remarks
      },
      create: {
        studentId,
        examDefinitionId,
        subjectId,
        score,
        grade: grading.grade,
        remarks: grading.remarks
      }
    });

    revalidatePath(`/dashboard/exams/${examDefinitionId}`);
    return { success: true, grade: result.grade };
  } catch (error) {
    console.error("Failed to save mark:", error);
    return { error: "Failed to save mark" };
  }
}

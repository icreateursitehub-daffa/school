"use server";

import { PrismaClient, Role, Gender } from "@prisma/client";
import bcrypt from "bcryptjs";
import { revalidatePath } from "next/cache";

const prisma = new PrismaClient();

export async function createStudent(formData: FormData) {
  const firstName = formData.get("firstName") as string;
  const lastName = formData.get("lastName") as string;
  const email = formData.get("email") as string;
  const admissionNumber = formData.get("admissionNumber") as string;
  const dateOfBirth = formData.get("dateOfBirth") as string;
  const gender = formData.get("gender") as Gender;

  // Simple validation
  if (!firstName || !lastName || !email || !admissionNumber) {
    return { error: "Missing required fields" };
  }

  try {
    const passwordHash = await bcrypt.hash(admissionNumber, 10); // default pass is admission no.

    await prisma.user.create({
      data: {
        name: `${firstName} ${lastName}`,
        email,
        passwordHash,
        role: Role.STUDENT,
        studentProfile: {
          create: {
            admissionNumber,
            dateOfBirth: dateOfBirth ? new Date(dateOfBirth) : null,
            gender: gender || null,
          }
        }
      }
    });

    revalidatePath("/dashboard/students");
    return { success: true };
    
  } catch (error: any) {
    if (error.code === 'P2002') {
      return { error: "A user with this email or admission number already exists." };
    }
    console.error("Failed to create student:", error);
    return { error: "Failed to create student due to an internal error." };
  }
}

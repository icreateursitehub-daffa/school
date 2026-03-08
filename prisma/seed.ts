import { PrismaClient, Role } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
  console.log('Seeding database with default accounts...');

  const passwordHash = await bcrypt.hash('password123', 10);

  // Create School
  const school = await prisma.school.upsert({
    where: { id: 'school-1' },
    update: {},
    create: {
      id: 'school-1',
      name: 'Dar es Salaam English Medium',
      address: '123 Kijitonyama, Dar es Salaam',
    }
  });

  // Create Class & Stream
  const form4Class = await prisma.class.upsert({
    where: { id: 'class-f4' },
    update: {},
    create: {
      id: 'class-f4',
      name: 'Form 4',
      level: 4,
      schoolId: school.id
    }
  });

  const streamA = await prisma.stream.upsert({
    where: { id: 'stream-f4-a' },
    update: {},
    create: {
      id: 'stream-f4-a',
      name: 'A',
      classId: form4Class.id
    }
  });

  // Create Subjects
  const math = await prisma.subject.upsert({
     where: { id: 'subj-math' },
     update: {},
     create: {
       id: 'subj-math',
       name: 'Basic Mathematics',
       code: 'MATH-041',
       classLevel: 4,
       schoolId: school.id
     }
  });

  // Create Exam
  const mockExam = await prisma.examDefinition.upsert({
    where: { id: 'exam-mock-f4' },
    update: {},
    create: {
      id: 'exam-mock-f4',
      title: 'Form 4 National Mock 2026',
      type: 'MOCK',
      term: 2,
      academicYear: '2026',
      maxScore: 100,
      schoolId: school.id,
      classId: form4Class.id
    }
  });

  console.log('Seeded school, classes, subjects, and exams.');

  // Super Admin
  const superAdmin = await prisma.user.upsert({
    where: { email: 'superadmin@school.com' },
    update: {},
    create: {
      email: 'superadmin@school.com',
      name: 'System SuperAdmin',
      passwordHash,
      role: Role.SUPERADMIN,
    },
  });

  // School Admin (Headmaster)
  const schoolAdmin = await prisma.user.upsert({
    where: { email: 'admin@school.com' },
    update: {},
    create: {
      email: 'admin@school.com',
      name: 'John Doe (Headmaster)',
      passwordHash,
      role: Role.ADMIN,
    },
  });

  // Teacher
  const teacher = await prisma.user.upsert({
    where: { email: 'teacher@school.com' },
    update: {},
    create: {
      email: 'teacher@school.com',
      name: 'Jane Smith (Teacher)',
      passwordHash,
      role: Role.TEACHER,
    },
  });

  // Student
  const student = await prisma.user.upsert({
    where: { email: 'student@school.com' },
    update: {},
    create: {
      email: 'student@school.com',
      name: 'Felix Emmanuel',
      passwordHash,
      role: Role.STUDENT,
      studentProfile: {
        create: {
          admissionNumber: 'STD001',
          classId: form4Class.id,
          streamId: streamA.id
        }
      }
    },
  });

  // Fetch the created student profile to attach an invoice
  const studentDbProfile = await prisma.studentProfile.findUnique({
    where: { userId: student.id }
  });

  if (studentDbProfile) {
    const term1Invoice = await prisma.invoice.upsert({
      where: { id: 'inv-term1-2026' },
      update: {},
      create: {
        id: 'inv-term1-2026',
        studentId: studentDbProfile.id,
        title: 'Form 4 Term 1 Tuition Fee',
        amount: 850000,
        dueDate: new Date('2026-03-31'),
        status: 'PARTIAL'
      }
    });

    await prisma.payment.upsert({
      where: { id: 'pay-001' },
      update: {},
      create: {
        id: 'pay-001',
        invoiceId: term1Invoice.id,
        amountPaid: 450000,
        paymentMethod: 'M-Pesa',
        referenceId: 'MPESA-9988XZ',
        verified: true,
        paymentDate: new Date('2026-02-15')
      }
    });
  }

  // Parent
  const parent = await prisma.user.upsert({
    where: { email: 'parent@school.com' },
    update: {},
    create: {
      email: 'parent@school.com',
      name: 'Mr. Emmanuel',
      passwordHash,
      role: Role.PARENT,
    },
  });

  console.log({ superAdmin, schoolAdmin, teacher, student, parent });
  console.log('Database seeding completed. Use password: password123');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });

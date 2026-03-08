import { PrismaClient } from "@prisma/client";
import { auth } from "@/auth";
import { notFound } from "next/navigation";
import { ArrowLeft, CheckCircle2, Save } from "lucide-react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { MarkInput } from "../components/MarkInput";

const prisma = new PrismaClient();

export default async function ExamDetailsPage(props: { params: Promise<{ id: string }> }) {
  const params = await props.params;
  const examId = params.id;
  
  const exam = await prisma.examDefinition.findUnique({
    where: { id: examId },
    include: {
      class: {
        include: {
          students: {
            include: { user: true }
          }
        }
      },
      results: {
        include: { subject: true }
      }
    }
  });

  if (!exam) return notFound();

  // For sandbox, we'll just mock a generic subject column "Mathematics" or pull a real subject
  const subjects = await prisma.subject.findMany({
    where: { schoolId: exam.schoolId }
  });
  
  // If no subjects exist, use a placeholder
  const mockSubject = subjects[0] || { id: "mock_subj", name: "Mathematics" };

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-4">
        <Link href="/dashboard/exams">
          <Button variant="ghost" size="icon" className="h-8 w-8 text-slate-500">
            <ArrowLeft className="h-4 w-4" />
          </Button>
        </Link>
        <div>
          <div className="flex items-center gap-3">
            <h1 className="text-2xl font-bold tracking-tight text-slate-900">{exam.title}</h1>
            <span className="text-xs bg-emerald-100 text-emerald-700 font-medium px-2 py-1 rounded-full">{exam.type}</span>
          </div>
          <p className="text-sm text-slate-500">
            {exam.class.name} • Term {exam.term} • {exam.academicYear}
          </p>
        </div>
      </div>

      <div className="rounded-xl border bg-white shadow-sm overflow-hidden">
        <div className="p-4 border-b flex items-center justify-between bg-emerald-50/50">
          <div>
            <h3 className="font-semibold text-slate-800">Marks Entry - {mockSubject.name}</h3>
            <p className="text-xs text-slate-500">Enter final marks out of {exam.maxScore}. Grades will auto-calculate based on NECTA standards.</p>
          </div>
          <Button className="bg-emerald-600 hover:bg-emerald-700">
            <Save className="mr-2 h-4 w-4" />
            Save Marks
          </Button>
        </div>
        
        <Table>
          <TableHeader className="bg-slate-50">
            <TableRow>
              <TableHead className="w-[120px]">Adm No.</TableHead>
              <TableHead>Student Name</TableHead>
              <TableHead className="w-[150px]">Score ({exam.maxScore})</TableHead>
              <TableHead className="w-[100px] text-center">Grade</TableHead>
              <TableHead className="text-center w-[120px]">Status</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {exam.class.students.length === 0 ? (
              <TableRow>
                <TableCell colSpan={5} className="h-24 text-center text-slate-500">
                  No students assigned to {exam.class.name}.
                </TableCell>
              </TableRow>
            ) : (
              exam.class.students.map((student) => {
                const result = exam.results.find(r => r.studentId === student.id && r.subjectId === mockSubject.id);
                
                return (
                  <TableRow key={student.id} className="hover:bg-slate-50/50">
                    <TableCell className="font-medium text-slate-900">{student.admissionNumber}</TableCell>
                    <TableCell>
                      <span className="font-medium text-slate-900">{student.user.name}</span>
                    </TableCell>
                    <MarkInput 
                      studentId={student.id}
                      examDefinitionId={exam.id}
                      subjectId={mockSubject.id}
                      initialScore={result?.score || ""}
                      initialGrade={result?.grade || ""}
                      maxScore={exam.maxScore}
                    />
                  </TableRow>
                );
              })
            )}
          </TableBody>
        </Table>
      </div>
    </div>
  );
}

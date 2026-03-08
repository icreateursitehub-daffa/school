import { PrismaClient } from "@prisma/client";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import { FileBarChart } from "lucide-react";
import Link from "next/link";
import { auth } from "@/auth";
import { AddExamDialog } from "./components/AddExamDialog";

const prisma = new PrismaClient();

export default async function ExamsPage() {
  const session = await auth();

  // Need school ID for the dialog. If session.user.schoolId isn't populated, we'd normally query it.
  // For sandbox, we'll grab the first school or provide a dummy ID if none.
  const firstSchool = await prisma.school.findFirst();
  const schoolId = firstSchool?.id || "dummy_school_id";

  const classes = await prisma.class.findMany({
    where: { schoolId },
    orderBy: { level: 'asc' }
  });

  const recentExams = await prisma.examDefinition.findMany({
    include: {
      class: true,
      _count: {
        select: { results: true }
      }
    },
    orderBy: {
      academicYear: 'desc'
    }
  });

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">Examinations & Grading</h1>
          <p className="text-sm text-slate-500">Manage exams, enter marks, and generate automatic Report Cards.</p>
        </div>
        
        <div className="flex items-center gap-3">
          <Button variant="outline" className="bg-white">
            <FileBarChart className="mr-2 h-4 w-4" />
            Generate Reports
          </Button>
          <AddExamDialog classes={classes} schoolId={schoolId} />
        </div>
      </div>

      <div className="grid gap-6 md:grid-cols-3">
        <Card className="col-span-1 md:col-span-2">
          <CardHeader>
            <CardTitle>Recent Assessments</CardTitle>
          </CardHeader>
          <CardContent>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Exam Title</TableHead>
                  <TableHead>Type</TableHead>
                  <TableHead>Class</TableHead>
                  <TableHead>Entries</TableHead>
                  <TableHead className="text-right">Action</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {recentExams.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={5} className="text-center text-slate-500 h-24">No exams scheduled.</TableCell>
                  </TableRow>
                ) : (
                  recentExams.map((exam) => (
                    <TableRow key={exam.id}>
                      <TableCell className="font-medium">{exam.title}</TableCell>
                      <TableCell><span className="text-xs bg-slate-100 text-slate-600 px-2 py-1 rounded-full">{exam.type}</span></TableCell>
                      <TableCell className="text-slate-500">{exam.class.name}</TableCell>
                      <TableCell>
                        <span className="text-xs px-2.5 py-1 rounded-full font-medium bg-slate-100 text-slate-700">
                          {exam._count.results} Marks
                        </span>
                      </TableCell>
                      <TableCell className="text-right">
                        <Link href={`/dashboard/exams/${exam.id}`}>
                          <Button variant="ghost" className="text-emerald-600 h-8" size="sm">Manage Marks</Button>
                        </Link>
                      </TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          </CardContent>
        </Card>

        <Card className="col-span-1 bg-emerald-50 border-emerald-100">
          <CardHeader>
            <CardTitle className="text-emerald-900">Grading Scale (NECTA Pattern)</CardTitle>
            <CardDescription className="text-emerald-700/80">Current school grading configuration.</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div className="flex justify-between items-center text-sm border-b border-emerald-200/50 pb-2">
                <span className="font-bold text-emerald-700">A (Excellent)</span>
                <span className="text-emerald-900 font-mono">75 - 100</span>
              </div>
              <div className="flex justify-between items-center text-sm border-b border-emerald-200/50 pb-2">
                <span className="font-bold text-emerald-700">B (Very Good)</span>
                <span className="text-emerald-900 font-mono">65 - 74</span>
              </div>
              <div className="flex justify-between items-center text-sm border-b border-emerald-200/50 pb-2">
                <span className="font-bold text-emerald-700">C (Good)</span>
                <span className="text-emerald-900 font-mono">45 - 64</span>
              </div>
              <div className="flex justify-between items-center text-sm border-b border-emerald-200/50 pb-2">
                <span className="font-bold text-amber-600">D (Satisfactory)</span>
                <span className="text-amber-800 font-mono">30 - 44</span>
              </div>
              <div className="flex justify-between items-center text-sm">
                <span className="font-bold text-red-600">F (Fail)</span>
                <span className="text-red-800 font-mono">0 - 29</span>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

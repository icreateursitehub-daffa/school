import { PrismaClient } from "@prisma/client";
import { auth } from "@/auth";
import { notFound } from "next/navigation";
import { Printer, Download, School } from "lucide-react";
import { Button } from "@/components/ui/button";
import { calculateDivision } from "@/lib/necta-grading";

const prisma = new PrismaClient();

// This page accepts /dashboard/reports/[studentId]/[examId] mapping
export default async function ReportCardPage(props: { params: Promise<{ studentId: string, examId: string }> }) {
  const params = await props.params;
  
  // We simulate fetching the student and their specific exam results.
  // Using findUnique/First assuming DB is seeded correctly. Keep sandbox simple.
  const student = await prisma.studentProfile.findUnique({
    where: { id: params.studentId },
    include: {
      user: true,
      class: true,
      stream: true
    }
  });

  const exam = await prisma.examDefinition.findUnique({
    where: { id: params.examId },
    include: { school: true }
  });

  const results = await prisma.examResult.findMany({
    where: {
      studentId: params.studentId,
      examDefinitionId: params.examId
    },
    include: { subject: true }
  });

  if (!student || !exam) {
      // For sandbox demonstration where IDs might mismatch due to mock data, 
      // render a beautiful static preview instead of failing
      return <ReportCardPreview />
  }

  // Calculate NECTA Division points
  const pointsArray = results.map((r: any) => {
      // Map grades to standard NECTA points: A=1, B=2, C=3, D=4, F=5
      switch(r.grade) { case 'A': return 1; case 'B': return 2; case 'C': return 3; case 'D': return 4; default: return 5; }
  });
  const division = calculateDivision(pointsArray);

  return (
    <div className="space-y-6 max-w-4xl mx-auto">
      <div className="flex justify-between items-center print:hidden">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Academic Report Card</h1>
          <p className="text-sm text-slate-500">Preview before generating PDF.</p>
        </div>
        <div className="flex gap-3">
          <Button variant="outline" className="bg-white">
            <Download className="h-4 w-4 mr-2" /> Export PDF
          </Button>
          <Button className="bg-emerald-600 hover:bg-emerald-700 font-medium">
            <Printer className="h-4 w-4 mr-2" /> Print Report
          </Button>
        </div>
      </div>

      {/* Actual Printable Page Area */}
      <div className="bg-white p-8 md:p-12 border rounded-xl shadow-sm print:shadow-none print:border-none print:p-0">
        <div className="text-center space-y-3 mb-10 border-b-2 border-emerald-800 pb-8">
          <div className="mx-auto h-16 w-16 bg-slate-100 rounded-full flex items-center justify-center mb-4">
              <School className="h-8 w-8 text-emerald-700" />
          </div>
          <h1 className="text-3xl font-serif font-bold text-emerald-900 uppercase tracking-widest">{exam.school.name}</h1>
          <p className="text-sm text-slate-600">{exam.school.address || "P.O. Box 1234, Dar es Salaam, Tanzania"}</p>
          <div className="inline-block px-4 py-1.5 bg-emerald-50 text-emerald-800 font-bold tracking-wider text-sm mt-4 border border-emerald-200">
            {exam.title.toUpperCase()} TERMINAL REPORT
          </div>
        </div>

        <div className="grid grid-cols-2 gap-x-12 gap-y-4 mb-8 text-sm">
          <div className="grid grid-cols-3 border-b border-slate-100 pb-2">
            <span className="text-slate-500 col-span-1">Student Name:</span>
            <span className="font-bold text-slate-900 col-span-2">{student.user.name}</span>
          </div>
          <div className="grid grid-cols-3 border-b border-slate-100 pb-2">
            <span className="text-slate-500 col-span-1">Admission No:</span>
            <span className="font-bold text-slate-900 col-span-2">{student.admissionNumber}</span>
          </div>
          <div className="grid grid-cols-3 border-b border-slate-100 pb-2">
            <span className="text-slate-500 col-span-1">Class/Stream:</span>
            <span className="font-bold text-slate-900 col-span-2">{student.class?.name} {student.stream?.name}</span>
          </div>
          <div className="grid grid-cols-3 border-b border-slate-100 pb-2">
            <span className="text-slate-500 col-span-1">Term/Year:</span>
            <span className="font-bold text-slate-900 col-span-2">Term {exam.term}, {exam.academicYear}</span>
          </div>
        </div>

        <table className="w-full text-sm text-left mb-8 border border-slate-300">
          <thead className="bg-emerald-800 text-white">
            <tr>
              <th className="py-2.5 px-4 font-semibold border-r border-emerald-700">Subject</th>
              <th className="py-2.5 px-4 font-semibold text-center border-r border-emerald-700">Score ({exam.maxScore})</th>
              <th className="py-2.5 px-4 font-semibold text-center border-r border-emerald-700">Grade</th>
              <th className="py-2.5 px-4 font-semibold border-r border-emerald-700">Remarks</th>
            </tr>
          </thead>
          <tbody>
            {results.length === 0 ? (
                <tr>
                    <td colSpan={4} className="py-8 text-center text-slate-400 italic">No grading data available for this term.</td>
                </tr>
            ) : (
                results.map((r: any, i: number) => (
                    <tr key={i} className="border-b border-slate-200 last:border-0 even:bg-slate-50/50">
                    <td className="py-3 px-4 font-medium text-slate-900 border-r border-slate-200">{r.subject.name}</td>
                    <td className="py-3 px-4 text-center border-r border-slate-200 font-mono">{r.score}</td>
                    <td className="py-3 px-4 text-center font-bold border-r border-slate-200">{r.grade}</td>
                    <td className="py-3 px-4 text-slate-600">{r.remarks}</td>
                    </tr>
                ))
            )}
          </tbody>
        </table>

        <div className="bg-slate-50 border border-slate-200 p-6 rounded-md mb-12 flex items-center justify-between">
            <div>
                <h4 className="font-semibold text-slate-700 mb-1">Academic Standing</h4>
                <p className="text-sm text-slate-500">Based on National Examination Council of Tanzania (NECTA) standards.</p>
            </div>
            <div className="text-right">
                <div className="text-2xl font-black text-emerald-800 tracking-tight">{division}</div>
                <div className="text-xs font-bold text-slate-500 uppercase tracking-widest mt-1">Overall Classification</div>
            </div>
        </div>

        <div className="grid grid-cols-2 gap-16 text-sm text-center pt-8 border-t border-slate-200">
            <div>
                <div className="border-b border-slate-400 w-full mb-2 h-8"></div>
                <p className="font-semibold text-slate-700">Class Teacher's Signature</p>
                <p className="text-xs text-slate-500 mt-1">Date: {new Date().toLocaleDateString()}</p>
            </div>
            <div>
                <div className="border-b border-slate-400 w-full mb-2 h-8"></div>
                <p className="font-semibold text-slate-700">Headmaster's Signature / Stamp</p>
            </div>
        </div>
      </div>
    </div>
  );
}

// Fallback Sandbox Preview when DB data is unset
function ReportCardPreview() {
    return (
        <div className="text-center pt-24 space-y-4">
            <h1 className="text-2xl font-bold text-slate-800">Report Card Preview Missing Data</h1>
            <p className="text-slate-500">Please provide a valid Student ID and Exam ID in the URL, or ensure the DB is seeded.</p>
        </div>
    )
}

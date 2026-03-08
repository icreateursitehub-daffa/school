import { PrismaClient } from "@prisma/client";
import { 
  Table, 
  TableBody, 
  TableCell, 
  TableHead, 
  TableHeader, 
  TableRow 
} from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import { auth } from "@/auth";

const prisma = new PrismaClient();

export default async function AttendancePage() {
  const session = await auth();

  // In a real app we'd filter by the selected Class/Stream on a given date.
  // For sandbox, we fetch all enrolled students.
  const students = await prisma.studentProfile.findMany({
    include: {
      user: true,
      class: true,
      stream: true,
    },
    orderBy: {
      user: { name: 'asc' }
    }
  });

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">Track Attendance</h1>
          <p className="text-sm text-slate-500">
            {new Date().toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}
          </p>
        </div>
        
        <div className="flex flex-col sm:flex-row gap-3">
          <select className="h-10 rounded-md border border-slate-200 bg-white px-3 py-2 outline-none focus:ring-2 focus:ring-emerald-500 text-sm">
            <option>Class: Standard 1</option>
            <option>Class: Form 4</option>
          </select>
          <select className="h-10 rounded-md border border-slate-200 bg-white px-3 py-2 outline-none focus:ring-2 focus:ring-emerald-500 text-sm">
            <option>Stream: All</option>
            <option>Stream: A</option>
            <option>Stream: B</option>
          </select>
          <Button className="bg-emerald-600 hover:bg-emerald-700">
            Save Attendance
          </Button>
        </div>
      </div>

      <div className="rounded-xl border bg-white shadow-sm overflow-hidden">
        <Table>
          <TableHeader className="bg-slate-50">
            <TableRow>
              <TableHead className="w-[100px]">Adm No.</TableHead>
              <TableHead>Student Name</TableHead>
              <TableHead>Class</TableHead>
              <TableHead className="text-center">Present</TableHead>
              <TableHead className="text-center">Absent</TableHead>
              <TableHead className="text-center">Late</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {students.length === 0 ? (
              <TableRow>
                <TableCell colSpan={6} className="h-24 text-center text-slate-500">
                  No students in this class.
                </TableCell>
              </TableRow>
            ) : (
              students.map((student) => (
                <TableRow key={student.id} className="hover:bg-slate-50/50">
                  <TableCell className="font-medium text-slate-900">{student.admissionNumber}</TableCell>
                  <TableCell>
                    <span className="font-medium text-slate-900">{student.user.name}</span>
                  </TableCell>
                  <TableCell>{student.class?.name || "Unassigned"} {student.stream?.name || ""}</TableCell>
                  
                  {/* Interactive toggle logic would go here in client components. */}
                  {/* For server rendering demo, we use static styling dots */}
                  <TableCell className="text-center">
                    <div className="mx-auto h-5 w-5 rounded-full border-2 border-emerald-500 bg-emerald-500 cursor-pointer" />
                  </TableCell>
                  <TableCell className="text-center">
                    <div className="mx-auto h-5 w-5 rounded-full border-2 border-slate-300 hover:border-red-500 cursor-pointer" />
                  </TableCell>
                  <TableCell className="text-center">
                    <div className="mx-auto h-5 w-5 rounded-full border-2 border-slate-300 hover:border-yellow-500 cursor-pointer" />
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </div>
      
    </div>
  );
}

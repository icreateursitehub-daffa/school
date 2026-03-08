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
import { Input } from "@/components/ui/input";
import { Search, MoreHorizontal } from "lucide-react";
import Link from "next/link";
import { auth } from "@/auth";
import { AddStudentDialog } from "./components/AddStudentDialog";

const prisma = new PrismaClient();

export default async function StudentsPage() {
  const session = await auth();

  // Fetch all students (simplified, ignoring schoolId for this sandbox)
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
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">Students Directory</h1>
          <p className="text-sm text-slate-500">Manage all admitted students and view their profiles.</p>
        </div>
        
        {/* Only Admins/SuperAdmins should see the Add button initially */}
        <div className="flex items-center gap-3">
          <Button variant="outline" className="bg-white">
            Export CSV
          </Button>
          <AddStudentDialog />
        </div>
      </div>

      <div className="rounded-xl border bg-white shadow-sm overflow-hidden">
        <div className="p-4 border-b flex items-center gap-4 bg-slate-50/50">
          <div className="relative flex-1 max-w-md">
            <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-slate-500" />
            <Input 
              placeholder="Search by name or admission number..." 
              className="pl-9 bg-white"
            />
          </div>
          <div className="flex items-center gap-2 text-sm text-slate-500">
            <span>Filter by:</span>
            <select className="h-9 rounded-md border border-slate-200 bg-white px-3 py-1 outline-none focus:ring-2 focus:ring-emerald-500">
              <option>All Classes</option>
              <option>Standard 1</option>
              <option>Standard 2</option>
              <option>Form 1</option>
            </select>
          </div>
        </div>
        
        <Table>
          <TableHeader className="bg-slate-50">
            <TableRow>
              <TableHead className="w-[100px]">Adm No.</TableHead>
              <TableHead>Full Name</TableHead>
              <TableHead>Class</TableHead>
              <TableHead>Stream</TableHead>
              <TableHead>Gender</TableHead>
              <TableHead className="text-right">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {students.length === 0 ? (
              <TableRow>
                <TableCell colSpan={6} className="h-24 text-center text-slate-500">
                  No students found.
                </TableCell>
              </TableRow>
            ) : (
              students.map((student) => (
                <TableRow key={student.id} className="hover:bg-slate-50/50">
                  <TableCell className="font-medium text-slate-900">{student.admissionNumber}</TableCell>
                  <TableCell>
                    <div className="flex items-center gap-3">
                      <div className="h-8 w-8 rounded-full bg-emerald-100 flex items-center justify-center text-emerald-700 font-semibold text-xs text-center">
                        {student.user.name.charAt(0)}
                      </div>
                      <div className="flex flex-col">
                        <span className="font-medium text-slate-900">{student.user.name}</span>
                        <span className="text-xs text-slate-500">{student.user.email}</span>
                      </div>
                    </div>
                  </TableCell>
                  <TableCell>{student.class?.name || "Unassigned"}</TableCell>
                  <TableCell>{student.stream?.name || "-"}</TableCell>
                  <TableCell className="capitalize">{student.gender?.toLowerCase() || "-"}</TableCell>
                  <TableCell className="text-right">
                    <Link href={`/dashboard/students/${student.id}`}>
                      <Button variant="ghost" size="icon" className="h-8 w-8 text-slate-500 hover:text-emerald-600">
                        <MoreHorizontal className="h-4 w-4" />
                      </Button>
                    </Link>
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

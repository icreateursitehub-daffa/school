import { PrismaClient } from "@prisma/client";
import { notFound } from "next/navigation";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { UserCircle, Mail, Phone, MapPin, Calendar, Clock, BookOpen, DollarSign, Printer, Download } from "lucide-react";
import Link from "next/link";

const prisma = new PrismaClient();

export default async function StudentProfilePage(props: { params: Promise<{ id: string }> }) {
  const params = await props.params;

  const student = await prisma.studentProfile.findUnique({
    where: { id: params.id },
    include: {
      user: true,
      class: true,
      stream: true,
      parent: { include: { user: true } },
      examResults: {
        include: { subject: true, examDefinition: true }
      },
      invoices: {
        include: { payments: true },
        orderBy: { createdAt: 'desc' }
      }
    }
  });

  if (!student) {
    notFound();
  }

  // Calculate total unpaid fees
  const totalUnpaid = student.invoices.reduce((sum: number, inv: any) => {
    const paid = inv.payments.reduce((pSum: number, p: any) => pSum + p.amountPaid, 0);
    return sum + (inv.amount - paid);
  }, 0);

  // Group exam results by Exam Definition for cleaner display
  const groupedResults = student.examResults.reduce((acc: any, curr: any) => {
      const examId = curr.examDefinitionId;
      if (!acc[examId]) {
          acc[examId] = {
              exam: curr.examDefinition,
              results: []
          };
      }
      acc[examId].results.push(curr);
      return acc;
  }, {});
  const exams = Object.values(groupedResults);

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div className="flex items-center gap-4">
           <div className="h-16 w-16 bg-slate-100 rounded-full flex items-center justify-center text-slate-400 overflow-hidden">
             <UserCircle className="h-14 w-14" />
           </div>
           <div>
             <h1 className="text-2xl font-bold tracking-tight text-slate-900">{student.user.name}</h1>
             <p className="text-sm text-slate-500">Admn No: {student.admissionNumber} • {student.class?.name} {student.stream?.name}</p>
           </div>
        </div>
        <div className="flex gap-2">
            <Button variant="outline"><Printer className="h-4 w-4 mr-2" /> Print ID Card</Button>
            <Button className="bg-emerald-600 hover:bg-emerald-700">Edit Profile</Button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* Personal Details Sidebar */}
        <Card className="md:col-span-1 border-slate-200 shadow-sm">
            <CardHeader className="pb-4 border-b border-slate-100">
                <CardTitle className="text-lg">Student Details</CardTitle>
            </CardHeader>
             <CardContent className="pt-4 space-y-4 text-sm">
                <div className="flex items-center gap-3 text-slate-600">
                    <Mail className="h-4 w-4 text-slate-400" />
                    <span className="truncate">{student.user.email}</span>
                </div>
                <div className="flex items-center gap-3 text-slate-600">
                    <Phone className="h-4 w-4 text-slate-400" />
                    <span>{student.parent?.phone || "Not provided"}</span>
                </div>
                <div className="flex items-center gap-3 text-slate-600">
                    <MapPin className="h-4 w-4 text-slate-400" />
                    <span className="line-clamp-2">{student.parent?.address || "No address on file"}</span>
                </div>
                <div className="flex items-center gap-3 text-slate-600">
                    <Calendar className="h-4 w-4 text-slate-400" />
                    <span>Dob: {student.dateOfBirth?.toLocaleDateString() || "Unknown"}</span>
                </div>
                
                <div className="pt-4 border-t border-slate-100 mt-6">
                    <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-2">Emergency Contact</p>
                    <p className="font-medium text-slate-900">{student.parent?.user.name || "Unknown"}</p>
                    <p className="text-slate-500">{student.parent?.phone}</p>
                </div>
            </CardContent>
        </Card>

        {/* Main Tabs Data */}
        <div className="md:col-span-2">
          <Tabs defaultValue="academics" className="w-full">
            <TabsList className="w-full justify-start border-b rounded-none mb-4 h-auto p-0 bg-transparent">
              <TabsTrigger value="academics" className="data-[state=active]:bg-transparent data-[state=active]:border-b-2 data-[state=active]:border-emerald-600 data-[state=active]:shadow-none rounded-none py-3 px-6 font-medium">Academics</TabsTrigger>
              <TabsTrigger value="finances" className="data-[state=active]:bg-transparent data-[state=active]:border-b-2 data-[state=active]:border-emerald-600 data-[state=active]:shadow-none rounded-none py-3 px-6 font-medium">Finances & Fees</TabsTrigger>
              <TabsTrigger value="attendance" className="data-[state=active]:bg-transparent data-[state=active]:border-b-2 data-[state=active]:border-emerald-600 data-[state=active]:shadow-none rounded-none py-3 px-6 font-medium">Attendance</TabsTrigger>
            </TabsList>
            
            <TabsContent value="academics" className="space-y-4">
               {exams.length === 0 ? (
                 <Card>
                    <CardContent className="pt-6 text-center text-slate-500">
                        No examination records found for this student.
                    </CardContent>
                 </Card>
               ) : (
                 exams.map((record: any) => (
                    <Card key={record.exam.id} className="overflow-hidden shadow-sm">
                        <CardHeader className="bg-slate-50 pb-4 border-b">
                            <div className="flex justify-between items-center">
                                <div>
                                    <CardTitle className="text-base text-emerald-900">{record.exam.title}</CardTitle>
                                    <CardDescription>Term {record.exam.term} • {record.exam.academicYear}</CardDescription>
                                </div>
                                <Link href={`/dashboard/reports/${student.id}/${record.exam.id}`}>
                                    <Button variant="outline" size="sm" className="bg-white"><Download className="h-4 w-4 mr-2" /> View Report Card</Button>
                                </Link>
                            </div>
                        </CardHeader>
                        <Table>
                            <TableHeader>
                                <TableRow>
                                    <TableHead>Subject</TableHead>
                                    <TableHead className="text-center">Score</TableHead>
                                    <TableHead className="text-center">Grade</TableHead>
                                    <TableHead>Remarks</TableHead>
                                </TableRow>
                            </TableHeader>
                            <TableBody>
                                {record.results.map((r: any) => (
                                    <TableRow key={r.id}>
                                        <TableCell className="font-medium">{r.subject.name}</TableCell>
                                        <TableCell className="text-center">{r.score}</TableCell>
                                        <TableCell className="text-center font-bold px-4">
                                            <span className={`px-2 py-0.5 rounded text-xs ${r.grade === 'A' || r.grade === 'B' ? 'bg-emerald-100 text-emerald-800' : r.grade === 'C' ? 'bg-blue-100 text-blue-800' : r.grade === 'D' ? 'bg-amber-100 text-amber-800' : 'bg-red-100 text-red-800'}`}>
                                                {r.grade}
                                            </span>
                                        </TableCell>
                                        <TableCell className="text-slate-500 text-xs">{r.remarks}</TableCell>
                                    </TableRow>
                                ))}
                            </TableBody>
                        </Table>
                    </Card>
                 ))
               )}
            </TabsContent>

            <TabsContent value="finances" className="space-y-4">
               <div className="grid grid-cols-2 gap-4 mb-6">
                 <Card className="bg-slate-50 border-0">
                     <CardContent className="pt-6">
                         <p className="text-sm font-medium text-slate-500 mb-1">Total Unpaid Balance</p>
                         <p className="text-2xl font-bold text-red-600">TZS {totalUnpaid.toLocaleString()}</p>
                     </CardContent>
                 </Card>
                 <Card className="bg-emerald-50 border-0">
                     <CardContent className="pt-6">
                         <p className="text-sm font-medium text-emerald-600 mb-1">Invoices Issued</p>
                         <p className="text-2xl font-bold text-emerald-900">{student.invoices.length}</p>
                     </CardContent>
                 </Card>
               </div>
               
               <Card className="shadow-sm">
                   <CardHeader className="pb-3 border-b">
                       <CardTitle className="text-base text-slate-800">Tuition Invoices</CardTitle>
                   </CardHeader>
                   <Table>
                       <TableHeader>
                           <TableRow>
                               <TableHead>Invoice Title</TableHead>
                               <TableHead>Amount</TableHead>
                               <TableHead>Paid</TableHead>
                               <TableHead>Status</TableHead>
                           </TableRow>
                       </TableHeader>
                       <TableBody>
                           {student.invoices.length === 0 ? (
                               <TableRow><TableCell colSpan={4} className="text-center text-slate-500">No invoices on record.</TableCell></TableRow>
                           ) : (
                               student.invoices.map((inv: any) => {
                                   const paid = inv.payments.reduce((pSum: number, p: any) => pSum + p.amountPaid, 0);
                                   return (
                                       <TableRow key={inv.id}>
                                            <TableCell className="font-medium text-slate-700">{inv.title}</TableCell>
                                            <TableCell>TZS {inv.amount.toLocaleString()}</TableCell>
                                            <TableCell className="text-emerald-600 font-medium">TZS {paid.toLocaleString()}</TableCell>
                                            <TableCell>
                                                <Badge variant={inv.status === 'PAID' ? 'default' : inv.status === 'PARTIAL' ? 'secondary' : 'destructive'} 
                                                       className={inv.status === 'PAID' ? 'bg-emerald-500 hover:bg-emerald-500' : ''}>
                                                    {inv.status}
                                                </Badge>
                                            </TableCell>
                                       </TableRow>
                                   )
                               })
                           )}
                       </TableBody>
                   </Table>
               </Card>
            </TabsContent>
            
            <TabsContent value="attendance">
                <Card>
                    <CardContent className="pt-12 pb-12 text-center flex flex-col items-center justify-center space-y-3">
                        <Clock className="h-10 w-10 text-slate-300" />
                        <h3 className="text-lg font-medium text-slate-900">Attendance Module Integration</h3>
                        <p className="text-slate-500 max-w-sm">Daily attendance roll calls will stream into this view once term begins.</p>
                        <Button variant="outline" className="mt-4">View Term Calendar</Button>
                    </CardContent>
                </Card>
            </TabsContent>
          </Tabs>
        </div>
      </div>
    </div>
  );
}

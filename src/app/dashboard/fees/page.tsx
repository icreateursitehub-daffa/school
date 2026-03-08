import { PrismaClient } from "@prisma/client";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Input } from "@/components/ui/input";
import { Search, DollarSign, Download } from "lucide-react";
import { RecordPaymentDialog } from "./components/RecordPaymentDialog";

const prisma = new PrismaClient();

export default async function FeesPage() {
  const invoices = await prisma.invoice.findMany({
    include: {
      student: { include: { user: true } },
      payments: true
    },
    orderBy: { createdAt: 'desc' }
  });

  const recentPayments = await prisma.payment.findMany({
    include: {
      invoice: { include: { student: { include: { user: true } } } }
    },
    orderBy: { paymentDate: 'desc' },
    take: 10
  });

  // Calculate stats
  // We'll consider "Today" simply as all verified payments for the sandbox
  const totalCollected = recentPayments.reduce((sum: number, p: any) => p.verified ? sum + p.amountPaid : sum, 0);
  
  const pendingInvoices = invoices.filter(inv => inv.status === 'PENDING' || inv.status === 'PARTIAL');
  const pendingAmount = pendingInvoices.reduce((sum: number, inv: any) => {
    const paid = inv.payments.reduce((pSum: number, p: any) => pSum + p.amountPaid, 0);
    return sum + (inv.amount - paid);
  }, 0);

  const overdueInvoices = invoices.filter(inv => inv.status === 'OVERDUE');
  const overdueAmount = overdueInvoices.reduce((sum: number, inv: any) => {
     const paid = inv.payments.reduce((pSum: number, p: any) => pSum + p.amountPaid, 0);
     return sum + (inv.amount - paid);
  }, 0);

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">Fees Account Management</h1>
          <p className="text-sm text-slate-500">Track tuition, manage structures, and review mobile money settlements.</p>
        </div>
        
        <div className="flex items-center gap-3">
          <Button variant="outline" className="bg-white text-emerald-700 border-emerald-200 hover:bg-emerald-50">
            <Download className="mr-2 h-4 w-4" />
            Download Report
          </Button>
          <RecordPaymentDialog pendingInvoices={pendingInvoices} />
        </div>
      </div>

      <div className="grid gap-6 md:grid-cols-3">
        <Card className="bg-gradient-to-br from-emerald-600 to-emerald-800 text-white shadow-lg border-0">
          <CardHeader className="pb-2">
            <CardTitle className="text-emerald-100 text-sm font-medium flex items-center gap-2">
              <DollarSign className="h-4 w-4" /> Total Collections Recieved
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold mb-1">TZS {totalCollected.toLocaleString()}</div>
            <p className="text-xs text-emerald-200">Across {recentPayments.filter(p => p.verified).length} recorded payments</p>
          </CardContent>
        </Card>
        
        <Card>
          <CardHeader className="pb-2">
             <CardTitle className="text-slate-500 text-sm font-medium">Pending Unverified</CardTitle>
          </CardHeader>
          <CardContent>
             <div className="text-3xl font-bold text-slate-900 mb-1">TZS {pendingAmount.toLocaleString()}</div>
             <p className="text-xs text-amber-600">From {pendingInvoices.length} active invoices</p>
          </CardContent>
        </Card>
        
        <Card>
          <CardHeader className="pb-2">
             <CardTitle className="text-slate-500 text-sm font-medium">Expected Overdue</CardTitle>
          </CardHeader>
          <CardContent>
             <div className="text-3xl font-bold text-slate-900 mb-1">TZS {overdueAmount.toLocaleString()}</div>
             <p className="text-xs text-red-500">From {overdueInvoices.length} delayed accounts</p>
          </CardContent>
        </Card>
      </div>

      <div className="rounded-xl border bg-white shadow-sm overflow-hidden">
        <div className="p-4 border-b flex items-center justify-between bg-slate-50/50">
          <h3 className="font-semibold text-slate-800">Recent Transactions</h3>
          <div className="relative w-72">
            <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-slate-500" />
            <Input placeholder="Search ref code or student..." className="pl-9 h-9" />
          </div>
        </div>
        
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Student</TableHead>
              <TableHead>Amount</TableHead>
              <TableHead>Method</TableHead>
              <TableHead>Ref/Receipt</TableHead>
              <TableHead>Date</TableHead>
              <TableHead>Status</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {recentPayments.length === 0 ? (
              <TableRow>
                 <TableCell colSpan={6} className="text-center text-slate-500 h-24">No transactions recorded yet.</TableCell>
              </TableRow>
            ) : (
                recentPayments.map((payment: any) => (
                  <TableRow key={payment.id}>
                    <TableCell className="font-medium text-slate-900">{payment.invoice.student.user.name}</TableCell>
                    <TableCell className="font-mono text-emerald-700">TZS {payment.amountPaid.toLocaleString()}</TableCell>
                    <TableCell>{payment.paymentMethod}</TableCell>
                    <TableCell className="font-mono text-xs text-slate-500">{payment.referenceId || "N/A"}</TableCell>
                    <TableCell className="text-slate-500">{payment.paymentDate.toLocaleDateString()}</TableCell>
                    <TableCell>
                       <span className={`text-xs px-2.5 py-1 rounded-full font-medium ${
                          payment.verified ? 'bg-emerald-100 text-emerald-700' : 'bg-amber-100 text-amber-700'
                        }`}>
                          {payment.verified ? "Verified" : "Pending"}
                        </span>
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

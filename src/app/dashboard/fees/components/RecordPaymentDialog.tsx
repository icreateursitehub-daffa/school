"use client";

import { useState } from "react";
import { Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  DialogFooter,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { recordPayment } from "../actions";

export function RecordPaymentDialog({ pendingInvoices }: { pendingInvoices: any[] }) {
  const [open, setOpen] = useState(false);
  const [isPending, setIsPending] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function onSubmit(formData: FormData) {
    setIsPending(true);
    setError(null);
    
    const invoiceId = formData.get("invoiceId") as string;
    const amountPaid = parseFloat(formData.get("amount") as string);
    const method = formData.get("method") as string;
    const reference = formData.get("reference") as string;

    if (!invoiceId || !amountPaid || !method) {
        setError("Please fill all required fields.");
        setIsPending(false);
        return;
    }

    const result = await recordPayment(invoiceId, amountPaid, method, reference);
    
    if (result.error) {
      setError(result.error);
    } else {
      setOpen(false);
    }
    
    setIsPending(false);
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger 
        render={
            <Button className="bg-emerald-600 hover:bg-emerald-700">
             <Plus className="mr-2 h-4 w-4" />
             Record Payment
            </Button>
        } 
      />
      <DialogContent className="sm:max-w-[425px]">
        <DialogHeader>
          <DialogTitle>Record Payment Receipt</DialogTitle>
          <DialogDescription>
            Enter details of mobile money, bank transfer, or cash received.
          </DialogDescription>
        </DialogHeader>
        <form action={onSubmit} className="space-y-4 pt-4">
          <div className="space-y-2">
            <Label htmlFor="invoiceId">Select Pending Invoice</Label>
             <Select name="invoiceId" required>
                <SelectTrigger>
                  <SelectValue placeholder="Search by student or ID..." />
                </SelectTrigger>
                <SelectContent>
                  {pendingInvoices.length === 0 ? (
                      <SelectItem value="none" disabled>No pending invoices</SelectItem>
                  ) : (
                      pendingInvoices.map(inv => (
                          <SelectItem key={inv.id} value={inv.id}>
                              {inv.student.user.name} - {inv.title} (Bal: {inv.amount})
                          </SelectItem>
                      ))
                  )}
                </SelectContent>
              </Select>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="amount">Amount Paid (TZS)</Label>
              <Input id="amount" name="amount" type="number" placeholder="50000" required />
            </div>
            <div className="space-y-2">
              <Label htmlFor="method">Payment Method</Label>
              <Select name="method" required>
                <SelectTrigger>
                  <SelectValue placeholder="Select" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="M-Pesa">M-Pesa</SelectItem>
                  <SelectItem value="Tigo Pesa">Tigo Pesa</SelectItem>
                  <SelectItem value="Airtel Money">Airtel Money</SelectItem>
                  <SelectItem value="Bank Transfer">Bank Transfer (CRDB/NMB)</SelectItem>
                  <SelectItem value="Cash">Cash at Office</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
          
          <div className="space-y-2">
            <Label htmlFor="reference">Transaction Reference (Optional)</Label>
            <Input id="reference" name="reference" placeholder="e.g. 9GH45KF12" />
          </div>

          {error && <p className="text-sm font-medium text-red-500">{error}</p>}

          <DialogFooter className="pt-4">
            <Button type="submit" disabled={isPending || pendingInvoices.length === 0} className="bg-emerald-600 hover:bg-emerald-700 w-full">
              {isPending ? "Processing..." : "Verify & Save"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}

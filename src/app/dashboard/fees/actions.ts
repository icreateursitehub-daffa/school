"use server"

import { PrismaClient, InvoiceStatus } from "@prisma/client";
import { revalidatePath } from "next/cache";

const prisma = new PrismaClient();

export async function createInvoice(studentId: string, title: string, amount: number, dueDate: Date) {
  try {
    await prisma.invoice.create({
      data: {
        studentId,
        title,
        amount,
        dueDate,
        status: InvoiceStatus.PENDING
      }
    });

    revalidatePath("/dashboard/fees");
    revalidatePath(`/dashboard/students/${studentId}`);
    return { success: true };
  } catch (error) {
    console.error("Failed to create invoice:", error);
    return { error: "Failed to generate invoice." };
  }
}

export async function recordPayment(invoiceId: string, amountPaid: number, method: string, reference?: string) {
  try {
    // 1. Record the payment
    await prisma.payment.create({
      data: {
        invoiceId,
        amountPaid,
        paymentMethod: method,
        referenceId: reference || null,
        verified: true // Assuming administrative manual entry is auto-verified
      }
    });

    // 2. Fetch all payments for this invoice to update its status
    const invoice = await prisma.invoice.findUnique({
      where: { id: invoiceId },
      include: { payments: true }
    });

    if (invoice) {
       const totalPaid = invoice.payments.reduce((sum, p) => sum + p.amountPaid, 0);
       let newStatus = invoice.status;

       if (totalPaid >= invoice.amount) {
         newStatus = InvoiceStatus.PAID;
       } else if (totalPaid > 0) {
         newStatus = InvoiceStatus.PARTIAL;
       }

       if (newStatus !== invoice.status) {
         await prisma.invoice.update({
           where: { id: invoiceId },
           data: { status: newStatus }
         });
       }
    }

    revalidatePath("/dashboard/fees");
    return { success: true };
  } catch (error) {
    console.error("Failed to record payment:", error);
    return { error: "Failed to process payment." };
  }
}

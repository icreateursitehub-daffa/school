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
import { createExam } from "../actions";

// We receive these as props to populate dropdowns easily
export function AddExamDialog({ classes, schoolId }: { classes: any[], schoolId: string }) {
  const [open, setOpen] = useState(false);
  const [isPending, setIsPending] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function onSubmit(formData: FormData) {
    setIsPending(true);
    setError(null);
    
    // Inject schoolId (normally would come from secure server session)
    formData.append("schoolId", schoolId);

    const result = await createExam(formData);
    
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
            New Exam
            </Button>
        } 
      />
      <DialogContent className="sm:max-w-[425px]">
        <DialogHeader>
          <DialogTitle>Schedule New Examination</DialogTitle>
          <DialogDescription>
            Create an entry for a new exam to begin grading.
          </DialogDescription>
        </DialogHeader>
        <form action={onSubmit} className="space-y-4 pt-4">
          <div className="space-y-2">
            <Label htmlFor="title">Exam Title</Label>
            <Input id="title" name="title" placeholder="e.g. Standard 7 Pre-Mock" required />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="type">Exam Type</Label>
              <Select name="type">
                <SelectTrigger>
                  <SelectValue placeholder="Select" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="MONTHLY">Monthly</SelectItem>
                  <SelectItem value="MID_TERM">Mid-Term</SelectItem>
                  <SelectItem value="TERMINAL">Terminal</SelectItem>
                  <SelectItem value="MOCK">Mock</SelectItem>
                  <SelectItem value="NATIONAL_PREP">National Prep</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label htmlFor="classId">Class Level</Label>
              <Select name="classId">
                <SelectTrigger>
                  <SelectValue placeholder="Select class" />
                </SelectTrigger>
                <SelectContent>
                  {classes.map(c => (
                     <SelectItem key={c.id} value={c.id}>{c.name}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>
          
          <div className="grid grid-cols-2 gap-4">
             <div className="space-y-2">
              <Label htmlFor="term">Term</Label>
              <Select name="term">
                <SelectTrigger>
                  <SelectValue placeholder="Select" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="1">Term 1</SelectItem>
                  <SelectItem value="2">Term 2</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label htmlFor="academicYear">Academic Year</Label>
              <Input id="academicYear" name="academicYear" placeholder="2026" required defaultValue="2026" />
            </div>
          </div>

          {error && <p className="text-sm font-medium text-red-500">{error}</p>}

          <DialogFooter className="pt-4">
            <Button type="submit" disabled={isPending} className="bg-emerald-600 hover:bg-emerald-700 w-full">
              {isPending ? "Creating..." : "Create Exam"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}

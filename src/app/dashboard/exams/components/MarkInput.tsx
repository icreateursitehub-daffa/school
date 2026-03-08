"use client";

import { useState } from "react";
import { Input } from "@/components/ui/input";
import { CheckCircle2, Loader2 } from "lucide-react";
import { saveMark } from "../actions";

export function MarkInput({
  studentId,
  examDefinitionId,
  subjectId,
  initialScore,
  initialGrade,
  maxScore
}: {
  studentId: string;
  examDefinitionId: string;
  subjectId: string;
  initialScore: number | string;
  initialGrade: string;
  maxScore: number;
}) {
  const [score, setScore] = useState<string>(initialScore.toString());
  const [grade, setGrade] = useState<string>(initialGrade || "-");
  const [isSaving, setIsSaving] = useState(false);
  const [isSaved, setIsSaved] = useState(!!initialScore);

  const handleBlur = async () => {
    // Basic validation
    const numScore = parseFloat(score);
    if (isNaN(numScore) || score === initialScore.toString() || numScore < 0 || numScore > maxScore) {
      if (score === initialScore.toString()) return; // No change
      setScore(initialScore.toString()); // Revert on bad input
      return; 
    }

    setIsSaving(true);
    setIsSaved(false);
    
    const result = await saveMark(studentId, examDefinitionId, subjectId, numScore, maxScore);
    
    if (result.success && result.grade) {
      setGrade(result.grade);
      setIsSaved(true);
    }
    
    setIsSaving(false);
  };

  return (
    <>
      <td className="p-4 align-middle">
        <Input 
          type="number" 
          placeholder="--" 
          value={score}
          onChange={(e) => setScore(e.target.value)}
          onBlur={handleBlur}
          disabled={isSaving}
          className="h-8 w-24 text-center mx-auto focus-visible:ring-emerald-500"
          max={maxScore}
          min={0}
        />
      </td>
      <td className="p-4 align-middle text-center font-bold text-slate-700">
        {grade}
      </td>
      <td className="p-4 align-middle text-center">
        {isSaving ? (
          <div className="flex items-center justify-center gap-1.5 text-xs text-slate-500">
            <Loader2 className="h-3.5 w-3.5 animate-spin" /> Saving...
          </div>
        ) : isSaved ? (
          <div className="flex items-center justify-center gap-1.5 text-xs font-medium text-emerald-600">
            <CheckCircle2 className="h-3.5 w-3.5" /> Saved
          </div>
        ) : (
          <span className="text-xs text-slate-400">Pending</span>
        )}
      </td>
    </>
  );
}

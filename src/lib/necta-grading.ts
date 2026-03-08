/**
 * NECTA Grading Utility
 * 
 * Standard Tanzanian Grading System (O-Level / Primary)
 * 75 - 100: A (Excellent)     - 1 Point
 * 65 -  74: B (Very Good)     - 2 Points
 * 45 -  64: C (Good)          - 3 Points
 * 30 -  44: D (Satisfactory)  - 4 Points
 *  0 -  29: F (Fail)          - 5 Points
 */

export type NectaGrade = "A" | "B" | "C" | "D" | "F";

export interface GradeResult {
  grade: NectaGrade;
  points: number;
  remarks: string;
}

export function calculateNectaGrade(score: number, maxScore: number = 100): GradeResult {
  // Normalize percentage if maxScore is not 100
  const percentage = (score / maxScore) * 100;

  if (percentage >= 75) return { grade: "A", points: 1, remarks: "Excellent" };
  if (percentage >= 65) return { grade: "B", points: 2, remarks: "Very Good" };
  if (percentage >= 45) return { grade: "C", points: 3, remarks: "Good" };
  if (percentage >= 30) return { grade: "D", points: 4, remarks: "Satisfactory" };
  
  return { grade: "F", points: 5, remarks: "Fail" };
}

/**
 * Calculates Division based on total points for best 7 subjects (O-Level NECTA Standard)
 * Division I:   7 - 17 points
 * Division II: 18 - 21 points
 * Division III: 22 - 25 points
 * Division IV: 26 - 33 points
 * Division 0:  34 - 35 points
 */
export function calculateDivision(points: number[]): string {
  if (points.length < 7) return "INCOMPLETE"; // Needs at least 7 subjects usually

  // Get best 7 subjects (lowest points are better)
  const best7 = [...points].sort((a, b) => a - b).slice(0, 7);
  const totalPoints = best7.reduce((sum, p) => sum + p, 0);

  if (totalPoints <= 17) return "Division I";
  if (totalPoints <= 21) return "Division II";
  if (totalPoints <= 25) return "Division III";
  if (totalPoints <= 33) return "Division IV";
  return "Division 0";
}

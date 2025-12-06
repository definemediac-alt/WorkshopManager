export interface InspectionPoint {
  id: string;
  category: string;
  item: string;
  score: number;
  notes?: string;
}

export interface CategoryScore {
  name: string;
  score: number;
  itemCount: number;
  criticalCount: number;
  warningCount: number;
  goodCount: number;
}

export interface InspectionSummary {
  overallScore: number;
  categoryScores: CategoryScore[];
  totalItems: number;
  criticalItems: number;
  warningItems: number;
  goodItems: number;
  inspectionDate: string;
  inspectionType: string;
}

export interface ConditionComparison {
  currentVisit: InspectionSummary | null;
  lastVisit: InspectionSummary | null;
  improvement: number;
  categoryChanges: {
    name: string;
    current: number;
    previous: number;
    change: number;
  }[];
  hasHistory: boolean;
}

export const inspectionCategories = [
  { name: "Engine / Mechanical / Hybrid", weight: 1.2 },
  { name: "Electrical & Wiring (Detailed)", weight: 1.0 },
  { name: "Suspension & Steering", weight: 1.1 },
  { name: "Brakes & Tires", weight: 1.3 },
  { name: "Body & Exterior", weight: 0.8 },
  { name: "Body Paint - Front Side", weight: 0.7 },
  { name: "Body Paint - Rear Side", weight: 0.7 },
  { name: "Body Paint - Left Side", weight: 0.7 },
  { name: "Body Paint - Right Side", weight: 0.7 },
  { name: "Body Paint - Roof/Top", weight: 0.6 },
  { name: "Interior & AC", weight: 0.7 },
];

export function calculateCategoryScore(data: Record<string, number>, categoryName: string): CategoryScore {
  const items = Object.entries(data).filter(([key]) => key.startsWith(categoryName));
  
  if (items.length === 0) {
    return {
      name: categoryName,
      score: 0,
      itemCount: 0,
      criticalCount: 0,
      warningCount: 0,
      goodCount: 0
    };
  }

  const scores = items.map(([_, value]) => value);
  const totalScore = scores.reduce((sum, score) => sum + score, 0);
  const avgScore = Math.round(totalScore / scores.length);

  return {
    name: categoryName,
    score: avgScore,
    itemCount: scores.length,
    criticalCount: scores.filter(s => s < 50).length,
    warningCount: scores.filter(s => s >= 50 && s < 80).length,
    goodCount: scores.filter(s => s >= 80).length
  };
}

export function calculateOverallScore(data: Record<string, number>): number {
  if (!data || Object.keys(data).length === 0) return 0;

  let totalWeightedScore = 0;
  let totalWeight = 0;

  for (const category of inspectionCategories) {
    const categoryScore = calculateCategoryScore(data, category.name);
    if (categoryScore.itemCount > 0) {
      totalWeightedScore += categoryScore.score * category.weight;
      totalWeight += category.weight;
    }
  }

  return totalWeight > 0 ? Math.round(totalWeightedScore / totalWeight) : 0;
}

export function createInspectionSummary(
  data: Record<string, number>,
  inspectionDate: string,
  inspectionType: string
): InspectionSummary {
  const categoryScores = inspectionCategories.map(cat => 
    calculateCategoryScore(data, cat.name)
  );

  const allScores = Object.values(data);
  
  return {
    overallScore: calculateOverallScore(data),
    categoryScores,
    totalItems: allScores.length,
    criticalItems: allScores.filter(s => s < 50).length,
    warningItems: allScores.filter(s => s >= 50 && s < 80).length,
    goodItems: allScores.filter(s => s >= 80).length,
    inspectionDate,
    inspectionType
  };
}

export function compareInspections(
  currentData: Record<string, number> | null,
  currentDate: string,
  currentType: string,
  previousData: Record<string, number> | null,
  previousDate: string,
  previousType: string
): ConditionComparison {
  const currentVisit = currentData 
    ? createInspectionSummary(currentData, currentDate, currentType)
    : null;
  
  const lastVisit = previousData
    ? createInspectionSummary(previousData, previousDate, previousType)
    : null;

  const improvement = currentVisit && lastVisit
    ? currentVisit.overallScore - lastVisit.overallScore
    : 0;

  const categoryChanges = inspectionCategories.map(cat => {
    const current = currentVisit?.categoryScores.find(c => c.name === cat.name)?.score || 0;
    const previous = lastVisit?.categoryScores.find(c => c.name === cat.name)?.score || 0;
    return {
      name: cat.name.split(" / ")[0],
      current,
      previous,
      change: current - previous
    };
  });

  return {
    currentVisit,
    lastVisit,
    improvement,
    categoryChanges,
    hasHistory: !!lastVisit
  };
}

export function getConditionLabel(score: number): { label: string; color: string } {
  if (score >= 80) return { label: "Excellent", color: "text-green-500" };
  if (score >= 60) return { label: "Good", color: "text-emerald-500" };
  if (score >= 40) return { label: "Fair", color: "text-amber-500" };
  if (score >= 20) return { label: "Poor", color: "text-orange-500" };
  return { label: "Critical", color: "text-red-500" };
}

export function getChangeIndicator(change: number): { icon: string; color: string; text: string } {
  if (change > 5) return { icon: "↑", color: "text-green-500", text: "Improved" };
  if (change < -5) return { icon: "↓", color: "text-red-500", text: "Declined" };
  return { icon: "→", color: "text-muted-foreground", text: "Stable" };
}

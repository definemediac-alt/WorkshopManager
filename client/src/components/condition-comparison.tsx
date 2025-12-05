import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { TrendingUp, TrendingDown, Minus, AlertTriangle, CheckCircle, Info } from "lucide-react";
import { 
  ResponsiveContainer, 
  RadarChart, 
  PolarGrid, 
  PolarAngleAxis, 
  Radar, 
  Legend,
  Tooltip
} from "recharts";
import { useTranslation } from "react-i18next";
import type { ConditionComparison } from "@/lib/inspection-utils";
import { getConditionLabel, getChangeIndicator } from "@/lib/inspection-utils";

interface ConditionComparisonProps {
  comparison: ConditionComparison;
  vehicleName?: string;
  compact?: boolean;
}

export function ConditionComparisonCard({ comparison, vehicleName, compact = false }: ConditionComparisonProps) {
  const { t } = useTranslation();
  
  if (!comparison.currentVisit) {
    return (
      <Card className="border-border/50">
        <CardContent className="p-6 text-center">
          <Info className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
          <h3 className="font-semibold mb-2">No Inspection Data</h3>
          <p className="text-sm text-muted-foreground">
            Complete a vehicle inspection to see condition analysis.
          </p>
        </CardContent>
      </Card>
    );
  }

  const { currentVisit, lastVisit, improvement, categoryChanges, hasHistory } = comparison;
  const currentCondition = getConditionLabel(currentVisit.overallScore);
  const changeIndicator = getChangeIndicator(improvement);

  const radarData = categoryChanges.map(cat => ({
    category: cat.name,
    current: cat.current,
    previous: cat.previous,
    fullMark: 100
  }));

  if (compact) {
    return (
      <Card className="border-border/50 overflow-hidden">
        <CardHeader className="pb-2 bg-secondary/20">
          <div className="flex items-center justify-between">
            <CardTitle className="text-base">Condition Score</CardTitle>
            {hasHistory && (
              <Badge variant={improvement > 0 ? "default" : improvement < 0 ? "destructive" : "secondary"}>
                {changeIndicator.icon} {Math.abs(improvement)}%
              </Badge>
            )}
          </div>
        </CardHeader>
        <CardContent className="p-4">
          <div className="flex items-center gap-4">
            <div className="relative w-20 h-20">
              <svg className="w-20 h-20 transform -rotate-90">
                <circle
                  cx="40"
                  cy="40"
                  r="36"
                  strokeWidth="8"
                  stroke="currentColor"
                  className="text-secondary"
                  fill="none"
                />
                <circle
                  cx="40"
                  cy="40"
                  r="36"
                  strokeWidth="8"
                  stroke="currentColor"
                  className={currentCondition.color.replace('text-', 'text-')}
                  fill="none"
                  strokeLinecap="round"
                  strokeDasharray={`${(currentVisit.overallScore / 100) * 226} 226`}
                />
              </svg>
              <div className="absolute inset-0 flex items-center justify-center">
                <span className="text-xl font-bold">{currentVisit.overallScore}</span>
              </div>
            </div>
            <div className="flex-1">
              <p className={`font-semibold ${currentCondition.color}`}>{currentCondition.label}</p>
              <p className="text-xs text-muted-foreground">
                {currentVisit.goodItems} good, {currentVisit.warningItems} attention, {currentVisit.criticalItems} critical
              </p>
              {hasHistory && (
                <p className="text-xs text-muted-foreground mt-1">
                  vs last visit: <span className={changeIndicator.color}>{changeIndicator.text}</span>
                </p>
              )}
            </div>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="border-border/50 overflow-hidden">
      <CardHeader className="bg-gradient-to-r from-primary/10 to-transparent border-b border-border/50">
        <div className="flex items-center justify-between">
          <div>
            <CardTitle className="text-xl font-display">
              Vehicle Condition Analysis
            </CardTitle>
            <CardDescription>
              {vehicleName ? `${vehicleName} - ` : ""}
              {hasHistory ? "Compared with last visit" : "Current inspection results"}
            </CardDescription>
          </div>
          <div className="text-right">
            <div className="flex items-center gap-2">
              <span className="text-4xl font-bold">{currentVisit.overallScore}</span>
              <span className="text-muted-foreground">/100</span>
            </div>
            <Badge className={currentCondition.color.replace('text-', 'bg-').replace('-500', '-500/20') + ' ' + currentCondition.color}>
              {currentCondition.label}
            </Badge>
          </div>
        </div>
      </CardHeader>
      
      <CardContent className="p-6 space-y-6">
        {hasHistory && (
          <div className="flex items-center justify-center gap-6 p-4 bg-secondary/20 rounded-lg">
            <div className="text-center">
              <p className="text-3xl font-bold text-muted-foreground">{lastVisit!.overallScore}</p>
              <p className="text-xs text-muted-foreground">Last Visit</p>
            </div>
            <div className={`flex items-center gap-2 px-4 py-2 rounded-lg ${improvement > 0 ? 'bg-green-500/20' : improvement < 0 ? 'bg-red-500/20' : 'bg-secondary/30'}`}>
              {improvement > 0 ? (
                <TrendingUp className="h-6 w-6 text-green-500" />
              ) : improvement < 0 ? (
                <TrendingDown className="h-6 w-6 text-red-500" />
              ) : (
                <Minus className="h-6 w-6 text-muted-foreground" />
              )}
              <span className={`text-2xl font-bold ${changeIndicator.color}`}>
                {improvement > 0 ? '+' : ''}{improvement}%
              </span>
            </div>
            <div className="text-center">
              <p className="text-3xl font-bold text-primary">{currentVisit.overallScore}</p>
              <p className="text-xs text-muted-foreground">Current</p>
            </div>
          </div>
        )}

        <div className="h-64">
          <ResponsiveContainer width="100%" height="100%">
            <RadarChart data={radarData}>
              <PolarGrid stroke="hsl(var(--border))" />
              <PolarAngleAxis 
                dataKey="category" 
                tick={{ fill: 'hsl(var(--muted-foreground))', fontSize: 10 }}
              />
              {hasHistory && (
                <Radar
                  name="Last Visit"
                  dataKey="previous"
                  stroke="hsl(var(--muted-foreground))"
                  fill="hsl(var(--muted-foreground))"
                  fillOpacity={0.1}
                  strokeDasharray="5 5"
                />
              )}
              <Radar
                name="Current"
                dataKey="current"
                stroke="hsl(var(--primary))"
                fill="hsl(var(--primary))"
                fillOpacity={0.3}
              />
              <Legend />
              <Tooltip 
                contentStyle={{ 
                  backgroundColor: 'hsl(var(--card))', 
                  border: '1px solid hsl(var(--border))',
                  borderRadius: '8px'
                }}
              />
            </RadarChart>
          </ResponsiveContainer>
        </div>

        <div className="space-y-3">
          <h4 className="font-semibold text-sm text-muted-foreground uppercase tracking-wider">Category Breakdown</h4>
          {categoryChanges.map((cat, idx) => (
            <div key={idx} className="space-y-1">
              <div className="flex items-center justify-between text-sm">
                <span className="font-medium">{cat.name}</span>
                <div className="flex items-center gap-2">
                  <span className={getConditionLabel(cat.current).color}>{cat.current}%</span>
                  {hasHistory && cat.change !== 0 && (
                    <span className={`text-xs ${cat.change > 0 ? 'text-green-500' : 'text-red-500'}`}>
                      ({cat.change > 0 ? '+' : ''}{cat.change})
                    </span>
                  )}
                </div>
              </div>
              <div className="relative h-2 bg-secondary/30 rounded-full overflow-hidden">
                <div 
                  className={`absolute h-full rounded-full transition-all ${
                    cat.current >= 80 ? 'bg-green-500' : 
                    cat.current >= 50 ? 'bg-amber-500' : 'bg-red-500'
                  }`}
                  style={{ width: `${cat.current}%` }}
                />
                {hasHistory && (
                  <div 
                    className="absolute h-full w-1 bg-muted-foreground/50 rounded"
                    style={{ left: `${cat.previous}%` }}
                    title={`Last visit: ${cat.previous}%`}
                  />
                )}
              </div>
            </div>
          ))}
        </div>

        <div className="grid grid-cols-3 gap-4 p-4 bg-secondary/10 rounded-lg">
          <div className="text-center">
            <div className="flex items-center justify-center gap-1 text-green-500">
              <CheckCircle className="h-4 w-4" />
              <span className="text-2xl font-bold">{currentVisit.goodItems}</span>
            </div>
            <p className="text-xs text-muted-foreground">Good</p>
          </div>
          <div className="text-center">
            <div className="flex items-center justify-center gap-1 text-amber-500">
              <AlertTriangle className="h-4 w-4" />
              <span className="text-2xl font-bold">{currentVisit.warningItems}</span>
            </div>
            <p className="text-xs text-muted-foreground">Attention</p>
          </div>
          <div className="text-center">
            <div className="flex items-center justify-center gap-1 text-red-500">
              <AlertTriangle className="h-4 w-4" />
              <span className="text-2xl font-bold">{currentVisit.criticalItems}</span>
            </div>
            <p className="text-xs text-muted-foreground">Critical</p>
          </div>
        </div>

        {!hasHistory && (
          <div className="p-4 bg-blue-500/10 border border-blue-500/20 rounded-lg">
            <div className="flex items-start gap-3">
              <Info className="h-5 w-5 text-blue-500 mt-0.5" />
              <div>
                <p className="font-medium text-sm">First Visit Analysis</p>
                <p className="text-xs text-muted-foreground mt-1">
                  This is the first recorded inspection for this vehicle. Future visits will show 
                  condition changes compared to this baseline, helping you track improvements over time.
                </p>
              </div>
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
}

export function ConditionTrendBadge({ improvement }: { improvement: number }) {
  const indicator = getChangeIndicator(improvement);
  
  return (
    <Badge 
      variant="outline" 
      className={`${indicator.color} border-current/30`}
    >
      {improvement > 0 ? (
        <TrendingUp className="h-3 w-3 mr-1" />
      ) : improvement < 0 ? (
        <TrendingDown className="h-3 w-3 mr-1" />
      ) : (
        <Minus className="h-3 w-3 mr-1" />
      )}
      {indicator.text} ({improvement > 0 ? '+' : ''}{improvement}%)
    </Badge>
  );
}

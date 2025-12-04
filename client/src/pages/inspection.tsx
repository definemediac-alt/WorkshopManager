import { useState } from "react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Slider } from "@/components/ui/slider";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { inspectionCategories, customers } from "@/lib/mock-data";
import { Save, Printer, FileCheck, AlertTriangle, Check } from "lucide-react";
import { QRCodeSVG } from "qrcode.react";

export default function Inspection() {
  const [selectedCustomer, setSelectedCustomer] = useState("");
  const [inspectionData, setInspectionData] = useState<Record<string, number>>({});
  const [inspectionMode, setInspectionMode] = useState<"before" | "after">("before");

  const handleSliderChange = (id: string, value: number[]) => {
    setInspectionData(prev => ({ ...prev, [id]: value[0] }));
  };

  const getStatusColor = (val: number) => {
    if (val >= 80) return "bg-green-500";
    if (val >= 50) return "bg-amber-500";
    return "bg-red-500";
  };

  const getStatusText = (val: number) => {
    if (val >= 80) return "Good";
    if (val >= 50) return "Fair";
    return "Critical";
  };

  return (
    <div className="space-y-6 animate-in slide-in-from-bottom-4 duration-500">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h1 className="text-3xl font-display font-bold text-foreground">Vehicle Inspection</h1>
          <p className="text-muted-foreground">Detailed vehicle health check {inspectionMode} service.</p>
        </div>
        <div className="flex items-center gap-2 bg-card p-1 rounded-lg border border-border">
           <Button 
            variant={inspectionMode === "before" ? "default" : "ghost"}
            size="sm"
            onClick={() => setInspectionMode("before")}
          >
            Before Service
          </Button>
          <Button 
            variant={inspectionMode === "after" ? "default" : "ghost"}
            size="sm"
            onClick={() => setInspectionMode("after")}
          >
            After Service
          </Button>
        </div>
      </div>

      {/* Customer Selection */}
      <Card className="border-primary/20 shadow-lg shadow-primary/5">
        <CardContent className="p-6">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 items-end">
            <div className="space-y-2">
              <Label>Select Customer</Label>
              <Select value={selectedCustomer} onValueChange={setSelectedCustomer}>
                <SelectTrigger>
                  <SelectValue placeholder="Choose vehicle..." />
                </SelectTrigger>
                <SelectContent>
                  {customers.map(c => (
                    <SelectItem key={c.id} value={c.id}>{c.vehicle} - {c.name}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            
            {selectedCustomer && (
              <div className="md:col-span-2 flex justify-end">
                 <div className="flex gap-4 items-center bg-secondary/30 p-3 rounded-lg border border-border">
                    <div className="hidden md:block">
                      <QRCodeSVG value={`https://autotech.app/customer/${selectedCustomer}`} size={48} bgColor="transparent" fgColor="currentColor" />
                    </div>
                    <div>
                      <p className="text-sm font-medium">Ref: {selectedCustomer}</p>
                      <p className="text-xs text-muted-foreground">Scan for history</p>
                    </div>
                 </div>
              </div>
            )}
          </div>
        </CardContent>
      </Card>

      {/* Inspection Form */}
      <div className="grid grid-cols-1 gap-6">
        {inspectionCategories.map((category, idx) => (
          <Card key={idx} className="overflow-hidden border-border/50">
            <CardHeader className="bg-secondary/20 border-b border-border/50 pb-4">
              <CardTitle className="font-display text-lg tracking-wide">{category.name}</CardTitle>
            </CardHeader>
            <CardContent className="p-6 space-y-6">
              {category.items.map((item, i) => {
                const itemId = `${category.name}-${item}`;
                const val = inspectionData[itemId] ?? 100;
                return (
                  <div key={i} className="grid grid-cols-1 md:grid-cols-12 gap-4 items-center">
                    <div className="md:col-span-3">
                      <Label className="text-base font-medium">{item}</Label>
                    </div>
                    <div className="md:col-span-7">
                      <Slider 
                        value={[val]} 
                        onValueChange={(v) => handleSliderChange(itemId, v)}
                        max={100} 
                        step={10}
                        className="py-4"
                      />
                    </div>
                    <div className="md:col-span-2 flex items-center justify-between md:justify-end gap-3">
                      <span className="font-mono font-bold text-lg">{val}%</span>
                      <div className={`px-2 py-1 rounded text-xs font-bold min-w-[70px] text-center text-white ${getStatusColor(val)}`}>
                        {getStatusText(val)}
                      </div>
                    </div>
                  </div>
                );
              })}
            </CardContent>
          </Card>
        ))}
      </div>

      <div className="flex justify-end gap-4 pb-10">
        <Button variant="outline" className="gap-2">
           <Printer className="h-4 w-4" /> Print Report
        </Button>
        <Button className="gap-2 min-w-[150px]">
           <Save className="h-4 w-4" /> Save Inspection
        </Button>
      </div>
    </div>
  );
}

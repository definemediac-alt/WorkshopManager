import { useState } from "react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Slider } from "@/components/ui/slider";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { inspectionCategories, customers } from "@/lib/mock-data";
import { Save, Printer, FileCheck, AlertTriangle, Check, Camera, Upload, ImagePlus, X } from "lucide-react";
import { QRCodeSVG } from "qrcode.react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";

export default function Inspection() {
  const [selectedCustomer, setSelectedCustomer] = useState("");
  const [inspectionData, setInspectionData] = useState<Record<string, number>>({});
  const [inspectionImages, setInspectionImages] = useState<Record<string, string[]>>({}); // Mock image storage
  const [inspectionMode, setInspectionMode] = useState<"before" | "after">("before");
  const [othersText, setOthersText] = useState<Record<string, string>>({}); // Store custom text for "Others" fields

  const handleSliderChange = (id: string, value: number[]) => {
    setInspectionData(prev => ({ ...prev, [id]: value[0] }));
  };

  // Mock Image Upload Handler
  const handleImageUpload = (itemId: string) => {
    // In a real app, this would open a file picker.
    // Here we just add a mock placeholder image to simulate "uploading"
    const mockImage = "https://images.unsplash.com/photo-1486262715619-67b85e0b08d3?auto=format&fit=crop&q=80&w=200&h=200"; 
    setInspectionImages(prev => {
      const current = prev[itemId] || [];
      return { ...prev, [itemId]: [...current, mockImage] };
    });
  };

  const removeImage = (itemId: string, index: number) => {
    setInspectionImages(prev => {
      const current = prev[itemId] || [];
      return { ...prev, [itemId]: current.filter((_, i) => i !== index) };
    });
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
          <h1 className="text-3xl font-display font-bold text-foreground">Detailed Vehicle Inspection</h1>
          <p className="text-muted-foreground">Comprehensive health check & photo documentation ({inspectionMode}).</p>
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
                      <QRCodeSVG value={`https://autotech.app/login?id=${selectedCustomer}`} size={48} bgColor="transparent" fgColor="currentColor" />
                    </div>
                    <div>
                      <p className="text-sm font-medium">Customer ID: {selectedCustomer}</p>
                      <Dialog>
                        <DialogTrigger asChild>
                           <Button variant="link" className="p-0 h-auto text-xs text-primary">Generate Login Credentials</Button>
                        </DialogTrigger>
                        <DialogContent>
                          <DialogHeader>
                             <DialogTitle>Customer Access Credentials</DialogTitle>
                          </DialogHeader>
                          <div className="space-y-4 p-4 bg-secondary/20 rounded-lg text-center">
                             <div>
                               <p className="text-sm text-muted-foreground">Username / ID</p>
                               <p className="text-2xl font-mono font-bold">{selectedCustomer}</p>
                             </div>
                             <div>
                               <p className="text-sm text-muted-foreground">Access PIN</p>
                               <p className="text-2xl font-mono font-bold tracking-widest">1122</p>
                             </div>
                             <p className="text-xs text-muted-foreground mt-2">Share these with the customer to allow them access to the Customer Portal.</p>
                             <Button className="w-full mt-4" size="sm">Share via WhatsApp</Button>
                          </div>
                        </DialogContent>
                      </Dialog>
                    </div>
                 </div>
              </div>
            )}
          </div>
        </CardContent>
      </Card>

      {/* Detailed Inspection Form */}
      <div className="grid grid-cols-1 gap-8">
        {inspectionCategories.map((category, idx) => (
          <Card key={idx} className="overflow-hidden border-border/50">
            <CardHeader className="bg-secondary/20 border-b border-border/50 pb-4">
              <div className="flex justify-between items-center">
                <CardTitle className="font-display text-xl tracking-wide text-primary">{category.name}</CardTitle>
                <span className="text-xs font-mono text-muted-foreground">{category.items.length} CHECKPOINTS</span>
              </div>
            </CardHeader>
            <CardContent className="p-0">
              <div className="divide-y divide-border/30">
                {category.items.map((item, i) => {
                  const itemId = `${category.name}-${item}`;
                  const val = inspectionData[itemId] ?? 100;
                  const images = inspectionImages[itemId] || [];
                  const isOthers = item === "Others";
                  
                  return (
                    <div key={i} className="p-6 hover:bg-secondary/5 transition-colors">
                      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
                        {/* Label Section */}
                        <div className="lg:col-span-4">
                          <Label className="text-base font-medium block mb-1">{item}</Label>
                          {isOthers ? (
                             <Input 
                               placeholder="Specify other issues..." 
                               value={othersText[itemId] || ""}
                               onChange={(e) => setOthersText(prev => ({...prev, [itemId]: e.target.value}))}
                               className="mt-2 bg-background"
                             />
                          ) : (
                             <p className="text-xs text-muted-foreground">Inspect for wear, damage, or leaks.</p>
                          )}
                        </div>

                        {/* Controls Section */}
                        <div className="lg:col-span-5">
                           <div className="flex items-center gap-4 mb-2">
                              <span className="text-xs font-bold text-red-500">Critical</span>
                              <Slider 
                                value={[val]} 
                                onValueChange={(v) => handleSliderChange(itemId, v)}
                                max={100} 
                                step={10}
                                className="flex-1"
                              />
                              <span className="text-xs font-bold text-green-500">Good</span>
                           </div>
                           <div className="flex justify-between items-center">
                              <span className={`text-xs font-bold px-2 py-0.5 rounded ${getStatusColor(val)} text-white`}>
                                 {getStatusText(val)} ({val}%)
                              </span>
                           </div>
                        </div>

                        {/* Media Section */}
                        <div className="lg:col-span-3 flex flex-col gap-2">
                           <div className="flex gap-2 overflow-x-auto pb-2 min-h-[60px]">
                              {images.map((img, idx) => (
                                 <div key={idx} className="relative group flex-shrink-0">
                                    <img src={img} className="h-14 w-14 rounded-md object-cover border border-border" />
                                    <button 
                                       onClick={() => removeImage(itemId, idx)}
                                       className="absolute -top-1 -right-1 bg-destructive text-white rounded-full p-0.5 opacity-0 group-hover:opacity-100 transition-opacity"
                                    >
                                       <X className="h-3 w-3" />
                                    </button>
                                 </div>
                              ))}
                              <Button 
                                 variant="outline" 
                                 size="icon" 
                                 className="h-14 w-14 border-dashed border-2 shrink-0"
                                 onClick={() => handleImageUpload(itemId)}
                                 title="Upload Evidence"
                              >
                                 <Camera className="h-5 w-5 text-muted-foreground" />
                              </Button>
                           </div>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      <div className="flex justify-end gap-4 pb-10 sticky bottom-0 bg-background/90 backdrop-blur p-4 border-t border-border shadow-2xl z-10">
        <Button variant="outline" className="gap-2">
           <Printer className="h-4 w-4" /> Print Report
        </Button>
        <Button className="gap-2 min-w-[200px] text-lg">
           <Save className="h-5 w-5" /> Save Final Inspection
        </Button>
      </div>
    </div>
  );
}

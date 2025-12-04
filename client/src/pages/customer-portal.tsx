import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { customers, mockInspections } from "@/lib/mock-data";
import { FileText, Clock, AlertTriangle, CheckCircle, Car, LogOut, Download, ChevronRight } from "lucide-react";
import { Link } from "wouter";
import logo from "@assets/generated_images/modern_automotive_workshop_logo.png";

export default function CustomerPortal() {
  // Mock logged in user
  const customer = customers[0];
  const inspections = mockInspections[customer.id] || [];
  const overallHealth = 85; // Mock score

  return (
    <div className="min-h-screen bg-background text-foreground">
      {/* Mobile-First Header */}
      <header className="sticky top-0 z-50 bg-card/80 backdrop-blur-md border-b border-border p-4 flex justify-between items-center">
        <div className="flex items-center gap-2">
          <img src={logo} alt="Logo" className="h-8 w-8 rounded" />
          <span className="font-display font-bold text-lg">AUTOTECH</span>
        </div>
        <div className="flex items-center gap-3">
          <span className="text-sm font-medium hidden md:block">Hello, {customer.name.split(' ')[0]}</span>
          <Link href="/login">
            <Button variant="ghost" size="icon" className="text-muted-foreground">
              <LogOut className="h-5 w-5" />
            </Button>
          </Link>
        </div>
      </header>

      <main className="p-4 md:p-8 max-w-4xl mx-auto space-y-6 pb-24">
        {/* Vehicle Status Card */}
        <Card className="bg-gradient-to-br from-primary/20 to-card border-primary/20">
          <CardContent className="p-6">
            <div className="flex justify-between items-start mb-6">
              <div>
                <Badge className="mb-2 bg-primary text-white border-none">Active Vehicle</Badge>
                <h1 className="text-3xl font-display font-bold">{customer.vehicle}</h1>
                <p className="text-muted-foreground font-mono">{customer.plate}</p>
              </div>
              <div className="h-12 w-12 rounded-full bg-background flex items-center justify-center">
                <Car className="h-6 w-6 text-primary" />
              </div>
            </div>
            
            <div className="space-y-2">
              <div className="flex justify-between text-sm">
                <span>Overall Health Score</span>
                <span className="font-bold">{overallHealth}%</span>
              </div>
              <Progress value={overallHealth} className="h-3 bg-background/50" />
              <p className="text-xs text-muted-foreground mt-2">Last Inspection: {customer.lastVisit}</p>
            </div>
          </CardContent>
        </Card>

        {/* Main Actions */}
        <Tabs defaultValue="reports" className="w-full">
          <TabsList className="w-full grid grid-cols-3 mb-4">
            <TabsTrigger value="reports">Reports</TabsTrigger>
            <TabsTrigger value="invoices">Invoices</TabsTrigger>
            <TabsTrigger value="alerts">Alerts</TabsTrigger>
          </TabsList>

          <TabsContent value="reports" className="space-y-4">
            <div className="grid gap-4">
              {/* Latest Report */}
              <Card className="border-border/50">
                <CardHeader className="pb-2">
                  <CardTitle className="text-lg flex justify-between items-center">
                    <span>Latest Inspection</span>
                    <Badge variant="outline">Before Service</Badge>
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    {inspections.map((item, i) => (
                      <div key={i} className="flex items-center justify-between py-2 border-b border-border/30 last:border-0">
                        <div className="flex items-center gap-3">
                          <div className={`h-2 w-2 rounded-full ${item.percentage < 50 ? 'bg-red-500' : item.percentage < 80 ? 'bg-amber-500' : 'bg-green-500'}`} />
                          <span className="text-sm font-medium">{item.name}</span>
                        </div>
                        <span className="text-sm font-mono">{item.percentage}%</span>
                      </div>
                    ))}
                  </div>
                  <div className="grid grid-cols-2 gap-4 mt-4">
                    <Button variant="outline" className="w-full">
                       <FileText className="h-4 w-4 mr-2" /> View Full Report
                    </Button>
                    <Button className="w-full" variant="secondary">
                      <Download className="h-4 w-4 mr-2" /> Download PDF
                    </Button>
                  </div>
                </CardContent>
              </Card>

              {/* History Section */}
              <h3 className="text-lg font-display font-bold mt-4">Previous Reports</h3>
              <div className="space-y-2">
                 {[1, 2].map((i) => (
                    <div key={i} className="flex items-center justify-between p-3 bg-card border border-border/50 rounded-lg">
                       <div className="flex items-center gap-3">
                          <div className="bg-secondary/30 p-2 rounded">
                             <FileText className="h-4 w-4 text-muted-foreground" />
                          </div>
                          <div>
                             <p className="font-medium text-sm">General Inspection</p>
                             <p className="text-xs text-muted-foreground">Oct {20 - i}, 2023</p>
                          </div>
                       </div>
                       <Button variant="ghost" size="sm">View</Button>
                    </div>
                 ))}
              </div>
            </div>
          </TabsContent>

          <TabsContent value="invoices" className="space-y-4">
            <Card>
               <CardContent className="p-0">
                 <div className="divide-y divide-border/50">
                    {[1, 2, 3].map((inv) => (
                      <div key={inv} className="p-4 flex items-center justify-between hover:bg-secondary/10 transition-colors cursor-pointer">
                         <div className="flex items-center gap-3">
                            <div className="bg-secondary/30 p-2 rounded">
                               <FileText className="h-5 w-5 text-muted-foreground" />
                            </div>
                            <div>
                               <p className="font-bold text-sm">Invoice #{1020 + inv}</p>
                               <p className="text-xs text-muted-foreground">Dec {10 - inv}, 2023</p>
                            </div>
                         </div>
                         <div className="text-right">
                            <p className="font-mono font-bold text-sm">PKR 12,500</p>
                            <Badge variant="secondary" className="text-[10px] h-5">Paid</Badge>
                         </div>
                      </div>
                    ))}
                 </div>
               </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="alerts" className="space-y-4">
            <Card className="border-amber-500/20 bg-amber-500/5">
               <CardContent className="p-4 flex gap-4">
                  <div className="bg-amber-500/20 p-2 rounded-full h-fit">
                     <AlertTriangle className="h-5 w-5 text-amber-500" />
                  </div>
                  <div>
                     <h3 className="font-bold text-amber-500">Oil Change Due Soon</h3>
                     <p className="text-sm text-muted-foreground mt-1">Your vehicle is due for an oil change in 200km or 5 days. Please schedule an appointment.</p>
                     <Button size="sm" className="mt-3 bg-amber-500 text-black hover:bg-amber-600 border-none">Schedule Now</Button>
                  </div>
               </CardContent>
            </Card>
            
            <Card className="border-blue-500/20 bg-blue-500/5">
               <CardContent className="p-4 flex gap-4">
                  <div className="bg-blue-500/20 p-2 rounded-full h-fit">
                     <Clock className="h-5 w-5 text-blue-500" />
                  </div>
                  <div>
                     <h3 className="font-bold text-blue-500">Upcoming: Tire Rotation</h3>
                     <p className="text-sm text-muted-foreground mt-1">Recommended at 40,000km checkup.</p>
                  </div>
               </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </main>
    </div>
  );
}

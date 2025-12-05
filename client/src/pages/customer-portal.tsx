import { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { FileText, Clock, AlertTriangle, CheckCircle, Car, LogOut, Download, ChevronRight } from "lucide-react";
import { Link, useLocation } from "wouter";
import logo from "@assets/generated_images/modern_automotive_workshop_logo.png";
import { useQuery } from "@tanstack/react-query";
import { api } from "@/lib/api";

export default function CustomerPortal() {
  const [location, setLocation] = useLocation();
  
  const { data: authData, isLoading: authLoading } = useQuery({
    queryKey: ["auth"],
    queryFn: api.auth.getMe,
    retry: false,
  });

  const { data: vehicles = [] } = useQuery({
    queryKey: ["customer-vehicles", authData?.customer?.id],
    queryFn: () => api.customers.getVehicles(authData!.customer!.id),
    enabled: !!authData?.customer?.id,
  });

  const { data: jobs = [] } = useQuery({
    queryKey: ["customer-jobs", authData?.customer?.id],
    queryFn: () => api.customers.getJobs(authData!.customer!.id),
    enabled: !!authData?.customer?.id,
  });

  const { data: invoices = [] } = useQuery({
    queryKey: ["customer-invoices", authData?.customer?.id],
    queryFn: () => api.customers.getInvoices(authData!.customer!.id),
    enabled: !!authData?.customer?.id,
  });

  useEffect(() => {
    if (!authLoading && (!authData || authData.type !== "customer")) {
      setLocation("/login");
    }
  }, [authData, authLoading, setLocation]);

  if (authLoading || !authData?.customer) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <p className="text-muted-foreground">Loading...</p>
      </div>
    );
  }

  const customer = authData.customer;
  const overallHealth = 85;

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
        {vehicles.length > 0 && (
          <Card className="bg-gradient-to-br from-primary/20 to-card border-primary/20">
            <CardContent className="p-6">
              <div className="flex justify-between items-start mb-6">
                <div>
                  <Badge className="mb-2 bg-primary text-white border-none">Active Vehicle</Badge>
                  <h1 className="text-3xl font-display font-bold">{vehicles[0].make} {vehicles[0].model}</h1>
                  <p className="text-muted-foreground font-mono">{vehicles[0].plate}</p>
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
                <p className="text-xs text-muted-foreground mt-2">
                  {jobs.length > 0 ? `Last Service: ${new Date(jobs[0].checkInDate).toLocaleDateString()}` : "No service history"}
                </p>
              </div>
            </CardContent>
          </Card>
        )}

        {/* Main Actions */}
        <Tabs defaultValue="reports" className="w-full">
          <TabsList className="w-full grid grid-cols-3 mb-4">
            <TabsTrigger value="reports">Reports</TabsTrigger>
            <TabsTrigger value="invoices">Invoices</TabsTrigger>
            <TabsTrigger value="alerts">Alerts</TabsTrigger>
          </TabsList>

          <TabsContent value="reports" className="space-y-4">
            <div className="grid gap-4">
              {jobs.length > 0 ? (
                <>
                  <h3 className="text-lg font-display font-bold">Service History</h3>
                  <div className="space-y-2">
                    {jobs.map((job) => (
                      <Card key={job.id} className="border-border/50">
                        <CardContent className="p-4">
                          <div className="flex items-center justify-between">
                            <div className="flex items-center gap-3">
                              <div className="bg-secondary/30 p-2 rounded">
                                <FileText className="h-4 w-4 text-muted-foreground" />
                              </div>
                              <div>
                                <p className="font-medium text-sm">{job.status}</p>
                                <p className="text-xs text-muted-foreground">
                                  {new Date(job.checkInDate).toLocaleDateString()}
                                </p>
                              </div>
                            </div>
                            <Badge variant={
                              job.status === "Job Done" ? "default" : 
                              job.status === "Work In Progress" ? "secondary" : 
                              "outline"
                            }>
                              {job.status}
                            </Badge>
                          </div>
                          {job.notes && (
                            <p className="text-xs text-muted-foreground mt-2">{job.notes}</p>
                          )}
                        </CardContent>
                      </Card>
                    ))}
                  </div>
                </>
              ) : (
                <Card className="border-border/50">
                  <CardContent className="p-6 text-center">
                    <p className="text-muted-foreground">No service history yet</p>
                  </CardContent>
                </Card>
              )}
            </div>
          </TabsContent>

          <TabsContent value="invoices" className="space-y-4">
            <Card>
               <CardContent className="p-0">
                 <div className="divide-y divide-border/50">
                    {invoices.length > 0 ? (
                      invoices.map((invoice) => (
                        <div key={invoice.id} className="p-4 flex items-center justify-between hover:bg-secondary/10 transition-colors cursor-pointer">
                           <div className="flex items-center gap-3">
                              <div className="bg-secondary/30 p-2 rounded">
                                 <FileText className="h-5 w-5 text-muted-foreground" />
                              </div>
                              <div>
                                 <p className="font-bold text-sm">Invoice #{invoice.id.slice(0, 8)}</p>
                                 <p className="text-xs text-muted-foreground">
                                   {new Date(invoice.createdAt).toLocaleDateString()}
                                 </p>
                              </div>
                           </div>
                           <div className="text-right">
                              <p className="font-mono font-bold text-sm">PKR {invoice.amount.toLocaleString()}</p>
                              <Badge variant={invoice.status === "Paid" ? "default" : "secondary"} className="text-[10px] h-5">
                                {invoice.status}
                              </Badge>
                           </div>
                        </div>
                      ))
                    ) : (
                      <div className="p-6 text-center text-muted-foreground">
                        No invoices yet
                      </div>
                    )}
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

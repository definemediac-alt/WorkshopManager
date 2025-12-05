import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Activity, Wrench, CheckCircle, Clock, AlertTriangle, QrCode, Search, ArrowRight, Send, History } from "lucide-react";
import { Link } from "wouter";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogFooter } from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { api } from "@/lib/api";
import { useToast } from "@/hooks/use-toast";
import { useTranslation } from "react-i18next";
import type { Customer, Vehicle, Job } from "@shared/schema";

export default function Dashboard() {
  const [scanMode, setScanMode] = useState(false);
  const [scannedId, setScannedId] = useState("");
  const [activeCustomer, setActiveCustomer] = useState<Customer | null>(null);
  const [activeVehicles, setActiveVehicles] = useState<Vehicle[]>([]);
  const [selectedVehicleId, setSelectedVehicleId] = useState<string>("");
  const [currentJob, setCurrentJob] = useState<Job | null>(null);
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const { t } = useTranslation();

  const { data: customers = [] } = useQuery({
    queryKey: ["customers"],
    queryFn: api.customers.getAll,
  });

  const { data: stats } = useQuery({
    queryKey: ["dashboard-stats"],
    queryFn: api.dashboard.getStats,
  });

  const { data: jobs = [] } = useQuery({
    queryKey: ["jobs"],
    queryFn: api.jobs.getAll,
  });

  const handleScan = async () => {
    try {
      // First try to search by QR token
      if (scannedId.length === 32 || scannedId.includes('/verify/')) {
        // Extract QR token if it's a full URL
        const qrToken = scannedId.includes('/verify/') 
          ? scannedId.split('/verify/')[1].split('/')[0]
          : scannedId;
        
        try {
          const qrResult = await api.qrProfiles.validateToken(qrToken);
          if (qrResult && qrResult.customer) {
            setActiveCustomer(qrResult.customer);
            setActiveVehicles(qrResult.vehicles || []);
            if (qrResult.vehicles && qrResult.vehicles.length > 0) {
              setSelectedVehicleId(qrResult.vehicles[0].id);
            }
            setScanMode(false);
            setScannedId("");
            toast({
              title: t('dashboard.customerFound'),
              description: `${qrResult.customer.name} - ${qrResult.vehicles?.length || 0} ${t('nav.vehicles')}`,
            });
            return;
          }
        } catch (qrError) {
          // If QR lookup fails, fall through to plate search
        }
      }
      
      // Fall back to plate number search
      const result = await api.customers.searchByPlate(scannedId);
      setActiveCustomer(result.customer);
      const vehicles = await api.customers.getVehicles(result.customer.id);
      setActiveVehicles(vehicles);
      setSelectedVehicleId(result.vehicle.id);
      setScanMode(false);
      setScannedId("");
    } catch (error: any) {
      toast({
        title: t('dashboard.notFound'),
        description: error.message || t('dashboard.noVehicleFound'),
        variant: "destructive",
      });
    }
  };

  const createJobMutation = useMutation({
    mutationFn: (data: any) => api.jobs.create(data),
    onSuccess: (job) => {
      setCurrentJob(job);
      toast({
        title: t('dashboard.jobCreated'),
        description: t('dashboard.customerCheckedIn'),
      });
      queryClient.invalidateQueries({ queryKey: ["jobs"] });
    },
  });

  const updateJobMutation = useMutation({
    mutationFn: ({ id, data }: { id: string; data: any }) => api.jobs.update(id, data),
    onSuccess: (job) => {
      setCurrentJob(job);
      toast({
        title: t('dashboard.statusUpdated'),
        description: `${t('dashboard.statusChangedTo')} ${job.status}`,
      });
      queryClient.invalidateQueries({ queryKey: ["jobs"] });
    },
  });

  const updateStatus = (status: string) => {
    if (currentJob) {
      updateJobMutation.mutate({ id: currentJob.id, data: { status } });
    } else if (activeCustomer && selectedVehicleId) {
      createJobMutation.mutate({
        customerId: activeCustomer.id,
        vehicleId: selectedVehicleId,
        status,
      });
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case "Checked In": return "bg-blue-500";
      case "Work In Progress": return "bg-amber-500";
      case "Job Done": return "bg-green-500";
      default: return "bg-gray-500";
    }
  };

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h1 className="text-3xl font-display font-bold text-foreground">{t('dashboard.title')}</h1>
          <p className="text-muted-foreground">{t('dashboard.controlCenter')}</p>
        </div>
        
        {/* QR Scan Trigger */}
        <Dialog open={scanMode} onOpenChange={setScanMode}>
          <DialogTrigger asChild>
            <Button size="lg" className="gap-2 bg-primary text-white shadow-lg shadow-primary/30 animate-pulse hover:animate-none">
              <QrCode className="h-5 w-5" /> {t('dashboard.scanQR')}
            </Button>
          </DialogTrigger>
          <DialogContent>
             <DialogHeader>
               <DialogTitle>{t('dashboard.scanQR')}</DialogTitle>
             </DialogHeader>
             <div className="flex flex-col items-center justify-center py-8 space-y-4">
                <div className="w-64 h-64 border-2 border-dashed border-primary/50 rounded-xl flex items-center justify-center bg-secondary/10 relative overflow-hidden">
                   <div className="absolute inset-0 bg-gradient-to-b from-primary/20 to-transparent h-1/2 animate-[scan_2s_ease-in-out_infinite]"></div>
                   <QrCode className="h-32 w-32 opacity-20" />
                   <p className="text-sm text-muted-foreground absolute bottom-4">{t('dashboard.pointCamera')}</p>
                </div>
                <div className="flex w-full gap-2">
                   <Input 
                     placeholder={t('dashboard.orEnterManually')} 
                     value={scannedId}
                     onChange={(e) => setScannedId(e.target.value)}
                   />
                   <Button onClick={handleScan}>{t('common.search')}</Button>
                </div>
             </div>
          </DialogContent>
        </Dialog>
      </div>

      {/* Active Job Card (Shows after scan) */}
      {activeCustomer && (
        <Card className="border-primary/50 shadow-[0_0_30px_rgba(14,165,233,0.1)]">
          <CardHeader className="bg-secondary/20 border-b border-border pb-4">
             <div className="flex justify-between items-start">
                <div>
                   <Badge className="mb-2">{t('dashboard.customerFound')}</Badge>
                   <CardTitle className="text-2xl">{activeCustomer.name}</CardTitle>
                   <p className="text-muted-foreground">{activeCustomer.phone}</p>
                </div>
                <Button variant="ghost" size="icon" onClick={() => setActiveCustomer(null)}>
                   <span className="sr-only">{t('common.close')}</span>
                   &times;
                </Button>
             </div>
             <div className="mt-4 flex gap-2">
                <Link href={`/customers?id=${activeCustomer.id}`}>
                   <Button variant="outline" size="sm" className="gap-2 w-full sm:w-auto">
                      <History className="h-4 w-4" /> {t('dashboard.viewFullHistory')}
                   </Button>
                </Link>
             </div>
          </CardHeader>
          <CardContent className="p-6">
             <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                {/* Vehicle Selection */}
                <div className="space-y-4">
                   <label className="text-sm font-medium text-muted-foreground">{t('dashboard.selectVehicle')}</label>
                   <Select value={selectedVehicleId} onValueChange={setSelectedVehicleId}>
                      <SelectTrigger className="h-14 text-lg">
                         <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                         {activeVehicles.map(v => (
                            <SelectItem key={v.id} value={v.id}>
                               {v.make} {v.model} ({v.plate})
                            </SelectItem>
                         ))}
                      </SelectContent>
                   </Select>
                   
                   {selectedVehicleId && (
                      <div className="bg-secondary/30 p-4 rounded-lg border border-border mt-4">
                         <div className="flex justify-between mb-2">
                            <span className="text-sm text-muted-foreground">{t('dashboard.color')}</span>
                            <span className="font-medium">{activeVehicles.find(v => v.id === selectedVehicleId)?.color}</span>
                         </div>
                         <div className="flex justify-between">
                            <span className="text-sm text-muted-foreground">{t('dashboard.year')}</span>
                            <span className="font-medium">{activeVehicles.find(v => v.id === selectedVehicleId)?.year}</span>
                         </div>
                      </div>
                   )}
                </div>

                {/* Status Controls */}
                <div className="space-y-6">
                   <div>
                      <label className="text-sm font-medium text-muted-foreground mb-2 block">{t('dashboard.updateJobStatus')}</label>
                      <div className="grid grid-cols-3 gap-2">
                         <Button 
                            variant={currentJob?.status === "Checked In" ? "default" : "outline"} 
                            className={currentJob?.status === "Checked In" ? "bg-blue-600 hover:bg-blue-700" : ""}
                            onClick={() => updateStatus("Checked In")}
                         >
                            {t('dashboard.checkIn')}
                         </Button>
                         <Button 
                            variant={currentJob?.status === "Work In Progress" ? "default" : "outline"}
                            className={currentJob?.status === "Work In Progress" ? "bg-amber-600 hover:bg-amber-700" : ""}
                            onClick={() => updateStatus("Work In Progress")}
                         >
                            {t('dashboard.workInProgress')}
                         </Button>
                         <Button 
                            variant={currentJob?.status === "Job Done" ? "default" : "outline"}
                            className={currentJob?.status === "Job Done" ? "bg-green-600 hover:bg-green-700" : ""}
                            onClick={() => updateStatus("Job Done")}
                         >
                            {t('dashboard.jobDone')}
                         </Button>
                      </div>
                   </div>

                   <div className="bg-card border border-border p-4 rounded-lg">
                      <div className="flex items-center justify-between mb-4">
                         <div>
                            <p className="text-sm font-medium">{t('dashboard.currentStatus')}</p>
                            <h3 className={`text-xl font-bold mt-1 ${
                               currentJob?.status === "Checked In" ? "text-blue-500" : 
                               currentJob?.status === "Work In Progress" ? "text-amber-500" : 
                               currentJob?.status === "Job Done" ? "text-green-500" : "text-gray-500"
                            }`}>{currentJob?.status || t('dashboard.notStarted')}</h3>
                         </div>
                         <Button variant="secondary" size="sm" className="gap-2" disabled={!currentJob}>
                            <Send className="h-4 w-4" /> {t('dashboard.shareUpdate')}
                         </Button>
                      </div>
                      <p className="text-xs text-muted-foreground">
                         {t('dashboard.shareUpdateHelp')}
                      </p>
                   </div>
                </div>
             </div>
          </CardContent>
        </Card>
      )}

      {/* Stats Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { labelKey: "dashboard.activeJobs", value: String(stats?.activeJobs || 0), icon: Wrench, color: "text-blue-400", border: "border-blue-500/20" },
          { labelKey: "dashboard.completedToday", value: String(stats?.completedToday || 0), icon: CheckCircle, color: "text-green-400", border: "border-green-500/20" },
          { labelKey: "dashboard.pendingCheckins", value: String(stats?.pendingCheckins || 0), icon: Clock, color: "text-amber-400", border: "border-amber-500/20" },
          { labelKey: "dashboard.lowStock", value: String(stats?.lowStockItems || 0), icon: AlertTriangle, color: "text-red-400", border: "border-red-500/20" },
        ].map((stat, i) => (
          <Card key={i} className={`bg-card/50 backdrop-blur border ${stat.border}`}>
            <CardContent className="p-6 flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground font-medium">{t(stat.labelKey)}</p>
                <h3 className="text-3xl font-display font-bold mt-1">{stat.value}</h3>
              </div>
              <div className={`p-3 rounded-full bg-secondary/50 ${stat.color}`}>
                <stat.icon className="h-6 w-6" />
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Recent Activity */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <Card className="border-border/50 bg-card/30">
          <CardHeader>
            <CardTitle className="font-display tracking-wide flex items-center gap-2">
              <Activity className="h-5 w-5 text-primary" />
              {t('dashboard.recentCustomers')}
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {customers.slice(0, 5).map((customer) => (
                <div key={customer.id} className="flex items-center justify-between p-3 hover:bg-secondary/30 rounded-lg transition-colors border border-transparent hover:border-border/50">
                  <div className="flex items-center gap-3">
                    <div className="h-10 w-10 rounded-full bg-secondary flex items-center justify-center font-bold font-display text-primary">
                      {customer.name.charAt(0)}
                    </div>
                    <div>
                      <p className="font-medium">{customer.name}</p>
                      <p className="text-xs text-muted-foreground">{customer.phone}</p>
                    </div>
                  </div>
                  <div className={`px-2 py-1 rounded text-xs font-medium ${
                    customer.status === "Active" ? "bg-blue-500/10 text-blue-400" :
                    "bg-gray-500/10 text-gray-400"
                  }`}>
                    {customer.status}
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        <Card className="border-border/50 bg-card/30">
          <CardHeader>
            <CardTitle className="font-display tracking-wide flex items-center gap-2">
              <Clock className="h-5 w-5 text-accent" />
              {t('dashboard.upcomingReminders')}
            </CardTitle>
          </CardHeader>
          <CardContent>
             <div className="space-y-4">
                {[
                  { vehicle: "Toyota Corolla (ABC-123)", task: "Oil Change Due", date: "Tomorrow" },
                  { vehicle: "Honda Civic (XYZ-789)", task: "Brake Inspection", date: "Dec 05" },
                  { vehicle: "Suzuki Swift (LEA-456)", task: "General Service", date: "Dec 08" },
                ].map((item, i) => (
                  <div key={i} className="flex items-start gap-3 p-3 border-l-2 border-accent bg-accent/5 rounded-r-lg">
                    <div className="flex-1">
                      <p className="font-medium text-sm">{item.task}</p>
                      <p className="text-xs text-muted-foreground">{item.vehicle}</p>
                    </div>
                    <span className="text-xs font-medium bg-background/50 px-2 py-1 rounded text-accent">
                      {item.date}
                    </span>
                  </div>
                ))}
             </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

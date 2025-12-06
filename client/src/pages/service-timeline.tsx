import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Progress } from "@/components/ui/progress";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { api } from "@/lib/api";
import { useToast } from "@/hooks/use-toast";
import { Clock, User, Wrench, CheckCircle, Car, Send, MessageCircle, LogOut, Calendar, Plus, Search } from "lucide-react";
import { useTranslation } from "react-i18next";
import type { Job, Technician, Customer, Vehicle } from "@shared/schema";

export default function ServiceTimelinePage() {
  const [selectedJobId, setSelectedJobId] = useState<string>("");
  const [checkInDialogOpen, setCheckInDialogOpen] = useState(false);
  const [customerSearch, setCustomerSearch] = useState("");
  const [selectedCustomerId, setSelectedCustomerId] = useState<string>("");
  const [selectedVehicleId, setSelectedVehicleId] = useState<string>("");
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const { t } = useTranslation();

  const { data: jobs = [] } = useQuery({
    queryKey: ["jobs"],
    queryFn: api.jobs.getAll,
  });

  const { data: technicians = [] } = useQuery({
    queryKey: ["technicians"],
    queryFn: api.technicians.getAll,
  });

  const { data: customers = [] } = useQuery({
    queryKey: ["customers"],
    queryFn: api.customers.getAll,
  });

  const { data: customerVehicles = [] } = useQuery({
    queryKey: ["customer-vehicles", selectedCustomerId],
    queryFn: () => api.customers.getVehicles(selectedCustomerId),
    enabled: !!selectedCustomerId,
  });

  const { data: timeline = [] } = useQuery({
    queryKey: ["job-timeline", selectedJobId],
    queryFn: () => api.jobs.getTimeline(selectedJobId),
    enabled: !!selectedJobId,
  });

  const { data: selectedJob } = useQuery({
    queryKey: ["job", selectedJobId],
    queryFn: () => api.jobs.getById(selectedJobId),
    enabled: !!selectedJobId,
  });

  const createJobMutation = useMutation({
    mutationFn: (data: { customerId: string; vehicleId: string; status: string }) => 
      api.jobs.create(data),
    onSuccess: (newJob: Job) => {
      queryClient.invalidateQueries({ queryKey: ["jobs"] });
      setCheckInDialogOpen(false);
      setSelectedCustomerId("");
      setSelectedVehicleId("");
      setCustomerSearch("");
      setSelectedJobId(newJob.id);
      toast({ title: "Vehicle Checked In", description: "Job created successfully" });
    },
    onError: () => {
      toast({ title: "Failed to check in vehicle", variant: "destructive" });
    }
  });

  const filteredCustomers = customers.filter(c => 
    c.name.toLowerCase().includes(customerSearch.toLowerCase()) ||
    c.phone.includes(customerSearch)
  );

  const updateJobMutation = useMutation({
    mutationFn: ({ id, data }: { id: string; data: any }) => api.jobs.update(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["jobs"] });
      queryClient.invalidateQueries({ queryKey: ["job-timeline", selectedJobId] });
      queryClient.invalidateQueries({ queryKey: ["job", selectedJobId] });
      toast({ title: t("timeline.updated"), description: t("timeline.jobUpdated") });
    },
  });

  const checkoutMutation = useMutation({
    mutationFn: (id: string) => api.jobs.checkout(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["jobs"] });
      queryClient.invalidateQueries({ queryKey: ["job-timeline", selectedJobId] });
      queryClient.invalidateQueries({ queryKey: ["job", selectedJobId] });
      toast({ title: t("timeline.checkedOut"), description: t("timeline.vehicleLeft") });
    },
  });

  const activeJobs = jobs.filter(j => j.status !== "Checked Out");

  const getStatusIcon = (status: string) => {
    switch (status) {
      case "Checked In": return <Clock className="h-4 w-4" />;
      case "Initial Inspection": return <CheckCircle className="h-4 w-4" />;
      case "Work In Progress": return <Wrench className="h-4 w-4" />;
      case "Quality Check": return <CheckCircle className="h-4 w-4" />;
      case "Job Done": return <CheckCircle className="h-4 w-4" />;
      case "Checked Out": return <LogOut className="h-4 w-4" />;
      default: return <Clock className="h-4 w-4" />;
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case "Checked In": return "bg-blue-500";
      case "Initial Inspection": return "bg-cyan-500";
      case "Work In Progress": return "bg-amber-500";
      case "Quality Check": return "bg-purple-500";
      case "Job Done": return "bg-green-500";
      case "Checked Out": return "bg-gray-500";
      default: return "bg-gray-500";
    }
  };

  const getStatusLabel = (status: string) => {
    switch (status) {
      case "Checked In": return t("timeline.checkedIn");
      case "Initial Inspection": return t("timeline.initialInspection");
      case "Work In Progress": return t("timeline.workInProgress");
      case "Quality Check": return t("timeline.qualityCheck");
      case "Job Done": return t("timeline.jobDone");
      case "Checked Out": return t("timeline.checkedOut");
      default: return status;
    }
  };

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h1 className="text-3xl font-display font-bold">{t("timeline.title")}</h1>
          <p className="text-muted-foreground">{t("timeline.subtitle")}</p>
        </div>
        <Button 
          size="lg" 
          className="gap-2 bg-green-600 hover:bg-green-700 text-white shadow-lg"
          onClick={() => setCheckInDialogOpen(true)}
          data-testid="btn-checkin-vehicle"
        >
          <Plus className="h-5 w-5" />
          Check In Vehicle
        </Button>
      </div>

      {/* Check In Vehicle Dialog */}
      <Dialog open={checkInDialogOpen} onOpenChange={(open) => {
        setCheckInDialogOpen(open);
        if (!open) {
          setSelectedCustomerId("");
          setSelectedVehicleId("");
          setCustomerSearch("");
        }
      }}>
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Car className="h-5 w-5 text-green-500" />
              Check In Vehicle
            </DialogTitle>
          </DialogHeader>
          
          <div className="space-y-4 py-4">
            {/* Step 1: Select Customer */}
            <div className="space-y-2">
              <Label className="flex items-center gap-2">
                <User className="h-4 w-4" />
                Step 1: Select Customer
              </Label>
              <div className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input
                  placeholder="Search customer by name or phone..."
                  value={customerSearch}
                  onChange={(e) => setCustomerSearch(e.target.value)}
                  className="pl-10"
                  data-testid="input-search-customer-checkin"
                />
              </div>
              
              {customerSearch && (
                <div className="max-h-40 overflow-y-auto border border-border rounded-lg divide-y divide-border">
                  {filteredCustomers.length === 0 ? (
                    <p className="text-sm text-muted-foreground text-center py-3">No customers found</p>
                  ) : (
                    filteredCustomers.slice(0, 5).map((customer) => (
                      <div
                        key={customer.id}
                        className={`p-3 cursor-pointer hover:bg-primary/5 transition-colors ${
                          selectedCustomerId === customer.id ? 'bg-primary/10 border-l-2 border-primary' : ''
                        }`}
                        onClick={() => {
                          setSelectedCustomerId(customer.id);
                          setSelectedVehicleId("");
                          setCustomerSearch(customer.name);
                        }}
                        data-testid={`select-customer-${customer.id}`}
                      >
                        <div className="flex items-center gap-3">
                          <div className="h-8 w-8 rounded-full bg-primary/10 flex items-center justify-center text-primary font-bold text-sm">
                            {customer.name.charAt(0)}
                          </div>
                          <div>
                            <p className="font-medium text-sm">{customer.name}</p>
                            <p className="text-xs text-muted-foreground">{customer.phone}</p>
                          </div>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              )}
              
              {selectedCustomerId && (
                <Badge className="bg-green-500/20 text-green-600 border-green-500/30">
                  <CheckCircle className="h-3 w-3 mr-1" />
                  Customer Selected
                </Badge>
              )}
            </div>
            
            {/* Step 2: Select Vehicle */}
            {selectedCustomerId && (
              <div className="space-y-2">
                <Label className="flex items-center gap-2">
                  <Car className="h-4 w-4" />
                  Step 2: Select Vehicle
                </Label>
                
                {customerVehicles.length === 0 ? (
                  <p className="text-sm text-muted-foreground text-center py-3 bg-secondary/30 rounded-lg">
                    No vehicles found for this customer
                  </p>
                ) : (
                  <div className="grid gap-2">
                    {customerVehicles.map((vehicle) => (
                      <div
                        key={vehicle.id}
                        className={`p-3 border rounded-lg cursor-pointer transition-colors ${
                          selectedVehicleId === vehicle.id 
                            ? 'border-green-500 bg-green-500/10' 
                            : 'border-border hover:border-primary/50'
                        }`}
                        onClick={() => setSelectedVehicleId(vehicle.id)}
                        data-testid={`select-vehicle-${vehicle.id}`}
                      >
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-3">
                            <Car className="h-5 w-5 text-muted-foreground" />
                            <div>
                              <p className="font-medium">{vehicle.make} {vehicle.model}</p>
                              <p className="text-xs text-muted-foreground">{vehicle.plate} • {vehicle.year} • {vehicle.color || 'N/A'}</p>
                            </div>
                          </div>
                          {selectedVehicleId === vehicle.id && (
                            <CheckCircle className="h-5 w-5 text-green-500" />
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}
          </div>
          
          <DialogFooter>
            <Button variant="outline" onClick={() => setCheckInDialogOpen(false)}>
              Cancel
            </Button>
            <Button 
              className="bg-green-600 hover:bg-green-700 gap-2"
              disabled={!selectedCustomerId || !selectedVehicleId || createJobMutation.isPending}
              onClick={() => {
                createJobMutation.mutate({
                  customerId: selectedCustomerId,
                  vehicleId: selectedVehicleId,
                  status: "Checked In"
                });
              }}
              data-testid="btn-confirm-checkin"
            >
              <CheckCircle className="h-4 w-4" />
              {createJobMutation.isPending ? "Checking In..." : "Check In Vehicle"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <Card className="lg:col-span-1">
          <CardHeader>
            <CardTitle className="text-lg">{t("timeline.activeJobs")}</CardTitle>
          </CardHeader>
          <CardContent className="space-y-2">
            {activeJobs.length === 0 ? (
              <p className="text-muted-foreground text-center py-4">{t("timeline.noActiveJobs")}</p>
            ) : (
              activeJobs.map((job) => (
                <div
                  key={job.id}
                  className={`p-3 border rounded-lg cursor-pointer transition-colors ${
                    selectedJobId === job.id ? 'border-primary bg-primary/5' : 'border-border/50 hover:border-primary/50'
                  }`}
                  onClick={() => setSelectedJobId(job.id)}
                  data-testid={`job-card-${job.id}`}
                >
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <Car className="h-4 w-4 text-muted-foreground" />
                      <span className="font-medium text-sm">#{job.id.slice(0, 8)}</span>
                    </div>
                    <Badge className={getStatusColor(job.status)}>
                      {getStatusLabel(job.status)}
                    </Badge>
                  </div>
                  <p className="text-xs text-muted-foreground mt-1">
                    {new Date(job.checkInDate).toLocaleString()}
                  </p>
                  {job.progress !== null && (
                    <Progress value={job.progress} className="h-1 mt-2" />
                  )}
                </div>
              ))
            )}
          </CardContent>
        </Card>

        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle className="text-lg flex items-center justify-between">
              <span>{t("timeline.title")}</span>
              {selectedJob && (
                <Badge variant="outline">
                  {t("timeline.progress")}: {selectedJob.progress || 0}%
                </Badge>
              )}
            </CardTitle>
          </CardHeader>
          <CardContent>
            {!selectedJobId ? (
              <div className="text-center py-12 text-muted-foreground">
                <Clock className="h-12 w-12 mx-auto mb-4 opacity-20" />
                <p>{t("timeline.selectJob")}</p>
              </div>
            ) : (
              <div className="space-y-6">
                <div className="space-y-4">
                  <div className="grid grid-cols-2 gap-4 p-4 bg-secondary/20 rounded-lg">
                    <div>
                      <p className="text-xs text-muted-foreground">{t("timeline.assignedTechnician")}</p>
                      <Select
                        value={selectedJob?.technicianId || ""}
                        onValueChange={(value) => updateJobMutation.mutate({
                          id: selectedJobId,
                          data: { technicianId: value }
                        })}
                      >
                        <SelectTrigger className="mt-1">
                          <SelectValue placeholder={t("timeline.assignTechnician")} />
                        </SelectTrigger>
                        <SelectContent>
                          {technicians.map(tech => (
                            <SelectItem key={tech.id} value={tech.id}>
                              {tech.name} ({tech.specialization || "General"})
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                    <div>
                      <p className="text-xs text-muted-foreground">{t("timeline.currentStatus")}</p>
                      <Select
                        value={selectedJob?.status || ""}
                        onValueChange={(value) => updateJobMutation.mutate({
                          id: selectedJobId,
                          data: { status: value, progress: value === "Job Done" ? 100 : undefined }
                        })}
                        disabled={selectedJob?.status === "Checked Out"}
                      >
                        <SelectTrigger className="mt-1">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="Checked In">{t("timeline.checkedIn")}</SelectItem>
                          <SelectItem value="Initial Inspection">{t("timeline.initialInspection")}</SelectItem>
                          <SelectItem value="Work In Progress">{t("timeline.workInProgress")}</SelectItem>
                          <SelectItem value="Quality Check">{t("timeline.qualityCheck")}</SelectItem>
                          <SelectItem value="Job Done">{t("timeline.jobDone")}</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 md:grid-cols-4 gap-4 p-4 bg-primary/5 rounded-lg border border-primary/10">
                    <div className="flex items-center gap-2">
                      <Calendar className="h-4 w-4 text-blue-500" />
                      <div>
                        <p className="text-xs text-muted-foreground">{t("timeline.checkInTime")}</p>
                        <p className="text-sm font-medium">
                          {selectedJob?.checkInDate ? new Date(selectedJob.checkInDate).toLocaleString() : '-'}
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <LogOut className="h-4 w-4 text-gray-500" />
                      <div>
                        <p className="text-xs text-muted-foreground">{t("timeline.checkOutTime")}</p>
                        <p className="text-sm font-medium">
                          {selectedJob?.checkOutDate ? new Date(selectedJob.checkOutDate).toLocaleString() : '-'}
                        </p>
                      </div>
                    </div>
                    {selectedJob?.status === "Job Done" && !selectedJob?.checkOutDate && (
                      <div className="col-span-2 flex items-center justify-end">
                        <Button 
                          onClick={() => checkoutMutation.mutate(selectedJobId)}
                          disabled={checkoutMutation.isPending}
                          className="gap-2 bg-green-600 hover:bg-green-700"
                          data-testid="button-checkout"
                        >
                          <LogOut className="h-4 w-4" />
                          {t("timeline.checkoutVehicle")}
                        </Button>
                      </div>
                    )}
                    {selectedJob?.checkOutDate && (
                      <div className="col-span-2 flex items-center justify-end">
                        <Badge variant="outline" className="text-green-500 border-green-500/30 gap-1">
                          <CheckCircle className="h-3 w-3" />
                          {t("timeline.vehicleReleased")}
                        </Badge>
                      </div>
                    )}
                  </div>
                </div>

                <div className="relative pl-6 border-l-2 border-border space-y-6">
                  {timeline.map((event, i) => (
                    <div key={event.id} className="relative" data-testid={`timeline-event-${event.id}`}>
                      <div className={`absolute -left-[25px] w-4 h-4 rounded-full ${getStatusColor(event.status)} flex items-center justify-center`}>
                        {getStatusIcon(event.status)}
                      </div>
                      <div className="ml-4">
                        <div className="flex items-center gap-2">
                          <h4 className="font-medium">{event.title}</h4>
                          <Badge variant="outline" className="text-xs">
                            {getStatusLabel(event.status)}
                          </Badge>
                        </div>
                        {event.description && (
                          <p className="text-sm text-muted-foreground mt-1">{event.description}</p>
                        )}
                        <p className="text-xs text-muted-foreground mt-2">
                          {new Date(event.createdAt).toLocaleString()}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>

                <div className="flex gap-2 pt-4 border-t">
                  <Button variant="outline" className="flex-1 gap-2" data-testid="button-whatsapp-update">
                    <MessageCircle className="h-4 w-4" /> {t("timeline.sendWhatsAppUpdate")}
                  </Button>
                  <Button variant="secondary" className="flex-1 gap-2" data-testid="button-notify-customer">
                    <Send className="h-4 w-4" /> {t("timeline.notifyCustomer")}
                  </Button>
                </div>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { api } from "@/lib/api";
import type { ServiceReminder, Customer, Vehicle, JobFollowup, Job } from "@shared/schema";
import { format, formatDistanceToNow, isPast, isToday, addDays } from "date-fns";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogFooter } from "@/components/ui/dialog";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { toast } from "sonner";
import { 
  Bell, 
  Calendar, 
  Car, 
  User, 
  Clock, 
  AlertTriangle, 
  CheckCircle, 
  XCircle,
  Sparkles,
  Plus,
  Trash2,
  RefreshCw,
  Filter,
  Search,
  ChevronRight,
  Gauge,
  Wrench,
  MessageSquare,
  MessageCircle,
  Send,
  ExternalLink,
  ClipboardList
} from "lucide-react";

export default function RemindersPage() {
  const queryClient = useQueryClient();
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [priorityFilter, setPriorityFilter] = useState<string>("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedVehicle, setSelectedVehicle] = useState<string>("");
  const [generateDialogOpen, setGenerateDialogOpen] = useState(false);
  const [addFollowupDialogOpen, setAddFollowupDialogOpen] = useState(false);
  const [newFollowup, setNewFollowup] = useState({
    vehicleId: "",
    customerId: "",
    jobId: "",
    category: "Followup",
    description: "",
    recommendedAction: "",
    urgency: "Normal",
    resolutionDays: 30,
    followupDays: 7,
  });

  const { data: reminders = [], isLoading } = useQuery({
    queryKey: ["reminders"],
    queryFn: api.reminders.getAll,
    refetchInterval: 30000,
  });

  const { data: customers = [] } = useQuery({
    queryKey: ["customers"],
    queryFn: api.customers.getAll,
  });

  const { data: vehicles = [] } = useQuery({
    queryKey: ["all-vehicles"],
    queryFn: api.vehicles.getAll,
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, data }: { id: string; data: any }) => api.reminders.update(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["reminders"] });
      toast.success("Reminder updated");
    },
  });

  const deleteMutation = useMutation({
    mutationFn: api.reminders.delete,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["reminders"] });
      toast.success("Reminder deleted");
    },
  });

  const generateMutation = useMutation({
    mutationFn: api.reminders.generate,
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ["reminders"] });
      toast.success(`Generated ${data.length} service reminders`);
      setGenerateDialogOpen(false);
      setSelectedVehicle("");
    },
    onError: (error: any) => {
      toast.error(error.message || "Failed to generate reminders");
    },
  });

  const { data: followups = [] } = useQuery({
    queryKey: ["followups"],
    queryFn: api.followups.getAll,
  });

  const sendWhatsAppMutation = useMutation({
    mutationFn: api.reminders.sendWhatsApp,
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ["reminders"] });
      toast.success("WhatsApp message ready to send");
      window.open(data.whatsappLink, "_blank");
    },
    onError: (error: any) => {
      toast.error(error.message || "Failed to prepare WhatsApp message");
    },
  });

  const generateFromFollowupsMutation = useMutation({
    mutationFn: api.followups.generateReminders,
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ["reminders"] });
      queryClient.invalidateQueries({ queryKey: ["followups"] });
      toast.success(`Generated ${data.count} reminders from followups`);
    },
    onError: (error: any) => {
      toast.error(error.message || "Failed to generate reminders from followups");
    },
  });

  const completeFollowupMutation = useMutation({
    mutationFn: api.followups.complete,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["followups"] });
      toast.success("Followup marked as complete");
    },
  });

  const deleteFollowupMutation = useMutation({
    mutationFn: api.followups.delete,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["followups"] });
      toast.success("Followup deleted");
    },
  });

  const createFollowupMutation = useMutation({
    mutationFn: api.followups.create,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["followups"] });
      toast.success("Followup created");
      setAddFollowupDialogOpen(false);
      setNewFollowup({
        vehicleId: "",
        customerId: "",
        jobId: "",
        category: "Followup",
        description: "",
        recommendedAction: "",
        urgency: "Normal",
        resolutionDays: 30,
        followupDays: 7,
      });
    },
    onError: (error: any) => {
      toast.error(error.message || "Failed to create followup");
    },
  });

  const { data: jobs = [] } = useQuery({
    queryKey: ["jobs"],
    queryFn: api.jobs.getAll,
  });

  const filteredReminders = reminders.filter((reminder: ServiceReminder) => {
    if (statusFilter !== "all" && reminder.status !== statusFilter) return false;
    if (priorityFilter !== "all" && reminder.priority !== priorityFilter) return false;
    if (searchQuery) {
      const search = searchQuery.toLowerCase();
      return (
        reminder.title.toLowerCase().includes(search) ||
        reminder.serviceType.toLowerCase().includes(search) ||
        reminder.description?.toLowerCase().includes(search)
      );
    }
    return true;
  });

  const upcomingReminders = filteredReminders.filter((r: ServiceReminder) => 
    r.status === "Pending" && !isPast(new Date(r.scheduledDate))
  );
  
  const overdueReminders = filteredReminders.filter((r: ServiceReminder) => 
    r.status === "Pending" && isPast(new Date(r.scheduledDate)) && !isToday(new Date(r.scheduledDate))
  );

  const todayReminders = filteredReminders.filter((r: ServiceReminder) => 
    r.status === "Pending" && isToday(new Date(r.scheduledDate))
  );

  const getCustomerName = (customerId: string) => {
    const customer = customers.find((c: Customer) => c.id === customerId);
    return customer?.name || "Unknown Customer";
  };

  const getVehicleInfo = (vehicleId: string) => {
    const vehicle = vehicles.find((v: Vehicle) => v.id === vehicleId);
    return vehicle ? `${vehicle.year} ${vehicle.make} ${vehicle.model} (${vehicle.plate})` : "Unknown Vehicle";
  };

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case "High": return "bg-red-500/20 text-red-400 border-red-500/30";
      case "Normal": return "bg-blue-500/20 text-blue-400 border-blue-500/30";
      case "Low": return "bg-gray-500/20 text-gray-400 border-gray-500/30";
      default: return "bg-gray-500/20 text-gray-400 border-gray-500/30";
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case "Pending": return <Clock className="h-4 w-4 text-amber-400" />;
      case "Sent": return <Bell className="h-4 w-4 text-blue-400" />;
      case "Completed": return <CheckCircle className="h-4 w-4 text-green-400" />;
      case "Dismissed": return <XCircle className="h-4 w-4 text-gray-400" />;
      default: return <Clock className="h-4 w-4" />;
    }
  };

  const ReminderCard = ({ reminder }: { reminder: ServiceReminder }) => {
    const isOverdue = isPast(new Date(reminder.scheduledDate)) && reminder.status === "Pending";
    const isDueToday = isToday(new Date(reminder.scheduledDate));
    
    return (
      <Card 
        className={`bg-card border-border hover:border-primary/30 transition-all ${
          isOverdue ? "border-red-500/50 animate-pulse" : 
          isDueToday ? "border-amber-500/50" : ""
        }`}
        data-testid={`reminder-card-${reminder.id}`}
      >
        <CardContent className="p-4">
          <div className="flex items-start justify-between gap-4">
            <div className="flex-1 space-y-3">
              <div className="flex items-center gap-2">
                {getStatusIcon(reminder.status)}
                <h3 className="font-semibold text-foreground" data-testid={`reminder-title-${reminder.id}`}>{reminder.title}</h3>
                <Badge className={getPriorityColor(reminder.priority)} variant="outline" data-testid={`reminder-priority-${reminder.id}`}>
                  {reminder.priority}
                </Badge>
                {isOverdue && (
                  <Badge className="bg-red-500/20 text-red-400 border-red-500/30" variant="outline" data-testid={`reminder-overdue-badge-${reminder.id}`}>
                    <AlertTriangle className="h-3 w-3 mr-1" />
                    Overdue
                  </Badge>
                )}
                {isDueToday && !isOverdue && (
                  <Badge className="bg-amber-500/20 text-amber-400 border-amber-500/30" variant="outline" data-testid={`reminder-today-badge-${reminder.id}`}>
                    Due Today
                  </Badge>
                )}
              </div>

              <div className="flex flex-wrap gap-4 text-sm text-muted-foreground">
                <div className="flex items-center gap-1" data-testid={`reminder-service-type-${reminder.id}`}>
                  <Wrench className="h-4 w-4" />
                  {reminder.serviceType}
                </div>
                <div className="flex items-center gap-1" data-testid={`reminder-date-${reminder.id}`}>
                  <Calendar className="h-4 w-4" />
                  {format(new Date(reminder.scheduledDate), "MMM d, yyyy")}
                  <span className="text-xs">
                    ({formatDistanceToNow(new Date(reminder.scheduledDate), { addSuffix: true })})
                  </span>
                </div>
                {reminder.estimatedMileage && (
                  <div className="flex items-center gap-1" data-testid={`reminder-mileage-${reminder.id}`}>
                    <Gauge className="h-4 w-4" />
                    {reminder.estimatedMileage.toLocaleString()} mi
                  </div>
                )}
              </div>

              <div className="flex flex-wrap gap-4 text-sm text-muted-foreground">
                <div className="flex items-center gap-1" data-testid={`reminder-customer-${reminder.id}`}>
                  <User className="h-4 w-4" />
                  {getCustomerName(reminder.customerId)}
                </div>
                <div className="flex items-center gap-1" data-testid={`reminder-vehicle-${reminder.id}`}>
                  <Car className="h-4 w-4" />
                  {getVehicleInfo(reminder.vehicleId)}
                </div>
              </div>

              {reminder.description && (
                <p className="text-sm text-muted-foreground" data-testid={`reminder-description-${reminder.id}`}>{reminder.description}</p>
              )}

              {reminder.aiReason && (
                <div className="flex items-start gap-2 p-2 bg-primary/5 rounded-lg border border-primary/20" data-testid={`reminder-ai-reason-${reminder.id}`}>
                  <Sparkles className="h-4 w-4 text-primary mt-0.5" />
                  <span className="text-sm text-primary">{reminder.aiReason}</span>
                </div>
              )}

              {reminder.whatsappStatus && reminder.whatsappStatus !== "Not Sent" && (
                <div className="flex items-center gap-2 text-sm" data-testid={`reminder-whatsapp-status-${reminder.id}`}>
                  <MessageCircle className={`h-4 w-4 ${reminder.whatsappStatus === "Sent" ? "text-green-400" : "text-amber-400"}`} />
                  <span className={reminder.whatsappStatus === "Sent" ? "text-green-400" : "text-amber-400"}>
                    WhatsApp: {reminder.whatsappStatus}
                    {reminder.whatsappSentAt && ` - ${format(new Date(reminder.whatsappSentAt), "MMM d, h:mm a")}`}
                  </span>
                </div>
              )}

              {reminder.followupId && (
                <div className="flex items-center gap-2 text-xs text-muted-foreground" data-testid={`reminder-followup-source-${reminder.id}`}>
                  <ClipboardList className="h-3 w-3" />
                  <span>Auto-generated from followup</span>
                </div>
              )}
            </div>

            <div className="flex flex-col gap-2">
              {reminder.status === "Pending" && (
                <>
                  <Button
                    size="sm"
                    variant="outline"
                    className="text-green-500 hover:bg-green-500/20 border-green-500/30"
                    onClick={() => sendWhatsAppMutation.mutate(reminder.id)}
                    disabled={sendWhatsAppMutation.isPending}
                    data-testid={`whatsapp-reminder-${reminder.id}`}
                  >
                    <MessageCircle className="h-4 w-4 mr-1" />
                    WhatsApp
                    {reminder.whatsappStatus === "Sent" && <CheckCircle className="h-3 w-3 ml-1 text-green-400" />}
                  </Button>
                  <Button
                    size="sm"
                    variant="outline"
                    className="text-green-400 hover:bg-green-500/20"
                    onClick={() => updateMutation.mutate({ id: reminder.id, data: { status: "Completed" } })}
                    data-testid={`complete-reminder-${reminder.id}`}
                  >
                    <CheckCircle className="h-4 w-4 mr-1" />
                    Complete
                  </Button>
                  <Button
                    size="sm"
                    variant="outline"
                    className="text-gray-400 hover:bg-gray-500/20"
                    onClick={() => updateMutation.mutate({ id: reminder.id, data: { status: "Dismissed" } })}
                    data-testid={`dismiss-reminder-${reminder.id}`}
                  >
                    <XCircle className="h-4 w-4 mr-1" />
                    Dismiss
                  </Button>
                </>
              )}
              <Button
                size="sm"
                variant="ghost"
                className="text-red-400 hover:bg-red-500/20"
                onClick={() => {
                  if (confirm("Delete this reminder?")) {
                    deleteMutation.mutate(reminder.id);
                  }
                }}
                data-testid={`delete-reminder-${reminder.id}`}
              >
                <Trash2 className="h-4 w-4" />
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>
    );
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-[50vh]">
        <RefreshCw className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <div className="space-y-6" data-testid="reminders-page">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-display font-bold text-foreground flex items-center gap-2">
            <Bell className="h-8 w-8 text-primary" />
            Service Reminders
          </h1>
          <p className="text-muted-foreground">AI-powered personalized maintenance scheduling</p>
        </div>

        <div className="flex gap-2">
          <Button 
            variant="outline" 
            className="gap-2"
            onClick={() => generateFromFollowupsMutation.mutate()}
            disabled={generateFromFollowupsMutation.isPending}
            data-testid="generate-from-followups-btn"
          >
            {generateFromFollowupsMutation.isPending ? (
              <RefreshCw className="h-4 w-4 animate-spin" />
            ) : (
              <ClipboardList className="h-4 w-4" />
            )}
            From Followups
          </Button>
          <Dialog open={generateDialogOpen} onOpenChange={setGenerateDialogOpen}>
            <DialogTrigger asChild>
              <Button className="gap-2" data-testid="generate-reminders-btn">
                <Sparkles className="h-4 w-4" />
                Generate Reminders
              </Button>
            </DialogTrigger>
            <DialogContent className="bg-card border-border">
            <DialogHeader>
              <DialogTitle className="flex items-center gap-2">
                <Sparkles className="h-5 w-5 text-primary" />
                Generate Service Reminders
              </DialogTitle>
            </DialogHeader>
            <div className="space-y-4">
              <p className="text-sm text-muted-foreground">
                Select a vehicle to automatically generate personalized service reminders based on:
              </p>
              <ul className="text-sm text-muted-foreground space-y-1 list-disc list-inside">
                <li>Vehicle age and mileage</li>
                <li>Service history analysis</li>
                <li>Manufacturer recommendations</li>
                <li>Hybrid/EV specific maintenance (if applicable)</li>
              </ul>
              
              <Select value={selectedVehicle} onValueChange={setSelectedVehicle}>
                <SelectTrigger data-testid="select-vehicle-generate">
                  <SelectValue placeholder="Select a vehicle..." />
                </SelectTrigger>
                <SelectContent>
                  {vehicles.map((vehicle: Vehicle) => (
                    <SelectItem key={vehicle.id} value={vehicle.id}>
                      {vehicle.year} {vehicle.make} {vehicle.model} ({vehicle.plate})
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>

              <Button
                className="w-full gap-2"
                disabled={!selectedVehicle || generateMutation.isPending}
                onClick={() => generateMutation.mutate(selectedVehicle)}
                data-testid="confirm-generate-btn"
              >
                {generateMutation.isPending ? (
                  <RefreshCw className="h-4 w-4 animate-spin" />
                ) : (
                  <Sparkles className="h-4 w-4" />
                )}
                Generate Reminders
              </Button>
            </div>
          </DialogContent>
        </Dialog>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-4" data-testid="reminders-stats">
        <Card className="bg-red-500/10 border-red-500/30" data-testid="card-overdue-count">
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <AlertTriangle className="h-8 w-8 text-red-400" />
              <div>
                <p className="text-2xl font-bold text-red-400" data-testid="text-overdue-count">{overdueReminders.length}</p>
                <p className="text-sm text-red-400/70">Overdue</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="bg-amber-500/10 border-amber-500/30" data-testid="card-today-count">
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <Calendar className="h-8 w-8 text-amber-400" />
              <div>
                <p className="text-2xl font-bold text-amber-400" data-testid="text-today-count">{todayReminders.length}</p>
                <p className="text-sm text-amber-400/70">Due Today</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="bg-blue-500/10 border-blue-500/30" data-testid="card-upcoming-count">
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <Clock className="h-8 w-8 text-blue-400" />
              <div>
                <p className="text-2xl font-bold text-blue-400" data-testid="text-upcoming-count">{upcomingReminders.length}</p>
                <p className="text-sm text-blue-400/70">Upcoming</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="bg-green-500/10 border-green-500/30" data-testid="card-completed-count">
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <CheckCircle className="h-8 w-8 text-green-400" />
              <div>
                <p className="text-2xl font-bold text-green-400" data-testid="text-completed-count">
                  {filteredReminders.filter((r: ServiceReminder) => r.status === "Completed").length}
                </p>
                <p className="text-sm text-green-400/70">Completed</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      <Card className="bg-card border-border" data-testid="followups-section">
        <CardHeader className="pb-3">
          <div className="flex items-center justify-between">
            <div>
              <CardTitle className="text-lg flex items-center gap-2">
                <ClipboardList className="h-5 w-5 text-primary" />
                Pending Followups ({followups.filter((f: JobFollowup) => f.status === "Open").length})
              </CardTitle>
              <CardDescription>
                Deferred work and recommendations from inspections
              </CardDescription>
            </div>
            <Button 
              size="sm" 
              variant="outline" 
              className="gap-2"
              onClick={() => setAddFollowupDialogOpen(true)}
              data-testid="add-followup-btn"
            >
              <Plus className="h-4 w-4" />
              Add Followup
            </Button>
          </div>
        </CardHeader>
          <CardContent className="space-y-3">
            {followups.filter((f: JobFollowup) => f.status === "Open").slice(0, 5).map((followup: JobFollowup) => {
              const vehicle = vehicles.find((v: Vehicle) => v.id === followup.vehicleId);
              const customer = customers.find((c: Customer) => c.id === followup.customerId);
              const dueDate = followup.baseDate ? addDays(new Date(followup.baseDate), followup.resolutionDays || 30) : null;
              const isOverdue = dueDate && isPast(dueDate);
              
              return (
                <div
                  key={followup.id}
                  className={`p-3 rounded-lg border ${isOverdue ? 'bg-red-500/10 border-red-500/30' : 'bg-muted/30 border-border'}`}
                  data-testid={`followup-card-${followup.id}`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex-1">
                      <div className="flex items-center gap-2 flex-wrap">
                        <Badge 
                          variant={followup.urgency === "Critical" ? "destructive" : followup.urgency === "High" ? "default" : "secondary"}
                          className="text-xs"
                          data-testid={`followup-urgency-${followup.id}`}
                        >
                          {followup.urgency}
                        </Badge>
                        <Badge variant="outline" className="text-xs" data-testid={`followup-category-${followup.id}`}>
                          {followup.category}
                        </Badge>
                        {isOverdue && (
                          <Badge variant="destructive" className="text-xs animate-pulse">
                            Overdue
                          </Badge>
                        )}
                      </div>
                      <p className="text-sm font-medium mt-1" data-testid={`followup-desc-${followup.id}`}>
                        {followup.description}
                      </p>
                      {followup.recommendedAction && (
                        <p className="text-xs text-muted-foreground mt-1">
                          Action: {followup.recommendedAction}
                        </p>
                      )}
                      <div className="flex items-center gap-4 mt-2 text-xs text-muted-foreground">
                        {vehicle && (
                          <span className="flex items-center gap-1">
                            <Car className="h-3 w-3" />
                            {vehicle.make} {vehicle.model} ({vehicle.plate})
                          </span>
                        )}
                        {customer && (
                          <span className="flex items-center gap-1">
                            <User className="h-3 w-3" />
                            {customer.name}
                          </span>
                        )}
                        {dueDate && (
                          <span className={`flex items-center gap-1 ${isOverdue ? 'text-red-400' : ''}`}>
                            <Clock className="h-3 w-3" />
                            Due {format(dueDate, "MMM d, yyyy")}
                          </span>
                        )}
                      </div>
                    </div>
                    <div className="flex gap-1">
                      <Button
                        size="sm"
                        variant="ghost"
                        className="h-8 w-8 p-0 text-green-400 hover:bg-green-500/20"
                        onClick={() => completeFollowupMutation.mutate(followup.id)}
                        data-testid={`complete-followup-${followup.id}`}
                        title="Mark as completed"
                      >
                        <CheckCircle className="h-4 w-4" />
                      </Button>
                      <Button
                        size="sm"
                        variant="ghost"
                        className="h-8 w-8 p-0 text-red-400 hover:bg-red-500/20"
                        onClick={() => {
                          if (confirm("Delete this followup?")) {
                            deleteFollowupMutation.mutate(followup.id);
                          }
                        }}
                        data-testid={`delete-followup-${followup.id}`}
                        title="Delete followup"
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  </div>
                </div>
              );
            })}
            {followups.filter((f: JobFollowup) => f.status === "Open").length > 5 && (
              <p className="text-sm text-muted-foreground text-center py-2">
                +{followups.filter((f: JobFollowup) => f.status === "Open").length - 5} more followups
              </p>
            )}
          </CardContent>
        </Card>

      <Card className="bg-card border-border">
        <CardContent className="p-4">
          <div className="flex flex-col md:flex-row gap-4">
            <div className="flex-1 relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Search reminders..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-10"
                data-testid="search-reminders"
              />
            </div>
            <Select value={statusFilter} onValueChange={setStatusFilter}>
              <SelectTrigger className="w-[150px]" data-testid="filter-status">
                <Filter className="h-4 w-4 mr-2" />
                <SelectValue placeholder="Status" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Status</SelectItem>
                <SelectItem value="Pending">Pending</SelectItem>
                <SelectItem value="Sent">Sent</SelectItem>
                <SelectItem value="Completed">Completed</SelectItem>
                <SelectItem value="Dismissed">Dismissed</SelectItem>
              </SelectContent>
            </Select>
            <Select value={priorityFilter} onValueChange={setPriorityFilter}>
              <SelectTrigger className="w-[150px]" data-testid="filter-priority">
                <Filter className="h-4 w-4 mr-2" />
                <SelectValue placeholder="Priority" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Priority</SelectItem>
                <SelectItem value="High">High</SelectItem>
                <SelectItem value="Normal">Normal</SelectItem>
                <SelectItem value="Low">Low</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </CardContent>
      </Card>

      {overdueReminders.length > 0 && (
        <div className="space-y-3" data-testid="section-overdue">
          <h2 className="text-xl font-semibold text-red-400 flex items-center gap-2" data-testid="heading-overdue">
            <AlertTriangle className="h-5 w-5" />
            Overdue ({overdueReminders.length})
          </h2>
          <div className="space-y-3" data-testid="list-overdue">
            {overdueReminders.map((reminder: ServiceReminder) => (
              <ReminderCard key={reminder.id} reminder={reminder} />
            ))}
          </div>
        </div>
      )}

      {todayReminders.length > 0 && (
        <div className="space-y-3" data-testid="section-today">
          <h2 className="text-xl font-semibold text-amber-400 flex items-center gap-2" data-testid="heading-today">
            <Calendar className="h-5 w-5" />
            Due Today ({todayReminders.length})
          </h2>
          <div className="space-y-3" data-testid="list-today">
            {todayReminders.map((reminder: ServiceReminder) => (
              <ReminderCard key={reminder.id} reminder={reminder} />
            ))}
          </div>
        </div>
      )}

      {upcomingReminders.length > 0 && (
        <div className="space-y-3" data-testid="section-upcoming">
          <h2 className="text-xl font-semibold text-blue-400 flex items-center gap-2" data-testid="heading-upcoming">
            <Clock className="h-5 w-5" />
            Upcoming ({upcomingReminders.length})
          </h2>
          <div className="space-y-3" data-testid="list-upcoming">
            {upcomingReminders.map((reminder: ServiceReminder) => (
              <ReminderCard key={reminder.id} reminder={reminder} />
            ))}
          </div>
        </div>
      )}

      {filteredReminders.filter((r: ServiceReminder) => r.status === "Completed" || r.status === "Dismissed").length > 0 && (
        <div className="space-y-3" data-testid="section-completed">
          <h2 className="text-xl font-semibold text-muted-foreground flex items-center gap-2" data-testid="heading-completed">
            <CheckCircle className="h-5 w-5" />
            Completed/Dismissed
          </h2>
          <div className="space-y-3" data-testid="list-completed">
            {filteredReminders
              .filter((r: ServiceReminder) => r.status === "Completed" || r.status === "Dismissed")
              .map((reminder: ServiceReminder) => (
                <ReminderCard key={reminder.id} reminder={reminder} />
              ))}
          </div>
        </div>
      )}

      {filteredReminders.length === 0 && (
        <Card className="bg-card border-border" data-testid="empty-state">
          <CardContent className="p-12 text-center">
            <Bell className="h-16 w-16 text-muted-foreground mx-auto mb-4" />
            <h3 className="text-xl font-semibold text-foreground mb-2" data-testid="text-empty-title">No Reminders Found</h3>
            <p className="text-muted-foreground mb-4" data-testid="text-empty-description">
              Generate AI-powered service reminders for your vehicles to get started.
            </p>
            <Button onClick={() => setGenerateDialogOpen(true)} className="gap-2" data-testid="button-generate-empty">
              <Sparkles className="h-4 w-4" />
              Generate Reminders
            </Button>
          </CardContent>
        </Card>
      )}

      <Dialog open={addFollowupDialogOpen} onOpenChange={setAddFollowupDialogOpen}>
        <DialogContent className="bg-card border-border max-w-lg">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <ClipboardList className="h-5 w-5 text-primary" />
              Add New Followup
            </DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <div className="space-y-2">
              <Label>Vehicle</Label>
              <Select 
                value={newFollowup.vehicleId} 
                onValueChange={(value) => {
                  const vehicle = vehicles.find((v: Vehicle) => v.id === value);
                  setNewFollowup(prev => ({
                    ...prev,
                    vehicleId: value,
                    customerId: vehicle?.customerId || "",
                  }));
                }}
              >
                <SelectTrigger data-testid="select-vehicle-followup">
                  <SelectValue placeholder="Select a vehicle..." />
                </SelectTrigger>
                <SelectContent>
                  {vehicles.map((vehicle: Vehicle) => (
                    <SelectItem key={vehicle.id} value={vehicle.id}>
                      {vehicle.year} {vehicle.make} {vehicle.model} ({vehicle.plate})
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label>Job (Optional)</Label>
              <Select 
                value={newFollowup.jobId} 
                onValueChange={(value) => setNewFollowup(prev => ({ ...prev, jobId: value }))}
              >
                <SelectTrigger data-testid="select-job-followup">
                  <SelectValue placeholder="Link to a job..." />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="">No job selected</SelectItem>
                  {jobs.filter((job: Job) => job.vehicleId === newFollowup.vehicleId).map((job: Job) => (
                    <SelectItem key={job.id} value={job.id}>
                      Job #{job.id.slice(0, 8)} - {job.status}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>Category</Label>
                <Select 
                  value={newFollowup.category} 
                  onValueChange={(value) => setNewFollowup(prev => ({ ...prev, category: value }))}
                >
                  <SelectTrigger data-testid="select-category-followup">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Remaining Work">Remaining Work</SelectItem>
                    <SelectItem value="Followup">Followup</SelectItem>
                    <SelectItem value="Recommendation">Recommendation</SelectItem>
                    <SelectItem value="Deferred">Deferred</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label>Urgency</Label>
                <Select 
                  value={newFollowup.urgency} 
                  onValueChange={(value) => setNewFollowup(prev => ({ ...prev, urgency: value }))}
                >
                  <SelectTrigger data-testid="select-urgency-followup">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Low">Low</SelectItem>
                    <SelectItem value="Normal">Normal</SelectItem>
                    <SelectItem value="High">High</SelectItem>
                    <SelectItem value="Critical">Critical</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div className="space-y-2">
              <Label>Description</Label>
              <Textarea 
                placeholder="Describe the work needed..."
                value={newFollowup.description}
                onChange={(e) => setNewFollowup(prev => ({ ...prev, description: e.target.value }))}
                className="min-h-[80px]"
                data-testid="input-description-followup"
              />
            </div>

            <div className="space-y-2">
              <Label>Recommended Action</Label>
              <Textarea 
                placeholder="What action should be taken?"
                value={newFollowup.recommendedAction}
                onChange={(e) => setNewFollowup(prev => ({ ...prev, recommendedAction: e.target.value }))}
                className="min-h-[60px]"
                data-testid="input-action-followup"
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>Resolution Days</Label>
                <Input 
                  type="number"
                  min={1}
                  value={newFollowup.resolutionDays}
                  onChange={(e) => setNewFollowup(prev => ({ ...prev, resolutionDays: parseInt(e.target.value) || 30 }))}
                  data-testid="input-resolution-days"
                />
                <p className="text-xs text-muted-foreground">Days until work should be completed</p>
              </div>

              <div className="space-y-2">
                <Label>Followup Reminder</Label>
                <Input 
                  type="number"
                  min={1}
                  value={newFollowup.followupDays}
                  onChange={(e) => setNewFollowup(prev => ({ ...prev, followupDays: parseInt(e.target.value) || 7 }))}
                  data-testid="input-followup-days"
                />
                <p className="text-xs text-muted-foreground">Days before sending reminder</p>
              </div>
            </div>
          </div>
          <DialogFooter className="gap-2 sm:gap-0">
            <Button 
              variant="outline" 
              onClick={() => setAddFollowupDialogOpen(false)}
              data-testid="cancel-followup-btn"
            >
              Cancel
            </Button>
            <Button 
              disabled={!newFollowup.vehicleId || !newFollowup.description || createFollowupMutation.isPending}
              onClick={() => {
                createFollowupMutation.mutate({
                  vehicleId: newFollowup.vehicleId,
                  customerId: newFollowup.customerId,
                  jobId: newFollowup.jobId || undefined,
                  category: newFollowup.category,
                  description: newFollowup.description,
                  recommendedAction: newFollowup.recommendedAction || undefined,
                  urgency: newFollowup.urgency,
                  resolutionDays: newFollowup.resolutionDays,
                  followupDays: newFollowup.followupDays,
                } as any);
              }}
              className="gap-2"
              data-testid="submit-followup-btn"
            >
              {createFollowupMutation.isPending ? (
                <RefreshCw className="h-4 w-4 animate-spin" />
              ) : (
                <Plus className="h-4 w-4" />
              )}
              Add Followup
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}

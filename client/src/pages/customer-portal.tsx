import { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogFooter } from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Label } from "@/components/ui/label";
import { 
  FileText, Clock, AlertTriangle, CheckCircle, Car, LogOut, Download, 
  ChevronRight, Bell, User, Phone, Mail, Calendar, Wrench, 
  ClipboardCheck, Receipt, History, MessageCircle, Eye, QrCode, Share2, Copy, ExternalLink,
  ShieldCheck, Send, Volume2, VolumeX, Gift, Trophy, Star, Sparkles
} from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { Link, useLocation } from "wouter";
import { workshopConfig } from "@/lib/workshop-config";
import { useQuery, useMutation } from "@tanstack/react-query";
import { api } from "@/lib/api";
import { QRCodeSVG } from "qrcode.react";
import { useTranslation } from "react-i18next";
import { LanguageToggle } from "@/components/language-toggle";
import { useNotifications } from "@/hooks/use-notifications";
import { cn } from "@/lib/utils";
import { ConditionComparisonCard } from "@/components/condition-comparison";
import { compareInspections } from "@/lib/inspection-utils";
import type { Job, Invoice, Vehicle, Inspection } from "@shared/schema";

export default function CustomerPortal() {
  const [location, setLocation] = useLocation();
  const [selectedJob, setSelectedJob] = useState<Job | null>(null);
  const [selectedInvoice, setSelectedInvoice] = useState<Invoice | null>(null);
  const [selectedVehicle, setSelectedVehicle] = useState<Vehicle | null>(null);
  const [shareDialogOpen, setShareDialogOpen] = useState(false);
  const [certRequestDialogOpen, setCertRequestDialogOpen] = useState(false);
  const [certRequestVehicleId, setCertRequestVehicleId] = useState<string>("");
  const [certRequestSubmitted, setCertRequestSubmitted] = useState(false);
  const [notificationsEnabled, setNotificationsEnabled] = useState(true);
  const { toast } = useToast();
  const { t } = useTranslation();
  
  const { data: authData, isLoading: authLoading } = useQuery({
    queryKey: ["auth"],
    queryFn: api.auth.getMe,
    retry: false,
  });

  const customerId = authData?.customer?.id;

  const { data: vehicles = [] } = useQuery({
    queryKey: ["customer-vehicles", customerId],
    queryFn: () => api.customers.getVehicles(customerId!),
    enabled: !!customerId,
  });

  const { data: jobs = [] } = useQuery({
    queryKey: ["customer-jobs", customerId],
    queryFn: () => api.customers.getJobs(customerId!),
    enabled: !!customerId,
  });

  const { data: invoices = [] } = useQuery({
    queryKey: ["customer-invoices", customerId],
    queryFn: () => api.customers.getInvoices(customerId!),
    enabled: !!customerId,
  });

  const { data: jobTimeline = [] } = useQuery({
    queryKey: ["job-timeline", selectedJob?.id],
    queryFn: () => api.jobs.getTimeline(selectedJob!.id),
    enabled: !!selectedJob?.id,
  });

  const { data: inspections = [] } = useQuery({
    queryKey: ["vehicle-inspections", selectedVehicle?.id],
    queryFn: () => api.vehicles.getInspections(selectedVehicle!.id),
    enabled: !!selectedVehicle?.id,
  });

  const { data: conditionData } = useQuery({
    queryKey: ["vehicle-condition", selectedVehicle?.id],
    queryFn: () => api.vehicles.getConditionComparison(selectedVehicle!.id),
    enabled: !!selectedVehicle?.id,
  });

  const { data: loyaltyData } = useQuery({
    queryKey: ["customer-loyalty", customerId],
    queryFn: () => api.loyalty.getCustomerLoyalty(customerId!),
    enabled: !!customerId,
  });

  const { data: careTipsData } = useQuery({
    queryKey: ["customer-care-tips", customerId],
    queryFn: () => api.careTips.getCustomerSubscription(customerId!),
    enabled: !!customerId,
  });

  const { data: qrProfileData } = useQuery({
    queryKey: ["customer-qr-profile", customerId],
    queryFn: () => api.qrProfiles.getProfile(customerId!),
    enabled: !!customerId,
  });

  const conditionComparison = conditionData ? compareInspections(
    conditionData.currentInspection?.data as Record<string, number> || null,
    conditionData.currentInspection?.createdAt || "",
    conditionData.currentInspection?.type || "",
    conditionData.previousInspection?.data as Record<string, number> || null,
    conditionData.previousInspection?.createdAt || "",
    conditionData.previousInspection?.type || ""
  ) : null;

  const { isConnected } = useNotifications({
    userType: "customer",
    userId: customerId || "",
    userName: authData?.customer?.name || "",
    enabled: notificationsEnabled && !!customerId
  });

  const logoutMutation = useMutation({
    mutationFn: api.auth.logout,
    onSuccess: () => setLocation("/login"),
  });

  const certRequestMutation = useMutation({
    mutationFn: (data: { vehicleId: string; customerId: string }) => 
      api.certificateRequests.create(data),
    onSuccess: () => {
      setCertRequestSubmitted(true);
      toast({
        title: "Request Submitted",
        description: "Your certificate request has been sent to the workshop."
      });
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to submit certificate request. Please try again.",
        variant: "destructive"
      });
    }
  });

  useEffect(() => {
    if (!authLoading && (!authData || authData.type !== "customer")) {
      setLocation("/login");
    }
  }, [authData, authLoading, setLocation]);

  useEffect(() => {
    if (vehicles.length > 0 && !selectedVehicle) {
      setSelectedVehicle(vehicles[0]);
    }
  }, [vehicles, selectedVehicle]);

  if (authLoading || !authData?.customer) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin h-8 w-8 border-2 border-primary border-t-transparent rounded-full mx-auto mb-4"></div>
          <p className="text-muted-foreground">{t('common.loading')}</p>
        </div>
      </div>
    );
  }

  const customer = authData.customer;
  const activeJob = jobs.find(j => j.status !== "Job Done");
  const completedJobs = jobs.filter(j => j.status === "Job Done").length;
  const unpaidInvoices = invoices.filter(i => i.status === "Unpaid");
  const totalSpent = invoices.filter(i => i.status === "Paid").reduce((sum, inv) => sum + inv.amount, 0);

  const getStatusColor = (status: string) => {
    switch (status) {
      case "Checked In": return "bg-blue-500";
      case "Initial Inspection": return "bg-cyan-500";
      case "Work In Progress": return "bg-amber-500";
      case "Quality Check": return "bg-purple-500";
      case "Job Done": return "bg-green-500";
      default: return "bg-gray-500";
    }
  };

  const getProgressValue = (status: string) => {
    switch (status) {
      case "Checked In": return 20;
      case "Initial Inspection": return 40;
      case "Work In Progress": return 60;
      case "Quality Check": return 80;
      case "Job Done": return 100;
      default: return 0;
    }
  };

  return (
    <div className="min-h-screen bg-background text-foreground">
      <header className="sticky top-0 z-50 bg-card/80 backdrop-blur-md border-b border-border px-4 py-3">
        <div className="flex justify-between items-center">
          <div className="flex items-center gap-2">
            <img src={workshopConfig.logo} alt={workshopConfig.name} className="h-8 w-8 rounded" />
            <span className="font-display font-bold text-lg text-primary">{workshopConfig.name}</span>
          </div>
          <div className="flex items-center gap-2">
          {/* SOS Emergency Button */}
          <Button
            variant="destructive"
            size="sm"
            className="gap-1 animate-pulse hover:animate-none"
            onClick={() => {
              const phoneNumber = workshopConfig.contact.phone.replace(/[^0-9+]/g, '');
              const message = encodeURIComponent(
                `🚨 SOS - Emergency!\n\nCustomer: ${customer.name}\nPhone: ${customer.phone}\n\nI need urgent assistance. Please contact me immediately.`
              );
              window.open(`https://wa.me/${phoneNumber}?text=${message}`, '_blank');
            }}
            data-testid="sos-button"
          >
            <Phone className="h-4 w-4" />
            <span className="hidden sm:inline">SOS</span>
          </Button>
          <Button
            variant="ghost"
            size="icon"
            onClick={() => setNotificationsEnabled(!notificationsEnabled)}
            className="relative"
            data-testid="toggle-notifications-customer"
          >
            {notificationsEnabled ? (
              <Volume2 className={cn("h-5 w-5", isConnected ? "text-green-500" : "text-muted-foreground")} />
            ) : (
              <VolumeX className="h-5 w-5 text-muted-foreground" />
            )}
            {isConnected && notificationsEnabled && (
              <span className="absolute top-1 right-1 h-2 w-2 bg-green-500 rounded-full animate-pulse" />
            )}
          </Button>
          <LanguageToggle />
          <Dialog open={shareDialogOpen} onOpenChange={setShareDialogOpen}>
            <DialogTrigger asChild>
              <Button variant="ghost" size="icon">
                <Share2 className="h-5 w-5" />
              </Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle className="flex items-center gap-2">
                  <Share2 className="h-5 w-5 text-primary" />
                  Share Customer Portal
                </DialogTitle>
              </DialogHeader>
              <div className="space-y-4">
                <p className="text-sm text-muted-foreground">
                  Share this link with your family or business partners so they can access your vehicle service history and track ongoing jobs.
                </p>
                <div className="p-4 bg-secondary/30 rounded-lg space-y-3">
                  <Label className="text-xs text-muted-foreground">Portal URL</Label>
                  <div className="flex items-center gap-2">
                    <code className="flex-1 p-2 bg-background rounded text-xs break-all">
                      {window.location.origin}/customer/portal
                    </code>
                    <Button 
                      size="sm"
                      onClick={() => {
                        navigator.clipboard.writeText(`${window.location.origin}/customer/portal`);
                        toast({ 
                          title: "Link Copied!", 
                          description: "Portal link copied to clipboard" 
                        });
                      }}
                    >
                      <Copy className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
                <div className="p-4 bg-primary/5 border border-primary/20 rounded-lg space-y-3">
                  <p className="text-sm font-semibold">Login Credentials:</p>
                  <div className="grid grid-cols-1 gap-3 text-sm">
                    <div className="flex items-center justify-between p-2 bg-background rounded">
                      <div>
                        <Label className="text-xs text-muted-foreground">Username</Label>
                        <p className="font-mono font-bold">{authData?.customer?.username || "N/A"}</p>
                      </div>
                      <Button 
                        variant="ghost" 
                        size="sm"
                        onClick={() => {
                          navigator.clipboard.writeText(authData?.customer?.username || "");
                          toast({ title: "Copied!", description: "Username copied to clipboard" });
                        }}
                      >
                        <Copy className="h-4 w-4" />
                      </Button>
                    </div>
                    <div className="p-2 bg-background rounded">
                      <Label className="text-xs text-muted-foreground">Password</Label>
                      <p className="text-xs text-muted-foreground italic">Use the password you set when creating your account</p>
                    </div>
                  </div>
                  <div className="p-3 bg-amber-500/10 border border-amber-500/30 rounded-lg mt-2">
                    <p className="text-xs text-amber-400 flex items-center gap-1">
                      <AlertTriangle className="h-3 w-3" />
                      Share your login details only with trusted family members or business partners.
                    </p>
                  </div>
                </div>
                <div className="flex justify-center">
                  <QRCodeSVG 
                    value={`${window.location.origin}/customer/portal`}
                    size={120}
                    level="H"
                    className="p-2 bg-white rounded"
                  />
                </div>
                <p className="text-xs text-center text-muted-foreground">
                  Scan QR code to open portal on mobile
                </p>
              </div>
            </DialogContent>
          </Dialog>
          <Button variant="ghost" size="icon" className="relative">
            <Bell className="h-5 w-5" />
            {unpaidInvoices.length > 0 && (
              <span className="absolute -top-1 -right-1 h-4 w-4 bg-red-500 rounded-full text-[10px] flex items-center justify-center text-white">
                {unpaidInvoices.length}
              </span>
            )}
          </Button>
          <Button variant="ghost" size="icon" onClick={() => logoutMutation.mutate()}>
            <LogOut className="h-5 w-5" />
          </Button>
          </div>
        </div>
      </header>

      <main className="p-4 md:p-6 max-w-4xl mx-auto space-y-6 pb-24">
        {/* Customer Profile Card */}
        <Card className="border-primary/30 bg-gradient-to-r from-primary/5 to-card overflow-hidden">
          <CardContent className="p-4">
            <div className="flex items-center gap-4">
              <div className="h-16 w-16 rounded-full bg-primary/20 flex items-center justify-center text-2xl font-bold text-primary border-2 border-primary/50">
                {customer.name.charAt(0)}
              </div>
              <div className="flex-1">
                <p className="text-xs text-muted-foreground uppercase tracking-wider">Welcome to Your Dashboard</p>
                <h1 className="text-xl font-display font-bold text-primary">{customer.name}</h1>
                <div className="flex flex-wrap gap-3 mt-1">
                  <p className="text-sm text-muted-foreground flex items-center gap-1">
                    <Phone className="h-3 w-3" /> {customer.phone}
                  </p>
                  {qrProfileData && (
                    <Badge variant="outline" className="text-primary border-primary/50 font-mono">
                      ID: {qrProfileData.publicId}
                    </Badge>
                  )}
                </div>
              </div>
              {qrProfileData && (
                <div className="hidden sm:block">
                  <div className="bg-white p-1.5 rounded-lg shadow-sm">
                    <QRCodeSVG 
                      value={`${window.location.origin}/verify/${qrProfileData.qrToken}`}
                      size={60}
                      level="M"
                    />
                  </div>
                  <p className="text-[10px] text-center text-muted-foreground mt-1">Your QR</p>
                </div>
              )}
            </div>
          </CardContent>
        </Card>

        {activeJob && (
          <Card className="border-primary/50 bg-gradient-to-br from-primary/10 to-card overflow-hidden">
            <CardContent className="p-6">
              <div className="flex justify-between items-start mb-4">
                <div>
                  <Badge className={`${getStatusColor(activeJob.status)} text-white border-none`}>
                    {t('portal.activeService')}
                  </Badge>
                  <h2 className="text-xl font-bold mt-2">{t('portal.vehicleInService')}</h2>
                  <p className="text-sm text-muted-foreground">Job #{activeJob.id.slice(0, 8)}</p>
                </div>
                <Button 
                  variant="outline" 
                  size="sm"
                  onClick={() => setSelectedJob(activeJob)}
                >
                  <Eye className="h-4 w-4 me-1" /> {t('portal.track')}
                </Button>
              </div>
              
              <div className="space-y-3">
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">{t('portal.serviceStatus')}</span>
                  <span className="font-bold">{activeJob.status}</span>
                </div>
                <Progress value={getProgressValue(activeJob.status)} className="h-3" />
                <div className="flex gap-2 text-xs text-muted-foreground">
                  <span>{t('portal.checkedIn')}</span>
                  <span className="ms-auto">{t('portal.jobDone')}</span>
                </div>
              </div>
            </CardContent>
          </Card>
        )}

        <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
          <Card className="bg-card/50">
            <CardContent className="p-4 text-center">
              <Car className="h-6 w-6 mx-auto mb-2 text-blue-500" />
              <p className="text-2xl font-bold">{vehicles.length}</p>
              <p className="text-xs text-muted-foreground">{t('nav.vehicles')}</p>
            </CardContent>
          </Card>
          <Card className="bg-card/50">
            <CardContent className="p-4 text-center">
              <Wrench className="h-6 w-6 mx-auto mb-2 text-amber-500" />
              <p className="text-2xl font-bold">{completedJobs}</p>
              <p className="text-xs text-muted-foreground">{t('portal.completedServices')}</p>
            </CardContent>
          </Card>
          <Card className="bg-card/50">
            <CardContent className="p-4 text-center">
              <Receipt className="h-6 w-6 mx-auto mb-2 text-green-500" />
              <p className="text-2xl font-bold">{invoices.length}</p>
              <p className="text-xs text-muted-foreground">{t('nav.invoices')}</p>
            </CardContent>
          </Card>
          <Card className="bg-card/50">
            <CardContent className="p-4 text-center">
              <AlertTriangle className="h-6 w-6 mx-auto mb-2 text-red-500" />
              <p className="text-2xl font-bold">{unpaidInvoices.length}</p>
              <p className="text-xs text-muted-foreground">{t('portal.unpaidInvoices')}</p>
            </CardContent>
          </Card>
        </div>

        {/* Loyalty Rewards Progress */}
        <Card className="border-amber-500/30 bg-gradient-to-r from-amber-500/10 to-card overflow-hidden" data-testid="loyalty-section">
          <CardContent className="p-4">
            <div className="flex items-center gap-4">
              <div className="h-14 w-14 rounded-full bg-gradient-to-br from-amber-500 to-amber-600 flex items-center justify-center shadow-lg">
                <Gift className="h-7 w-7 text-white" />
              </div>
              <div className="flex-1">
                <div className="flex items-center gap-2 mb-1">
                  <h3 className="font-bold text-lg">{t('portal.loyaltyRewards')}</h3>
                  {loyaltyData?.rewards?.some((r: any) => r.status === "Earned") && (
                    <Badge className="bg-green-500 animate-pulse">{t('portal.rewardAvailable')}</Badge>
                  )}
                </div>
                <div className="flex items-center gap-2">
                  <Progress 
                    value={((loyaltyData?.stats?.totalServices || completedJobs) % 10) * 10} 
                    className="h-3 flex-1" 
                  />
                  <span className="text-sm font-mono font-bold">
                    {(loyaltyData?.stats?.totalServices || completedJobs) % 10}/10
                  </span>
                </div>
                <p className="text-xs text-muted-foreground mt-1">
                  {10 - ((loyaltyData?.stats?.totalServices || completedJobs) % 10)} {t('portal.servicesUntilFree')}
                </p>
              </div>
              {loyaltyData?.stats && loyaltyData.stats.totalRewards > 0 && (
                <div className="text-center px-4 border-s border-border">
                  <div className="flex items-center gap-1 text-amber-500">
                    <Trophy className="h-4 w-4" />
                    <span className="text-xl font-bold">{loyaltyData.stats.totalRewards}</span>
                  </div>
                  <p className="text-xs text-muted-foreground">{t('portal.rewardsEarned')}</p>
                </div>
              )}
            </div>
            
            {loyaltyData?.rewards && loyaltyData.rewards.filter((r: any) => r.status === "Earned").length > 0 && (
              <div className="mt-4 pt-4 border-t border-amber-500/20">
                <div className="flex items-center gap-2 text-amber-500">
                  <Sparkles className="h-4 w-4" />
                  <span className="font-bold text-sm">{t('portal.freeServiceReady')}</span>
                </div>
                <p className="text-xs text-muted-foreground mt-1">
                  {t('portal.mentionReward')}
                </p>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Certificate Validation Request */}
        <Card className="border-primary/30 bg-gradient-to-r from-primary/5 to-card" data-testid="cert-validation-section">
          <CardContent className="p-4">
            <div className="flex items-center gap-4">
              <div className="h-12 w-12 rounded-full bg-primary/20 flex items-center justify-center">
                <ShieldCheck className="h-6 w-6 text-primary" />
              </div>
              <div className="flex-1">
                <h3 className="font-bold text-lg">{t('portal.certificateRequest')}</h3>
                <p className="text-sm text-muted-foreground">
                  {t('portal.requestValidation')}
                </p>
              </div>
              <Button 
                onClick={() => {
                  setCertRequestDialogOpen(true);
                  setCertRequestSubmitted(false);
                  if (vehicles.length > 0) {
                    setCertRequestVehicleId(vehicles[0].id);
                  }
                }}
                className="gap-2"
                data-testid="request-cert-btn"
              >
                <ShieldCheck className="h-4 w-4" />
                {t('portal.requestCertificate')}
              </Button>
            </div>
          </CardContent>
        </Card>

        <Tabs defaultValue="vehicles" className="w-full">
          <TabsList className="w-full grid grid-cols-5 mb-4">
            <TabsTrigger value="vehicles" className="text-xs md:text-sm">
              <Car className="h-4 w-4 md:me-1" />
              <span className="hidden md:inline">{t('nav.vehicles')}</span>
            </TabsTrigger>
            <TabsTrigger value="history" className="text-xs md:text-sm">
              <History className="h-4 w-4 md:me-1" />
              <span className="hidden md:inline">{t('portal.serviceHistory')}</span>
            </TabsTrigger>
            <TabsTrigger value="invoices" className="text-xs md:text-sm">
              <Receipt className="h-4 w-4 md:me-1" />
              <span className="hidden md:inline">{t('nav.invoices')}</span>
            </TabsTrigger>
            <TabsTrigger value="qr" className="text-xs md:text-sm">
              <QrCode className="h-4 w-4 md:me-1" />
              <span className="hidden md:inline">QR</span>
            </TabsTrigger>
            <TabsTrigger value="alerts" className="text-xs md:text-sm">
              <Bell className="h-4 w-4 md:me-1" />
              <span className="hidden md:inline">{t('nav.reminders')}</span>
            </TabsTrigger>
          </TabsList>

          <TabsContent value="vehicles" className="space-y-4">
            {vehicles.length === 0 ? (
              <Card className="border-dashed">
                <CardContent className="p-8 text-center">
                  <Car className="h-12 w-12 mx-auto mb-4 text-muted-foreground opacity-50" />
                  <p className="text-muted-foreground">{t('portal.noVehicles')}</p>
                </CardContent>
              </Card>
            ) : (
              <div className="grid gap-4">
                {vehicles.map((vehicle) => (
                  <Card 
                    key={vehicle.id} 
                    className={`cursor-pointer transition-all ${selectedVehicle?.id === vehicle.id ? 'border-primary' : 'hover:border-primary/50'}`}
                    onClick={() => setSelectedVehicle(vehicle)}
                  >
                    <CardContent className="p-4">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-4">
                          <div className="h-14 w-14 rounded-lg bg-secondary/50 flex items-center justify-center">
                            <Car className="h-7 w-7 text-primary" />
                          </div>
                          <div>
                            <h3 className="font-bold text-lg">{vehicle.make} {vehicle.model}</h3>
                            <div className="flex gap-3 text-sm text-muted-foreground">
                              <span className="font-mono">{vehicle.plate}</span>
                              <span>{vehicle.year}</span>
                              <span>{vehicle.color}</span>
                            </div>
                          </div>
                        </div>
                        <ChevronRight className="h-5 w-5 text-muted-foreground" />
                      </div>
                      
                      {(vehicle.isHybrid || vehicle.mileage) && (
                        <div className="mt-3 pt-3 border-t flex gap-4 text-xs">
                          {vehicle.isHybrid && <Badge variant="outline">Hybrid</Badge>}
                          {vehicle.mileage && <span className="text-muted-foreground">{vehicle.mileage.toLocaleString()} km</span>}
                        </div>
                      )}
                    </CardContent>
                  </Card>
                ))}
              </div>
            )}

            {selectedVehicle && conditionComparison && (
              <div className="mt-4" data-testid="condition-comparison-section">
                <ConditionComparisonCard 
                  comparison={conditionComparison}
                  vehicleName={`${selectedVehicle.make} ${selectedVehicle.model}`}
                />
              </div>
            )}

            {selectedVehicle && inspections.length > 0 && (
              <Card className="mt-4">
                <CardHeader className="pb-2">
                  <CardTitle className="text-sm flex items-center gap-2">
                    <ClipboardCheck className="h-4 w-4" /> {t('portal.recentInspections')}
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-2">
                    {inspections.slice(0, 3).map((inspection) => (
                      <div key={inspection.id} className="flex justify-between items-center p-2 bg-secondary/20 rounded">
                        <div>
                          <p className="text-sm font-medium">{inspection.inspectionType} Inspection</p>
                          <p className="text-xs text-muted-foreground">
                            {new Date(inspection.createdAt).toLocaleDateString()}
                          </p>
                        </div>
                        <Badge variant={(inspection.overallScore ?? 0) >= 70 ? "default" : "destructive"}>
                          Score: {inspection.overallScore ?? 0}%
                        </Badge>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            )}
          </TabsContent>

          <TabsContent value="history" className="space-y-4">
            {jobs.length === 0 ? (
              <Card className="border-dashed">
                <CardContent className="p-8 text-center">
                  <History className="h-12 w-12 mx-auto mb-4 text-muted-foreground opacity-50" />
                  <p className="text-muted-foreground">{t('portal.noServiceHistory')}</p>
                </CardContent>
              </Card>
            ) : (
              <div className="space-y-3">
                {jobs.map((job) => (
                  <Card key={job.id} className="hover:border-primary/50 transition-colors">
                    <CardContent className="p-4">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-3">
                          <div className={`p-2 rounded-full ${getStatusColor(job.status)}`}>
                            {job.status === "Job Done" ? (
                              <CheckCircle className="h-4 w-4 text-white" />
                            ) : (
                              <Clock className="h-4 w-4 text-white" />
                            )}
                          </div>
                          <div>
                            <p className="font-medium">Job #{job.id.slice(0, 8)}</p>
                            <p className="text-xs text-muted-foreground">
                              {new Date(job.checkInDate).toLocaleDateString()}
                            </p>
                          </div>
                        </div>
                        <div className="flex items-center gap-2">
                          <Badge variant={job.status === "Job Done" ? "default" : "secondary"}>
                            {job.status}
                          </Badge>
                          <Button variant="ghost" size="icon" onClick={() => setSelectedJob(job)}>
                            <Eye className="h-4 w-4" />
                          </Button>
                        </div>
                      </div>
                      {job.notes && (
                        <p className="text-sm text-muted-foreground mt-2 pl-11">{job.notes}</p>
                      )}
                    </CardContent>
                  </Card>
                ))}
              </div>
            )}
          </TabsContent>

          <TabsContent value="invoices" className="space-y-4">
            {invoices.length === 0 ? (
              <Card className="border-dashed">
                <CardContent className="p-8 text-center">
                  <Receipt className="h-12 w-12 mx-auto mb-4 text-muted-foreground opacity-50" />
                  <p className="text-muted-foreground">No invoices yet</p>
                </CardContent>
              </Card>
            ) : (
              <>
                <div className="p-4 bg-secondary/20 rounded-lg flex justify-between items-center">
                  <div>
                    <p className="text-sm text-muted-foreground">Total Spent</p>
                    <p className="text-2xl font-bold">PKR {totalSpent.toLocaleString()}</p>
                  </div>
                  {unpaidInvoices.length > 0 && (
                    <div className="text-right">
                      <p className="text-sm text-amber-500">Outstanding</p>
                      <p className="text-xl font-bold text-amber-500">
                        PKR {unpaidInvoices.reduce((sum, inv) => sum + inv.amount, 0).toLocaleString()}
                      </p>
                    </div>
                  )}
                </div>

                <div className="space-y-3">
                  {invoices.map((invoice) => (
                    <Card key={invoice.id} className="hover:border-primary/50 transition-colors">
                      <CardContent className="p-4">
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-3">
                            <div className={`p-2 rounded ${invoice.status === "Paid" ? "bg-green-500/20" : "bg-amber-500/20"}`}>
                              <Receipt className={`h-5 w-5 ${invoice.status === "Paid" ? "text-green-500" : "text-amber-500"}`} />
                            </div>
                            <div>
                              <p className="font-bold">{invoice.invoiceNumber}</p>
                              <p className="text-xs text-muted-foreground">
                                {new Date(invoice.createdAt).toLocaleDateString()}
                              </p>
                            </div>
                          </div>
                          <div className="flex items-center gap-3">
                            <div className="text-right">
                              <p className="font-mono font-bold">PKR {invoice.amount.toLocaleString()}</p>
                              <Badge variant={invoice.status === "Paid" ? "default" : "secondary"} className="text-[10px]">
                                {invoice.status}
                              </Badge>
                            </div>
                            <Button variant="ghost" size="icon" onClick={() => setSelectedInvoice(invoice)}>
                              <Eye className="h-4 w-4" />
                            </Button>
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              </>
            )}
          </TabsContent>

          <TabsContent value="qr" className="space-y-4">
            <Card className="border-primary/30">
              <CardHeader className="pb-2">
                <CardTitle className="flex items-center gap-2">
                  <QrCode className="h-5 w-5 text-primary" />
                  {t('publicVerify.yourQRCode')}
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <p className="text-sm text-muted-foreground">
                  {t('publicVerify.qrDescription')}
                </p>
                
                {qrProfileData && (
                  <div className="flex flex-col md:flex-row gap-6 items-center">
                    <div className="bg-white p-4 rounded-lg shadow-lg">
                      <QRCodeSVG 
                        value={`${window.location.origin}/verify/${qrProfileData.qrToken}`}
                        size={180}
                        level="H"
                        includeMargin
                      />
                    </div>
                    
                    <div className="flex-1 space-y-4 w-full">
                      <div className="grid grid-cols-2 gap-3">
                        <div className="p-3 bg-secondary/20 rounded-lg text-center">
                          <p className="text-xs text-muted-foreground">{t('publicVerify.publicId')}</p>
                          <p className="font-mono font-bold text-primary">{qrProfileData.publicId}</p>
                        </div>
                        <div className="p-3 bg-secondary/20 rounded-lg text-center">
                          <p className="text-xs text-muted-foreground">{t('publicVerify.totalScans')}</p>
                          <p className="font-bold text-lg">{qrProfileData.totalScans}</p>
                        </div>
                      </div>
                      
                      {qrProfileData.lastScannedAt && (
                        <div className="p-3 bg-secondary/20 rounded-lg">
                          <p className="text-xs text-muted-foreground">{t('publicVerify.lastScanned')}</p>
                          <p className="font-medium">{new Date(qrProfileData.lastScannedAt).toLocaleString()}</p>
                        </div>
                      )}
                      
                      <div className="flex gap-2">
                        <Button 
                          className="flex-1" 
                          variant="outline"
                          onClick={() => {
                            navigator.clipboard.writeText(`${window.location.origin}/verify/${qrProfileData.qrToken}`);
                            toast({
                              title: t('qrProfile.linkCopied'),
                            });
                          }}
                        >
                          <Copy className="h-4 w-4 me-2" />
                          {t('qrProfile.copyLink')}
                        </Button>
                        <Button 
                          className="flex-1"
                          onClick={() => {
                            if (navigator.share) {
                              navigator.share({
                                title: `${authData?.customer?.name} - Vehicle Profile`,
                                text: 'View my verified vehicle service history',
                                url: `${window.location.origin}/verify/${qrProfileData.qrToken}`
                              });
                            }
                          }}
                        >
                          <Share2 className="h-4 w-4 me-2" />
                          {t('publicVerify.shareQR')}
                        </Button>
                      </div>
                    </div>
                  </div>
                )}
                
                <div className="pt-4 border-t border-border">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="font-medium">{t('publicVerify.publicAccess')}</p>
                      <p className="text-xs text-muted-foreground">
                        {qrProfileData?.publicAccessEnabled 
                          ? t('publicVerify.publicAccessEnabled')
                          : t('publicVerify.publicAccessDisabled')
                        }
                      </p>
                    </div>
                    <Badge className={qrProfileData?.publicAccessEnabled ? "bg-green-500" : "bg-muted"}>
                      {qrProfileData?.publicAccessEnabled ? t('portal.subscribed') : t('careTips.inactive')}
                    </Badge>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Vehicle-Specific QR for Buyers */}
            {vehicles.length > 0 && qrProfileData && (
              <Card className="border-green-500/30 bg-gradient-to-r from-green-500/10 to-card">
                <CardHeader className="pb-2">
                  <CardTitle className="flex items-center gap-2 text-green-500">
                    <Car className="h-5 w-5" />
                    Share Vehicle History with Buyers
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <p className="text-sm text-muted-foreground">
                    Selling your car? Share a verified link with potential buyers so they can see the complete service history and inspection reports.
                  </p>
                  
                  <div className="space-y-3">
                    <Label className="text-sm">Select Vehicle to Share</Label>
                    <Select 
                      value={selectedVehicle?.id || ""} 
                      onValueChange={(id) => setSelectedVehicle(vehicles.find(v => v.id === id) || null)}
                    >
                      <SelectTrigger>
                        <SelectValue placeholder="Select vehicle" />
                      </SelectTrigger>
                      <SelectContent>
                        {vehicles.map((v) => (
                          <SelectItem key={v.id} value={v.id}>
                            {v.make} {v.model} ({v.plate})
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>

                  {selectedVehicle && (
                    <div className="bg-secondary/30 p-4 rounded-lg space-y-3">
                      <div className="flex items-center justify-between">
                        <div>
                          <p className="font-bold">{selectedVehicle.make} {selectedVehicle.model}</p>
                          <p className="text-sm text-muted-foreground">{selectedVehicle.plate} • {selectedVehicle.year} • {selectedVehicle.color}</p>
                        </div>
                        <Badge variant="outline" className="text-green-500 border-green-500">Verified</Badge>
                      </div>
                      
                      <div className="flex gap-2">
                        <Button 
                          className="flex-1 bg-green-600 hover:bg-green-700"
                          onClick={() => {
                            const url = `${window.location.origin}/verify/${qrProfileData.qrToken}?vehicle=${selectedVehicle.id}`;
                            navigator.clipboard.writeText(url);
                            toast({
                              title: "Link Copied!",
                              description: "Share this link with potential buyers",
                            });
                          }}
                          data-testid="copy-vehicle-link"
                        >
                          <Copy className="h-4 w-4 me-2" />
                          Copy Buyer Link
                        </Button>
                        <Button 
                          variant="outline"
                          className="border-green-500 text-green-500 hover:bg-green-500/10"
                          onClick={() => {
                            const url = `${window.location.origin}/verify/${qrProfileData.qrToken}?vehicle=${selectedVehicle.id}`;
                            const text = `Check my verified vehicle history:\n${selectedVehicle.make} ${selectedVehicle.model} (${selectedVehicle.plate})\n\n${url}`;
                            const whatsappUrl = `https://wa.me/?text=${encodeURIComponent(text)}`;
                            window.open(whatsappUrl, '_blank');
                          }}
                          data-testid="share-vehicle-whatsapp"
                        >
                          <MessageCircle className="h-4 w-4 me-2" />
                          WhatsApp
                        </Button>
                      </div>
                    </div>
                  )}
                </CardContent>
              </Card>
            )}

            <Card className="bg-muted/30">
              <CardContent className="p-4">
                <h4 className="font-bold mb-2">{t('publicVerify.getCertificate')}</h4>
                <p className="text-sm text-muted-foreground mb-3">
                  {t('publicVerify.certificateDescription')}
                </p>
                <p className="text-xs text-muted-foreground">
                  When someone scans your QR code, they can:
                </p>
                <ul className="text-xs text-muted-foreground mt-2 space-y-1 list-disc list-inside">
                  <li>View last completed service</li>
                  <li>See pending work recommendations</li>
                  <li>Check vehicle current status</li>
                  <li>View inspection health score</li>
                  <li>Request validation certificate</li>
                </ul>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="alerts" className="space-y-4">
            {unpaidInvoices.length > 0 && (
              <Card className="border-red-500/20 bg-red-500/5">
                <CardContent className="p-4 flex gap-4">
                  <div className="bg-red-500/20 p-2 rounded-full h-fit">
                    <AlertTriangle className="h-5 w-5 text-red-500" />
                  </div>
                  <div className="flex-1">
                    <h3 className="font-bold text-red-500">Payment Due</h3>
                    <p className="text-sm text-muted-foreground mt-1">
                      You have {unpaidInvoices.length} unpaid invoice(s) totaling PKR {unpaidInvoices.reduce((sum, inv) => sum + inv.amount, 0).toLocaleString()}
                    </p>
                    <Button size="sm" variant="destructive" className="mt-3">
                      Pay Now
                    </Button>
                  </div>
                </CardContent>
              </Card>
            )}
            
            <Card className="border-amber-500/20 bg-amber-500/5">
              <CardContent className="p-4 flex gap-4">
                <div className="bg-amber-500/20 p-2 rounded-full h-fit">
                  <Clock className="h-5 w-5 text-amber-500" />
                </div>
                <div className="flex-1">
                  <h3 className="font-bold text-amber-500">Service Reminder</h3>
                  <p className="text-sm text-muted-foreground mt-1">
                    Regular maintenance helps keep your vehicle running smoothly. Schedule your next service soon!
                  </p>
                  <Button size="sm" className="mt-3 bg-amber-500 text-black hover:bg-amber-600">
                    <MessageCircle className="h-4 w-4 mr-1" /> Contact Workshop
                  </Button>
                </div>
              </CardContent>
            </Card>

            <Card className="border-blue-500/20 bg-blue-500/5">
              <CardContent className="p-4 flex gap-4">
                <div className="bg-blue-500/20 p-2 rounded-full h-fit">
                  <Bell className="h-5 w-5 text-blue-500" />
                </div>
                <div>
                  <h3 className="font-bold text-blue-500">Notifications Enabled</h3>
                  <p className="text-sm text-muted-foreground mt-1">
                    You'll receive updates about your vehicle service status via WhatsApp.
                  </p>
                </div>
              </CardContent>
            </Card>

            {/* Care Tips Subscription Status */}
            <Card className={`border-green-500/20 ${careTipsData?.subscription?.isSubscribed ? 'bg-green-500/5' : 'bg-muted/30'}`}>
              <CardContent className="p-4 flex gap-4">
                <div className={`p-2 rounded-full h-fit ${careTipsData?.subscription?.isSubscribed ? 'bg-green-500/20' : 'bg-muted'}`}>
                  <Sparkles className={`h-5 w-5 ${careTipsData?.subscription?.isSubscribed ? 'text-green-500' : 'text-muted-foreground'}`} />
                </div>
                <div className="flex-1">
                  <h3 className={`font-bold ${careTipsData?.subscription?.isSubscribed ? 'text-green-500' : 'text-muted-foreground'}`}>
                    {t('portal.careTipsSubscription')}
                  </h3>
                  <p className="text-sm text-muted-foreground mt-1">
                    {careTipsData?.subscription?.isSubscribed 
                      ? t('portal.careTipsActive')
                      : t('portal.careTipsInactive')
                    }
                  </p>
                  {careTipsData?.subscription?.isSubscribed && careTipsData?.logs?.length > 0 && (
                    <p className="text-xs text-muted-foreground mt-2">
                      {t('portal.lastTipReceived')}: {new Date(careTipsData.logs[0].sentAt).toLocaleDateString()}
                    </p>
                  )}
                </div>
                {careTipsData?.subscription?.isSubscribed && (
                  <Badge className="bg-green-500 h-fit">{t('portal.subscribed')}</Badge>
                )}
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </main>

      <Dialog open={!!selectedJob} onOpenChange={() => setSelectedJob(null)}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>Service Timeline</DialogTitle>
          </DialogHeader>
          {selectedJob && (
            <div className="space-y-4">
              <div className="p-4 bg-secondary/20 rounded-lg">
                <p className="text-sm text-muted-foreground">Job ID</p>
                <p className="font-mono font-bold">{selectedJob.id.slice(0, 8)}</p>
                <div className="mt-2 flex justify-between text-sm">
                  <span>Status</span>
                  <Badge className={getStatusColor(selectedJob.status)}>{selectedJob.status}</Badge>
                </div>
                <Progress value={getProgressValue(selectedJob.status)} className="h-2 mt-2" />
              </div>

              <ScrollArea className="h-64">
                <div className="relative pl-6 border-l-2 border-border space-y-4">
                  {jobTimeline.map((event, i) => (
                    <div key={event.id} className="relative">
                      <div className={`absolute -left-[25px] w-4 h-4 rounded-full ${getStatusColor(event.status)}`} />
                      <div className="ml-4">
                        <p className="font-medium text-sm">{event.title}</p>
                        {event.description && (
                          <p className="text-xs text-muted-foreground">{event.description}</p>
                        )}
                        <p className="text-xs text-muted-foreground mt-1">
                          {new Date(event.createdAt).toLocaleString()}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              </ScrollArea>
            </div>
          )}
        </DialogContent>
      </Dialog>

      <Dialog open={!!selectedInvoice} onOpenChange={() => setSelectedInvoice(null)}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>Invoice Details</DialogTitle>
          </DialogHeader>
          {selectedInvoice && (
            <div className="space-y-4">
              <div className="flex justify-between items-start">
                <div>
                  <p className="font-bold text-lg">{selectedInvoice.invoiceNumber}</p>
                  <p className="text-sm text-muted-foreground">
                    {new Date(selectedInvoice.createdAt).toLocaleDateString()}
                  </p>
                </div>
                <Badge variant={selectedInvoice.status === "Paid" ? "default" : "secondary"}>
                  {selectedInvoice.status}
                </Badge>
              </div>

              <div className="p-4 bg-secondary/20 rounded-lg space-y-2">
                {Array.isArray(selectedInvoice.items) && selectedInvoice.items.map((item: any, i: number) => (
                  <div key={i} className="flex justify-between text-sm">
                    <span>{item.name}</span>
                    <span className="font-mono">PKR {item.price.toLocaleString()}</span>
                  </div>
                ))}
                <div className="border-t pt-2 mt-2">
                  <div className="flex justify-between text-sm">
                    <span>Subtotal</span>
                    <span className="font-mono">PKR {selectedInvoice.subtotal.toLocaleString()}</span>
                  </div>
                  {(selectedInvoice.taxAmount ?? 0) > 0 && (
                    <div className="flex justify-between text-sm">
                      <span>Tax ({((selectedInvoice.taxRate ?? 0) * 100).toFixed(0)}%)</span>
                      <span className="font-mono">PKR {(selectedInvoice.taxAmount ?? 0).toLocaleString()}</span>
                    </div>
                  )}
                  <div className="flex justify-between font-bold mt-2">
                    <span>Total</span>
                    <span className="font-mono">PKR {selectedInvoice.amount.toLocaleString()}</span>
                  </div>
                </div>
              </div>

              <div className="flex justify-center p-4 bg-white rounded-lg">
                <QRCodeSVG 
                  value={`invoice:${selectedInvoice.id}`}
                  size={120}
                  level="M"
                />
              </div>

              <div className="flex gap-2">
                <Button variant="outline" className="flex-1 gap-2">
                  <Download className="h-4 w-4" /> Download
                </Button>
                {selectedInvoice.status === "Unpaid" && (
                  <Button className="flex-1">Pay Now</Button>
                )}
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>

      {/* Certificate Validation Request Dialog */}
      <Dialog open={certRequestDialogOpen} onOpenChange={(open) => {
        setCertRequestDialogOpen(open);
        if (!open) {
          setCertRequestVehicleId("");
          setCertRequestSubmitted(false);
        }
      }}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <ShieldCheck className="h-5 w-5 text-primary" />
              Request Certificate Validation
            </DialogTitle>
          </DialogHeader>
          
          {certRequestSubmitted ? (
            <div className="text-center py-8 space-y-4">
              <div className="h-16 w-16 rounded-full bg-green-500/20 flex items-center justify-center mx-auto">
                <CheckCircle className="h-8 w-8 text-green-500" />
              </div>
              <div>
                <h3 className="font-bold text-lg text-green-500">{t('sticker.requestSubmitted')}</h3>
                <p className="text-sm text-muted-foreground mt-2">
                  {t('sticker.requestSentMessage').replace('Newtech Autos', workshopConfig.name)}
                </p>
              </div>
              <div className="p-4 bg-secondary/20 rounded-lg text-left">
                <p className="text-xs text-muted-foreground">Expected Processing Time</p>
                <p className="font-bold">1-2 Business Days</p>
              </div>
              <Button 
                onClick={() => setCertRequestDialogOpen(false)}
                className="w-full"
              >
                Done
              </Button>
            </div>
          ) : (
            <div className="space-y-4">
              <p className="text-sm text-muted-foreground">
                Request an official inspection certificate for your vehicle. 
                The certificate will verify your vehicle's condition and service history.
              </p>
              
              <div className="space-y-2">
                <Label>Select Vehicle</Label>
                <Select value={certRequestVehicleId} onValueChange={setCertRequestVehicleId}>
                  <SelectTrigger data-testid="select-cert-vehicle">
                    <SelectValue placeholder="Choose a vehicle..." />
                  </SelectTrigger>
                  <SelectContent>
                    {vehicles.map((vehicle) => (
                      <SelectItem key={vehicle.id} value={vehicle.id}>
                        {vehicle.year} {vehicle.make} {vehicle.model} ({vehicle.plate})
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="p-4 bg-secondary/20 rounded-lg space-y-3">
                <p className="text-sm font-medium">Certificate includes:</p>
                <ul className="text-sm text-muted-foreground space-y-1">
                  <li className="flex items-center gap-2">
                    <CheckCircle className="h-4 w-4 text-green-500" />
                    Complete service history
                  </li>
                  <li className="flex items-center gap-2">
                    <CheckCircle className="h-4 w-4 text-green-500" />
                    Latest inspection report
                  </li>
                  <li className="flex items-center gap-2">
                    <CheckCircle className="h-4 w-4 text-green-500" />
                    Vehicle health score
                  </li>
                  <li className="flex items-center gap-2">
                    <CheckCircle className="h-4 w-4 text-green-500" />
                    QR code for verification
                  </li>
                </ul>
              </div>

              <div className="p-3 bg-amber-500/10 border border-amber-500/30 rounded-lg">
                <p className="text-xs text-amber-400 flex items-center gap-2">
                  <AlertTriangle className="h-4 w-4" />
                  A certification fee of PKR 500 may apply
                </p>
              </div>

              <DialogFooter className="gap-2 sm:gap-0">
                <Button 
                  variant="outline" 
                  onClick={() => setCertRequestDialogOpen(false)}
                >
                  Cancel
                </Button>
                <Button 
                  disabled={!certRequestVehicleId || certRequestMutation.isPending}
                  onClick={() => {
                    if (certRequestVehicleId && customerId) {
                      certRequestMutation.mutate({
                        vehicleId: certRequestVehicleId,
                        customerId
                      });
                    }
                  }}
                  className="gap-2"
                  data-testid="submit-cert-request-btn"
                >
                  {certRequestMutation.isPending ? (
                    <div className="animate-spin h-4 w-4 border-2 border-current border-t-transparent rounded-full" />
                  ) : (
                    <Send className="h-4 w-4" />
                  )}
                  {certRequestMutation.isPending ? "Submitting..." : "Submit Request"}
                </Button>
              </DialogFooter>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}

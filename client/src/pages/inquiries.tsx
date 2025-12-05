import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { api } from "@/lib/api";
import type { ExpectedInquiry } from "@shared/schema";
import { useTranslation } from "react-i18next";
import { useToast } from "@/hooks/use-toast";
import { format, formatDistanceToNow } from "date-fns";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Phone,
  MessageSquare,
  Plus,
  Clock,
  CheckCircle2,
  XCircle,
  Bell,
  BellOff,
  Trash2,
  Send,
  UserCheck,
  Calendar,
  Car,
  User,
} from "lucide-react";

export default function InquiriesPage() {
  const { t } = useTranslation();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [activeTab, setActiveTab] = useState("pending");
  const [showAddDialog, setShowAddDialog] = useState(false);
  const [formData, setFormData] = useState({
    customerName: "",
    phone: "",
    vehicleInfo: "",
    serviceInterest: "",
    notes: "",
    source: "Phone Call",
  });

  const { data: inquiries = [], isLoading } = useQuery({
    queryKey: ["inquiries"],
    queryFn: api.inquiries.getAll,
  });

  const createMutation = useMutation({
    mutationFn: api.inquiries.create,
    onSuccess: () => {
      toast({ title: t("inquiries.successCreated") });
      queryClient.invalidateQueries({ queryKey: ["inquiries"] });
      setShowAddDialog(false);
      setFormData({
        customerName: "",
        phone: "",
        vehicleInfo: "",
        serviceInterest: "",
        notes: "",
        source: "Phone Call",
      });
    },
  });

  const visitedMutation = useMutation({
    mutationFn: api.inquiries.markVisited,
    onSuccess: () => {
      toast({ title: t("inquiries.successVisited") });
      queryClient.invalidateQueries({ queryKey: ["inquiries"] });
    },
  });

  const disableMutation = useMutation({
    mutationFn: api.inquiries.disableReminders,
    onSuccess: () => {
      toast({ title: t("inquiries.successDisabled") });
      queryClient.invalidateQueries({ queryKey: ["inquiries"] });
    },
  });

  const sendReminderMutation = useMutation({
    mutationFn: api.inquiries.sendReminder,
    onSuccess: (data) => {
      toast({ 
        title: t("inquiries.successReminderSent"),
        description: data.message,
      });
      queryClient.invalidateQueries({ queryKey: ["inquiries"] });
    },
  });

  const deleteMutation = useMutation({
    mutationFn: api.inquiries.delete,
    onSuccess: () => {
      toast({ title: t("inquiries.successDeleted") });
      queryClient.invalidateQueries({ queryKey: ["inquiries"] });
    },
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    createMutation.mutate(formData);
  };

  const filteredInquiries = inquiries.filter((inquiry: ExpectedInquiry) => {
    if (activeTab === "all") return true;
    if (activeTab === "pending") return inquiry.status === "Pending";
    if (activeTab === "visited") return inquiry.status === "Visited";
    if (activeTab === "disabled") return inquiry.status === "Disabled";
    return true;
  });

  const getStatusBadge = (inquiry: ExpectedInquiry) => {
    if (inquiry.status === "Visited") {
      return <Badge className="bg-green-500/20 text-green-400 border-green-500/30">{t("inquiries.visited")}</Badge>;
    }
    if (inquiry.status === "Disabled") {
      return <Badge className="bg-gray-500/20 text-gray-400 border-gray-500/30">{t("inquiries.disabled")}</Badge>;
    }
    return <Badge className="bg-amber-500/20 text-amber-400 border-amber-500/30">{t("inquiries.pending")}</Badge>;
  };

  const getSourceLabel = (source: string) => {
    switch (source) {
      case "Phone Call": return t("inquiries.phoneCall");
      case "Walk-in": return t("inquiries.walkIn");
      case "Referral": return t("inquiries.referral");
      case "Social Media": return t("inquiries.socialMedia");
      default: return source;
    }
  };

  const openWhatsApp = (phone: string) => {
    const message = encodeURIComponent(t("inquiries.reminderMessage"));
    window.open(`https://wa.me/${phone.replace(/[^0-9]/g, "")}?text=${message}`, "_blank");
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
      </div>
    );
  }

  return (
    <div className="space-y-6" data-testid="inquiries-page">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight" data-testid="page-title">
            {t("inquiries.title")}
          </h1>
          <p className="text-muted-foreground mt-1">{t("inquiries.subtitle")}</p>
        </div>

        <Dialog open={showAddDialog} onOpenChange={setShowAddDialog}>
          <DialogTrigger asChild>
            <Button className="gap-2" data-testid="add-inquiry-btn">
              <Plus className="h-4 w-4" />
              {t("inquiries.addNew")}
            </Button>
          </DialogTrigger>
          <DialogContent className="sm:max-w-[500px]">
            <form onSubmit={handleSubmit}>
              <DialogHeader>
                <DialogTitle>{t("inquiries.addNew")}</DialogTitle>
                <DialogDescription>{t("inquiries.subtitle")}</DialogDescription>
              </DialogHeader>
              <div className="grid gap-4 py-4">
                <div className="grid gap-2">
                  <Label htmlFor="customerName">{t("inquiries.customerName")} *</Label>
                  <Input
                    id="customerName"
                    data-testid="input-customer-name"
                    value={formData.customerName}
                    onChange={(e) => setFormData({ ...formData, customerName: e.target.value })}
                    required
                  />
                </div>
                <div className="grid gap-2">
                  <Label htmlFor="phone">{t("inquiries.phone")} *</Label>
                  <Input
                    id="phone"
                    data-testid="input-phone"
                    value={formData.phone}
                    onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                    placeholder="0314-1234567"
                    required
                  />
                </div>
                <div className="grid gap-2">
                  <Label htmlFor="vehicleInfo">{t("inquiries.vehicleInfo")}</Label>
                  <Input
                    id="vehicleInfo"
                    data-testid="input-vehicle-info"
                    value={formData.vehicleInfo}
                    onChange={(e) => setFormData({ ...formData, vehicleInfo: e.target.value })}
                    placeholder="Toyota Corolla 2020"
                  />
                </div>
                <div className="grid gap-2">
                  <Label htmlFor="serviceInterest">{t("inquiries.serviceInterest")}</Label>
                  <Input
                    id="serviceInterest"
                    data-testid="input-service-interest"
                    value={formData.serviceInterest}
                    onChange={(e) => setFormData({ ...formData, serviceInterest: e.target.value })}
                    placeholder="Oil change, inspection..."
                  />
                </div>
                <div className="grid gap-2">
                  <Label htmlFor="source">{t("inquiries.source")}</Label>
                  <Select
                    value={formData.source}
                    onValueChange={(value) => setFormData({ ...formData, source: value })}
                  >
                    <SelectTrigger data-testid="select-source">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="Phone Call">{t("inquiries.phoneCall")}</SelectItem>
                      <SelectItem value="Walk-in">{t("inquiries.walkIn")}</SelectItem>
                      <SelectItem value="Referral">{t("inquiries.referral")}</SelectItem>
                      <SelectItem value="Social Media">{t("inquiries.socialMedia")}</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="grid gap-2">
                  <Label htmlFor="notes">{t("inquiries.notes")}</Label>
                  <Textarea
                    id="notes"
                    data-testid="input-notes"
                    value={formData.notes}
                    onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                    rows={2}
                  />
                </div>
              </div>
              <DialogFooter>
                <Button type="button" variant="outline" onClick={() => setShowAddDialog(false)}>
                  {t("common.cancel")}
                </Button>
                <Button type="submit" disabled={createMutation.isPending} data-testid="submit-inquiry-btn">
                  {createMutation.isPending ? "..." : t("common.save")}
                </Button>
              </DialogFooter>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      <Tabs value={activeTab} onValueChange={setActiveTab}>
        <TabsList className="grid w-full grid-cols-4 lg:w-[400px]">
          <TabsTrigger value="pending" data-testid="tab-pending">
            {t("inquiries.pending")}
          </TabsTrigger>
          <TabsTrigger value="visited" data-testid="tab-visited">
            {t("inquiries.visited")}
          </TabsTrigger>
          <TabsTrigger value="disabled" data-testid="tab-disabled">
            {t("inquiries.disabled")}
          </TabsTrigger>
          <TabsTrigger value="all" data-testid="tab-all">
            {t("inquiries.all")}
          </TabsTrigger>
        </TabsList>

        <TabsContent value={activeTab} className="mt-6">
          {filteredInquiries.length === 0 ? (
            <Card>
              <CardContent className="flex flex-col items-center justify-center py-12">
                <MessageSquare className="h-12 w-12 text-muted-foreground/50 mb-4" />
                <h3 className="text-lg font-semibold text-muted-foreground">
                  {t("inquiries.noInquiries")}
                </h3>
                <p className="text-sm text-muted-foreground mt-1">
                  {t("inquiries.addFirstInquiry")}
                </p>
              </CardContent>
            </Card>
          ) : (
            <div className="grid gap-4">
              {filteredInquiries.map((inquiry: ExpectedInquiry) => (
                <Card key={inquiry.id} data-testid={`inquiry-card-${inquiry.id}`}>
                  <CardHeader className="pb-3">
                    <div className="flex items-start justify-between">
                      <div className="space-y-1">
                        <CardTitle className="flex items-center gap-2">
                          <User className="h-5 w-5 text-primary" />
                          {inquiry.customerName}
                        </CardTitle>
                        <CardDescription className="flex items-center gap-4">
                          <span className="flex items-center gap-1">
                            <Phone className="h-3 w-3" />
                            {inquiry.phone}
                          </span>
                          {inquiry.vehicleInfo && (
                            <span className="flex items-center gap-1">
                              <Car className="h-3 w-3" />
                              {inquiry.vehicleInfo}
                            </span>
                          )}
                        </CardDescription>
                      </div>
                      <div className="flex items-center gap-2">
                        {getStatusBadge(inquiry)}
                      </div>
                    </div>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-4">
                      {inquiry.serviceInterest && (
                        <div className="text-sm">
                          <span className="text-muted-foreground">{t("inquiries.serviceInterest")}: </span>
                          {inquiry.serviceInterest}
                        </div>
                      )}
                      {inquiry.notes && (
                        <div className="text-sm">
                          <span className="text-muted-foreground">{t("inquiries.notes")}: </span>
                          {inquiry.notes}
                        </div>
                      )}

                      <div className="flex flex-wrap items-center gap-4 text-xs text-muted-foreground">
                        <span className="flex items-center gap-1">
                          <Calendar className="h-3 w-3" />
                          {t("inquiries.created")}: {format(new Date(inquiry.createdAt), "PPp")}
                        </span>
                        <Badge variant="outline">{getSourceLabel(inquiry.source || "Phone Call")}</Badge>
                      </div>

                      {inquiry.status === "Pending" && (
                        <div className="bg-secondary/30 rounded-lg p-3 space-y-2">
                          <div className="flex items-center justify-between">
                            <div className="flex items-center gap-2">
                              {inquiry.reminderEnabled ? (
                                <Bell className="h-4 w-4 text-amber-500" />
                              ) : (
                                <BellOff className="h-4 w-4 text-gray-500" />
                              )}
                              <span className="text-sm font-medium">
                                {inquiry.reminderEnabled ? t("inquiries.remindersEnabled") : t("inquiries.remindersDisabled")}
                              </span>
                            </div>
                            <div className="flex items-center gap-2">
                              {inquiry.whatsappStatus === "Sent" && (
                                <Badge variant="outline" className="text-green-500 border-green-500/30">
                                  <CheckCircle2 className="h-3 w-3 mr-1" />
                                  WhatsApp
                                </Badge>
                              )}
                              <span className="text-sm text-muted-foreground">
                                {t("inquiries.reminderCount")} {inquiry.reminderCount} {t("inquiries.of")} {inquiry.maxReminders} {t("inquiries.sent")}
                              </span>
                            </div>
                          </div>
                          {inquiry.nextReminderAt && inquiry.reminderEnabled && (
                            <div className="text-xs text-muted-foreground flex items-center gap-1">
                              <Clock className="h-3 w-3" />
                              {t("inquiries.nextReminder")}: {formatDistanceToNow(new Date(inquiry.nextReminderAt), { addSuffix: true })}
                            </div>
                          )}
                          {inquiry.lastReminderAt && (
                            <div className="text-xs text-muted-foreground flex items-center gap-1">
                              <CheckCircle2 className="h-3 w-3" />
                              {t("inquiries.lastReminder")}: {format(new Date(inquiry.lastReminderAt), "PPp")}
                            </div>
                          )}
                        </div>
                      )}

                      <div className="flex flex-wrap gap-2 pt-2 border-t border-border">
                        {inquiry.status === "Pending" && (
                          <>
                            <Button
                              size="sm"
                              variant="outline"
                              className="gap-1"
                              onClick={() => openWhatsApp(inquiry.phone)}
                              data-testid={`whatsapp-btn-${inquiry.id}`}
                            >
                              <Send className="h-3 w-3" />
                              WhatsApp
                            </Button>

                            {inquiry.reminderEnabled && inquiry.reminderCount < inquiry.maxReminders && (
                              <Button
                                size="sm"
                                variant="outline"
                                className="gap-1"
                                onClick={() => sendReminderMutation.mutate(inquiry.id)}
                                disabled={sendReminderMutation.isPending}
                                data-testid={`send-reminder-btn-${inquiry.id}`}
                              >
                                <Bell className="h-3 w-3" />
                                {t("inquiries.sendReminder")}
                              </Button>
                            )}

                            <AlertDialog>
                              <AlertDialogTrigger asChild>
                                <Button
                                  size="sm"
                                  variant="outline"
                                  className="gap-1 text-green-500 hover:text-green-600"
                                  data-testid={`mark-visited-btn-${inquiry.id}`}
                                >
                                  <UserCheck className="h-3 w-3" />
                                  {t("inquiries.markVisited")}
                                </Button>
                              </AlertDialogTrigger>
                              <AlertDialogContent>
                                <AlertDialogHeader>
                                  <AlertDialogTitle>{t("inquiries.markVisited")}</AlertDialogTitle>
                                  <AlertDialogDescription>
                                    {t("inquiries.confirmVisited")}
                                  </AlertDialogDescription>
                                </AlertDialogHeader>
                                <AlertDialogFooter>
                                  <AlertDialogCancel>{t("common.cancel")}</AlertDialogCancel>
                                  <AlertDialogAction onClick={() => visitedMutation.mutate(inquiry.id)}>
                                    {t("inquiries.markVisited")}
                                  </AlertDialogAction>
                                </AlertDialogFooter>
                              </AlertDialogContent>
                            </AlertDialog>

                            {inquiry.reminderEnabled && (
                              <AlertDialog>
                                <AlertDialogTrigger asChild>
                                  <Button
                                    size="sm"
                                    variant="outline"
                                    className="gap-1"
                                    data-testid={`disable-btn-${inquiry.id}`}
                                  >
                                    <BellOff className="h-3 w-3" />
                                    {t("inquiries.disableReminders")}
                                  </Button>
                                </AlertDialogTrigger>
                                <AlertDialogContent>
                                  <AlertDialogHeader>
                                    <AlertDialogTitle>{t("inquiries.disableReminders")}</AlertDialogTitle>
                                    <AlertDialogDescription>
                                      {t("inquiries.confirmDisable")}
                                    </AlertDialogDescription>
                                  </AlertDialogHeader>
                                  <AlertDialogFooter>
                                    <AlertDialogCancel>{t("common.cancel")}</AlertDialogCancel>
                                    <AlertDialogAction onClick={() => disableMutation.mutate(inquiry.id)}>
                                      {t("inquiries.disableReminders")}
                                    </AlertDialogAction>
                                  </AlertDialogFooter>
                                </AlertDialogContent>
                              </AlertDialog>
                            )}
                          </>
                        )}

                        <AlertDialog>
                          <AlertDialogTrigger asChild>
                            <Button
                              size="sm"
                              variant="ghost"
                              className="gap-1 text-destructive hover:text-destructive"
                              data-testid={`delete-btn-${inquiry.id}`}
                            >
                              <Trash2 className="h-3 w-3" />
                              {t("inquiries.deleteInquiry")}
                            </Button>
                          </AlertDialogTrigger>
                          <AlertDialogContent>
                            <AlertDialogHeader>
                              <AlertDialogTitle>{t("inquiries.deleteInquiry")}</AlertDialogTitle>
                              <AlertDialogDescription>
                                {t("inquiries.confirmDelete")}
                              </AlertDialogDescription>
                            </AlertDialogHeader>
                            <AlertDialogFooter>
                              <AlertDialogCancel>{t("common.cancel")}</AlertDialogCancel>
                              <AlertDialogAction
                                onClick={() => deleteMutation.mutate(inquiry.id)}
                                className="bg-destructive hover:bg-destructive/90"
                              >
                                {t("inquiries.deleteInquiry")}
                              </AlertDialogAction>
                            </AlertDialogFooter>
                          </AlertDialogContent>
                        </AlertDialog>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </TabsContent>
      </Tabs>
    </div>
  );
}

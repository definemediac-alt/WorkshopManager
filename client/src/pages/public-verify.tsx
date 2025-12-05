import { useState, useEffect } from "react";
import { useParams } from "wouter";
import { useQuery, useMutation } from "@tanstack/react-query";
import { useTranslation } from "react-i18next";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Separator } from "@/components/ui/separator";
import { useToast } from "@/hooks/use-toast";
import { api } from "@/lib/api";
import { workshopConfig } from "@/lib/workshop-config";
import { 
  Car, CheckCircle, AlertTriangle, Clock, Shield, FileText, 
  Wrench, Calendar, Phone, Mail, User, ChevronRight, Star,
  ClipboardCheck, Send, Loader2, ShieldCheck, X, ExternalLink
} from "lucide-react";

export default function PublicVerify() {
  const { t, i18n } = useTranslation();
  const { qrToken, vehicleId } = useParams<{ qrToken: string; vehicleId?: string }>();
  const { toast } = useToast();
  const [selectedVehicle, setSelectedVehicle] = useState<string | null>(vehicleId || null);
  const [showInspection, setShowInspection] = useState(false);
  const [showCertRequest, setShowCertRequest] = useState(false);
  const [certForm, setCertForm] = useState({
    requesterName: "",
    requesterPhone: "",
    requesterEmail: "",
    purpose: "buying"
  });

  const isRTL = i18n.language === "ur";

  const { data, isLoading, error } = useQuery({
    queryKey: ["public-verify", qrToken, vehicleId],
    queryFn: () => api.publicVerify.getVehicleData(qrToken!, vehicleId),
    enabled: !!qrToken,
  });

  const { data: inspectionData, isLoading: inspectionLoading } = useQuery({
    queryKey: ["public-inspection", qrToken, selectedVehicle],
    queryFn: () => api.publicVerify.getInspection(qrToken!, selectedVehicle!),
    enabled: !!qrToken && !!selectedVehicle && showInspection,
  });

  const certRequestMutation = useMutation({
    mutationFn: () => api.publicVerify.requestCertificate(qrToken!, {
      vehicleId: selectedVehicle!,
      ...certForm
    }),
    onSuccess: (data) => {
      toast({
        title: t('publicVerify.requestSuccess'),
        description: data.message,
      });
      setShowCertRequest(false);
    },
    onError: () => {
      toast({
        title: t('common.error'),
        description: t('publicVerify.requestFailed'),
        variant: "destructive",
      });
    }
  });

  useEffect(() => {
    if (data?.vehicles?.length === 1 && !selectedVehicle) {
      setSelectedVehicle(data.vehicles[0].id);
    }
  }, [data]);

  const activeVehicle = data?.vehicles?.find(v => v.id === selectedVehicle) || data?.vehicles?.[0];

  const getStatusColor = (status?: string) => {
    if (!status) return "bg-muted";
    switch (status) {
      case "Checked In": return "bg-blue-500";
      case "In Progress": return "bg-amber-500";
      case "Quality Check": return "bg-purple-500";
      case "Completed": return "bg-green-500";
      default: return "bg-muted";
    }
  };

  const getScoreColor = (score: number) => {
    if (score >= 80) return "text-green-500";
    if (score >= 60) return "text-amber-500";
    return "text-red-500";
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center" dir={isRTL ? "rtl" : "ltr"}>
        <div className="text-center">
          <Loader2 className="h-12 w-12 animate-spin mx-auto text-primary mb-4" />
          <p className="text-muted-foreground">{t('publicVerify.verifying')}</p>
        </div>
      </div>
    );
  }

  if (error || !data) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center p-4" dir={isRTL ? "rtl" : "ltr"}>
        <Card className="max-w-md w-full border-red-500/30">
          <CardContent className="p-6 text-center">
            <div className="w-16 h-16 rounded-full bg-red-500/20 flex items-center justify-center mx-auto mb-4">
              <X className="h-8 w-8 text-red-500" />
            </div>
            <h2 className="text-xl font-bold text-red-500 mb-2">{t('publicVerify.invalidQR')}</h2>
            <p className="text-muted-foreground">{t('publicVerify.invalidQRMessage')}</p>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background" dir={isRTL ? "rtl" : "ltr"}>
      <header className="bg-card border-b border-border sticky top-0 z-10">
        <div className="max-w-2xl mx-auto p-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="h-10 w-10 rounded-full bg-primary/20 flex items-center justify-center">
              <Shield className="h-5 w-5 text-primary" />
            </div>
            <div>
              <h1 className="font-bold">{workshopConfig.name}</h1>
              <p className="text-xs text-muted-foreground">{t('publicVerify.verifiedProfile')}</p>
            </div>
          </div>
          <Button
            variant="ghost"
            size="sm"
            onClick={() => i18n.changeLanguage(isRTL ? "en" : "ur")}
          >
            {isRTL ? "EN" : "اردو"}
          </Button>
        </div>
      </header>

      <main className="max-w-2xl mx-auto p-4 space-y-4">
        <Card className="border-primary/30 bg-gradient-to-r from-primary/5 to-card">
          <CardContent className="p-4">
            <div className="flex items-center gap-4">
              <div className="h-14 w-14 rounded-full bg-gradient-to-br from-primary to-primary/70 flex items-center justify-center">
                <User className="h-7 w-7 text-white" />
              </div>
              <div className="flex-1">
                <h2 className="text-xl font-bold">{data.customer.name}</h2>
                <div className="flex items-center gap-2 mt-1">
                  <Badge variant="secondary" className="font-mono">
                    {data.customer.publicId}
                  </Badge>
                  <Badge className="bg-green-500">
                    <ShieldCheck className="h-3 w-3 mr-1" />
                    {t('publicVerify.verified')}
                  </Badge>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        {data.vehicles.length > 1 && (
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm">{t('publicVerify.selectVehicle')}</CardTitle>
            </CardHeader>
            <CardContent className="p-4 pt-0">
              <Select value={selectedVehicle || ""} onValueChange={setSelectedVehicle}>
                <SelectTrigger>
                  <SelectValue placeholder={t('publicVerify.chooseVehicle')} />
                </SelectTrigger>
                <SelectContent>
                  {data.vehicles.map((v) => (
                    <SelectItem key={v.id} value={v.id}>
                      {v.year} {v.make} {v.model} - {v.plate}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </CardContent>
          </Card>
        )}

        {activeVehicle && (
          <>
            <Card>
              <CardHeader className="pb-3">
                <div className="flex items-center justify-between">
                  <CardTitle className="flex items-center gap-2">
                    <Car className="h-5 w-5" />
                    {t('publicVerify.vehicleDetails')}
                  </CardTitle>
                  {activeVehicle.currentStatus && (
                    <Badge className={getStatusColor(activeVehicle.currentStatus)}>
                      {activeVehicle.currentStatus}
                    </Badge>
                  )}
                </div>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div className="p-3 bg-secondary/20 rounded-lg">
                    <p className="text-xs text-muted-foreground">{t('portal.make')}</p>
                    <p className="font-bold">{activeVehicle.make}</p>
                  </div>
                  <div className="p-3 bg-secondary/20 rounded-lg">
                    <p className="text-xs text-muted-foreground">{t('portal.model')}</p>
                    <p className="font-bold">{activeVehicle.model}</p>
                  </div>
                  <div className="p-3 bg-secondary/20 rounded-lg">
                    <p className="text-xs text-muted-foreground">{t('portal.year')}</p>
                    <p className="font-bold">{activeVehicle.year}</p>
                  </div>
                  <div className="p-3 bg-secondary/20 rounded-lg">
                    <p className="text-xs text-muted-foreground">{t('portal.plate')}</p>
                    <p className="font-bold font-mono">{activeVehicle.plate}</p>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Tabs defaultValue="history" className="w-full">
              <TabsList className="grid w-full grid-cols-3">
                <TabsTrigger value="history" className="text-xs">
                  <Wrench className="h-4 w-4 mr-1" />
                  {t('publicVerify.lastService')}
                </TabsTrigger>
                <TabsTrigger value="pending" className="text-xs">
                  <Clock className="h-4 w-4 mr-1" />
                  {t('publicVerify.pendingWork')}
                </TabsTrigger>
                <TabsTrigger value="inspection" className="text-xs">
                  <ClipboardCheck className="h-4 w-4 mr-1" />
                  {t('publicVerify.inspection')}
                </TabsTrigger>
              </TabsList>

              <TabsContent value="history" className="mt-4">
                <Card>
                  <CardContent className="p-4">
                    {activeVehicle.lastService ? (
                      <div className="space-y-3">
                        <div className="flex items-center gap-3">
                          <div className="h-10 w-10 rounded-full bg-green-500/20 flex items-center justify-center">
                            <CheckCircle className="h-5 w-5 text-green-500" />
                          </div>
                          <div className="flex-1">
                            <p className="font-bold">{activeVehicle.lastService.description}</p>
                            <p className="text-sm text-muted-foreground">
                              {new Date(activeVehicle.lastService.date).toLocaleDateString()}
                            </p>
                          </div>
                          <Badge className="bg-green-500">{activeVehicle.lastService.status}</Badge>
                        </div>
                      </div>
                    ) : (
                      <div className="text-center py-8 text-muted-foreground">
                        <Wrench className="h-12 w-12 mx-auto mb-2 opacity-50" />
                        <p>{t('publicVerify.noServiceHistory')}</p>
                      </div>
                    )}
                  </CardContent>
                </Card>
              </TabsContent>

              <TabsContent value="pending" className="mt-4">
                <Card>
                  <CardContent className="p-4">
                    {activeVehicle.pendingWork && activeVehicle.pendingWork.length > 0 ? (
                      <div className="space-y-3">
                        {activeVehicle.pendingWork.map((work, index) => (
                          <div key={index} className="flex items-start gap-3 p-3 bg-amber-500/10 rounded-lg border border-amber-500/20">
                            <AlertTriangle className="h-5 w-5 text-amber-500 mt-0.5" />
                            <div className="flex-1">
                              <p className="font-medium">{work.description}</p>
                              <Badge variant="secondary" className="mt-1 text-xs">
                                {work.priority}
                              </Badge>
                            </div>
                          </div>
                        ))}
                      </div>
                    ) : (
                      <div className="text-center py-8 text-muted-foreground">
                        <CheckCircle className="h-12 w-12 mx-auto mb-2 text-green-500" />
                        <p className="text-green-600">{t('publicVerify.noPendingWork')}</p>
                      </div>
                    )}
                  </CardContent>
                </Card>
              </TabsContent>

              <TabsContent value="inspection" className="mt-4">
                <Card>
                  <CardContent className="p-4">
                    {activeVehicle.latestInspection ? (
                      <div className="space-y-4">
                        <div className="flex items-center justify-between">
                          <div>
                            <p className="text-sm text-muted-foreground">{t('publicVerify.lastInspection')}</p>
                            <p className="font-medium">
                              {new Date(activeVehicle.latestInspection.date).toLocaleDateString()}
                            </p>
                          </div>
                          <div className="text-center">
                            <div className={`text-3xl font-bold ${getScoreColor(activeVehicle.latestInspection.overallScore)}`}>
                              {activeVehicle.latestInspection.overallScore}%
                            </div>
                            <p className="text-xs text-muted-foreground">{t('publicVerify.healthScore')}</p>
                          </div>
                        </div>
                        <Progress 
                          value={activeVehicle.latestInspection.overallScore} 
                          className="h-3"
                        />
                        <Badge variant="secondary">{activeVehicle.latestInspection.type}</Badge>
                        <Button 
                          className="w-full" 
                          variant="outline"
                          onClick={() => setShowInspection(true)}
                        >
                          <FileText className="h-4 w-4 mr-2" />
                          {t('publicVerify.viewFullReport')}
                        </Button>
                      </div>
                    ) : (
                      <div className="text-center py-8 text-muted-foreground">
                        <ClipboardCheck className="h-12 w-12 mx-auto mb-2 opacity-50" />
                        <p>{t('publicVerify.noInspection')}</p>
                      </div>
                    )}
                  </CardContent>
                </Card>
              </TabsContent>
            </Tabs>

            <Card className="border-primary/30">
              <CardContent className="p-4">
                <div className="flex items-center gap-4">
                  <div className="h-12 w-12 rounded-full bg-primary/20 flex items-center justify-center">
                    <Shield className="h-6 w-6 text-primary" />
                  </div>
                  <div className="flex-1">
                    <h3 className="font-bold">{t('publicVerify.getCertificate')}</h3>
                    <p className="text-sm text-muted-foreground">
                      {t('publicVerify.certificateDescription')}
                    </p>
                  </div>
                  <Button onClick={() => setShowCertRequest(true)}>
                    <Send className="h-4 w-4 mr-2" />
                    {t('publicVerify.request')}
                  </Button>
                </div>
              </CardContent>
            </Card>
          </>
        )}

        <div className="text-center py-4 text-xs text-muted-foreground">
          <p>{t('publicVerify.poweredBy')} {workshopConfig.name}</p>
          <p className="mt-1">{workshopConfig.contact.phone}</p>
        </div>
      </main>

      <Dialog open={showInspection} onOpenChange={setShowInspection}>
        <DialogContent className="max-w-lg max-h-[80vh] overflow-auto">
          <DialogHeader>
            <DialogTitle>{t('publicVerify.inspectionReport')}</DialogTitle>
            <DialogDescription>
              {inspectionData && `${inspectionData.vehicle.year} ${inspectionData.vehicle.make} ${inspectionData.vehicle.model}`}
            </DialogDescription>
          </DialogHeader>
          {inspectionLoading ? (
            <div className="py-8 text-center">
              <Loader2 className="h-8 w-8 animate-spin mx-auto" />
            </div>
          ) : inspectionData ? (
            <ScrollArea className="max-h-96">
              <div className="space-y-2">
                {Object.entries(inspectionData.data).map(([key, value]) => (
                  <div key={key} className="flex items-center justify-between p-2 bg-secondary/20 rounded">
                    <span className="text-sm capitalize">{key.replace(/_/g, ' ')}</span>
                    <div className="flex items-center gap-2">
                      <Progress value={value as number} className="w-20 h-2" />
                      <span className={`text-sm font-mono ${getScoreColor(value as number)}`}>
                        {value}%
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </ScrollArea>
          ) : (
            <p className="text-center text-muted-foreground py-4">{t('publicVerify.noInspectionData')}</p>
          )}
        </DialogContent>
      </Dialog>

      <Dialog open={showCertRequest} onOpenChange={setShowCertRequest}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{t('publicVerify.requestCertificate')}</DialogTitle>
            <DialogDescription>
              {t('publicVerify.requestCertificateDesc')}
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <div>
              <Label>{t('publicVerify.yourName')}</Label>
              <Input
                value={certForm.requesterName}
                onChange={(e) => setCertForm(f => ({ ...f, requesterName: e.target.value }))}
                placeholder={t('publicVerify.enterName')}
              />
            </div>
            <div>
              <Label>{t('publicVerify.yourPhone')}</Label>
              <Input
                value={certForm.requesterPhone}
                onChange={(e) => setCertForm(f => ({ ...f, requesterPhone: e.target.value }))}
                placeholder="03xx-xxxxxxx"
              />
            </div>
            <div>
              <Label>{t('publicVerify.yourEmail')} ({t('common.optional')})</Label>
              <Input
                type="email"
                value={certForm.requesterEmail}
                onChange={(e) => setCertForm(f => ({ ...f, requesterEmail: e.target.value }))}
                placeholder="email@example.com"
              />
            </div>
            <div>
              <Label>{t('publicVerify.purpose')}</Label>
              <Select value={certForm.purpose} onValueChange={(v) => setCertForm(f => ({ ...f, purpose: v }))}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="buying">{t('publicVerify.purposeBuying')}</SelectItem>
                  <SelectItem value="insurance">{t('publicVerify.purposeInsurance')}</SelectItem>
                  <SelectItem value="verification">{t('publicVerify.purposeVerification')}</SelectItem>
                  <SelectItem value="other">{t('publicVerify.purposeOther')}</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <Button 
              className="w-full" 
              onClick={() => certRequestMutation.mutate()}
              disabled={certRequestMutation.isPending || !certForm.requesterName || !certForm.requesterPhone}
            >
              {certRequestMutation.isPending ? (
                <Loader2 className="h-4 w-4 mr-2 animate-spin" />
              ) : (
                <Send className="h-4 w-4 mr-2" />
              )}
              {t('publicVerify.submitRequest')}
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}

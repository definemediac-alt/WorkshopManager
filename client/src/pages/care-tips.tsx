import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Switch } from "@/components/ui/switch";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useToast } from "@/hooks/use-toast";
import { api } from "@/lib/api";
import { useTranslation } from "react-i18next";
import { 
  Bell, 
  Users, 
  MessageCircle, 
  CheckCircle, 
  Clock, 
  CloudSun,
  Wind,
  Car,
  Phone,
  Send,
  UserPlus,
  UserMinus,
  Thermometer,
  Settings,
  ExternalLink,
  MapPin
} from "lucide-react";

export default function CareTipsPage() {
  const { t } = useTranslation();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [selectedCustomer, setSelectedCustomer] = useState<any>(null);
  const [previewDialogOpen, setPreviewDialogOpen] = useState(false);
  const [generatedTips, setGeneratedTips] = useState<any>(null);
  const [subscribeDialogOpen, setSubscribeDialogOpen] = useState(false);
  const [selectedCity, setSelectedCity] = useState("Karachi");

  const { data: stats = { totalSubscriptions: 0, activeSubscriptions: 0, tipsSentToday: 0 } } = useQuery({
    queryKey: ["care-tips-stats"],
    queryFn: api.careTips.getStats,
    refetchInterval: 30000,
  });

  const { data: allSubscriptions = [], isLoading: loadingAll } = useQuery({
    queryKey: ["care-tips-subscriptions"],
    queryFn: api.careTips.getAllSubscriptions,
  });

  const { data: dueSubscriptions = [], isLoading: loadingDue } = useQuery({
    queryKey: ["care-tips-due"],
    queryFn: api.careTips.getDueSubscriptions,
    refetchInterval: 60000,
  });

  const { data: customers = [] } = useQuery({
    queryKey: ["customers"],
    queryFn: api.customers.getAll,
  });

  const subscribeMutation = useMutation({
    mutationFn: ({ customerId, city }: { customerId: string; city: string }) => 
      api.careTips.subscribe(customerId, city),
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ["care-tips-subscriptions"] });
      queryClient.invalidateQueries({ queryKey: ["care-tips-stats"] });
      setSubscribeDialogOpen(false);
      
      if (data.whatsappUrl) {
        window.open(data.whatsappUrl, '_blank');
      }
      
      toast({
        title: t('careTips.subscribed'),
        description: t('careTips.subscribedDesc'),
      });
    },
    onError: () => {
      toast({
        title: t('common.error'),
        description: t('careTips.subscribeFailed'),
        variant: "destructive",
      });
    },
  });

  const unsubscribeMutation = useMutation({
    mutationFn: (customerId: string) => api.careTips.unsubscribe(customerId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["care-tips-subscriptions"] });
      queryClient.invalidateQueries({ queryKey: ["care-tips-stats"] });
      
      toast({
        title: t('careTips.unsubscribed'),
        description: t('careTips.unsubscribedDesc'),
      });
    },
  });

  const generateMutation = useMutation({
    mutationFn: ({ customerId, language }: { customerId: string; language: string }) =>
      api.careTips.generateTips(customerId, language),
    onSuccess: (data) => {
      setGeneratedTips(data);
      setPreviewDialogOpen(true);
      queryClient.invalidateQueries({ queryKey: ["care-tips-stats"] });
    },
    onError: () => {
      toast({
        title: t('common.error'),
        description: t('careTips.generateFailed'),
        variant: "destructive",
      });
    },
  });

  const unsubscribedCustomers = customers.filter((c: any) => 
    !allSubscriptions.some((s: any) => s.customerId === c.id)
  );

  const pakistanCities = [
    "Karachi", "Lahore", "Islamabad", "Rawalpindi", "Faisalabad",
    "Multan", "Peshawar", "Quetta", "Sialkot", "Gujranwala"
  ];

  return (
    <div className="space-y-6 animate-in slide-in-from-bottom-4 duration-500">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h1 className="text-3xl font-display font-bold text-foreground flex items-center gap-3">
            <Bell className="h-8 w-8 text-primary" />
            {t('careTips.title')}
          </h1>
          <p className="text-muted-foreground">{t('careTips.subtitle')}</p>
        </div>
        <Button onClick={() => setSubscribeDialogOpen(true)} className="gap-2" data-testid="add-subscription-btn">
          <UserPlus className="h-4 w-4" />
          {t('careTips.addSubscription')}
        </Button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card className="bg-gradient-to-br from-primary/10 to-card">
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="h-12 w-12 rounded-full bg-primary/20 flex items-center justify-center">
                <Users className="h-6 w-6 text-primary" />
              </div>
              <div>
                <p className="text-2xl font-bold">{stats.totalSubscriptions}</p>
                <p className="text-xs text-muted-foreground">{t('careTips.totalSubscribers')}</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="bg-gradient-to-br from-green-500/10 to-card">
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="h-12 w-12 rounded-full bg-green-500/20 flex items-center justify-center">
                <CheckCircle className="h-6 w-6 text-green-500" />
              </div>
              <div>
                <p className="text-2xl font-bold">{stats.activeSubscriptions}</p>
                <p className="text-xs text-muted-foreground">{t('careTips.activeSubscribers')}</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="bg-gradient-to-br from-blue-500/10 to-card">
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="h-12 w-12 rounded-full bg-blue-500/20 flex items-center justify-center">
                <Send className="h-6 w-6 text-blue-500" />
              </div>
              <div>
                <p className="text-2xl font-bold">{stats.tipsSentToday}</p>
                <p className="text-xs text-muted-foreground">{t('careTips.tipsSentToday')}</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="bg-gradient-to-br from-amber-500/10 to-card">
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="h-12 w-12 rounded-full bg-amber-500/20 flex items-center justify-center">
                <Clock className="h-6 w-6 text-amber-500" />
              </div>
              <div>
                <p className="text-2xl font-bold">{dueSubscriptions.length}</p>
                <p className="text-xs text-muted-foreground">{t('careTips.dueForTips')}</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      <Tabs defaultValue="due" className="w-full">
        <TabsList className="grid w-full grid-cols-2 mb-4">
          <TabsTrigger value="due" className="relative">
            <Clock className="h-4 w-4 me-2" />
            {t('careTips.dueTab')}
            {dueSubscriptions.length > 0 && (
              <span className="absolute -top-1 -end-1 h-5 w-5 rounded-full bg-amber-500 text-white text-xs flex items-center justify-center">
                {dueSubscriptions.length}
              </span>
            )}
          </TabsTrigger>
          <TabsTrigger value="all">
            <Users className="h-4 w-4 me-2" />
            {t('careTips.allSubscribersTab')}
          </TabsTrigger>
        </TabsList>

        <TabsContent value="due" className="space-y-4">
          {loadingDue ? (
            <Card>
              <CardContent className="p-8 text-center">
                <div className="animate-spin h-8 w-8 border-2 border-primary border-t-transparent rounded-full mx-auto mb-4" />
                <p className="text-muted-foreground">{t('common.loading')}</p>
              </CardContent>
            </Card>
          ) : dueSubscriptions.length === 0 ? (
            <Card className="border-dashed">
              <CardContent className="p-8 text-center">
                <CheckCircle className="h-12 w-12 mx-auto mb-4 text-green-500 opacity-50" />
                <h3 className="font-bold mb-2">{t('careTips.allCaughtUp')}</h3>
                <p className="text-muted-foreground">{t('careTips.noTipsDue')}</p>
              </CardContent>
            </Card>
          ) : (
            <div className="grid gap-4">
              {dueSubscriptions.map((sub: any) => (
                <Card key={sub.id} className="border-amber-500/50 bg-gradient-to-r from-amber-500/5 to-card" data-testid={`due-card-${sub.id}`}>
                  <CardContent className="p-4">
                    <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
                      <div className="flex items-center gap-4">
                        <div className="h-14 w-14 rounded-full bg-amber-500/20 flex items-center justify-center">
                          <CloudSun className="h-7 w-7 text-amber-500" />
                        </div>
                        <div>
                          <div className="flex items-center gap-2 mb-1">
                            <h3 className="font-bold text-lg">{sub.customer?.name || 'Unknown'}</h3>
                            <Badge className="bg-green-500">{t('careTips.active')}</Badge>
                          </div>
                          <div className="flex gap-3 text-sm text-muted-foreground">
                            <span className="flex items-center gap-1">
                              <Phone className="h-3 w-3" />
                              {sub.customer?.phone}
                            </span>
                            <span className="flex items-center gap-1">
                              <MapPin className="h-3 w-3" />
                              {sub.city || 'Karachi'}
                            </span>
                          </div>
                          {sub.vehicles?.[0] && (
                            <p className="text-sm mt-1 flex items-center gap-1">
                              <Car className="h-3 w-3" />
                              {sub.vehicles[0].make} {sub.vehicles[0].model}
                              {sub.vehicles[0].isHybrid && (
                                <Badge variant="outline" className="ms-1 text-xs">Hybrid</Badge>
                              )}
                            </p>
                          )}
                        </div>
                      </div>
                      
                      <div className="flex gap-2 w-full md:w-auto">
                        <Button
                          onClick={() => generateMutation.mutate({ 
                            customerId: sub.customerId, 
                            language: "en" 
                          })}
                          disabled={generateMutation.isPending}
                          className="flex-1 md:flex-none gap-2"
                          data-testid={`generate-btn-${sub.id}`}
                        >
                          <Send className="h-4 w-4" />
                          {t('careTips.generateTips')}
                        </Button>
                        <Button
                          variant="outline"
                          onClick={() => generateMutation.mutate({ 
                            customerId: sub.customerId, 
                            language: "ur" 
                          })}
                          disabled={generateMutation.isPending}
                          className="gap-2"
                        >
                          اردو
                        </Button>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </TabsContent>

        <TabsContent value="all" className="space-y-4">
          {loadingAll ? (
            <Card>
              <CardContent className="p-8 text-center">
                <div className="animate-spin h-8 w-8 border-2 border-primary border-t-transparent rounded-full mx-auto mb-4" />
              </CardContent>
            </Card>
          ) : allSubscriptions.length === 0 ? (
            <Card className="border-dashed">
              <CardContent className="p-8 text-center">
                <Bell className="h-12 w-12 mx-auto mb-4 text-muted-foreground opacity-50" />
                <h3 className="font-bold mb-2">{t('careTips.noSubscribers')}</h3>
                <p className="text-muted-foreground">{t('careTips.noSubscribersDesc')}</p>
              </CardContent>
            </Card>
          ) : (
            <div className="space-y-3">
              {allSubscriptions.map((sub: any) => (
                <Card key={sub.id} className={!sub.isSubscribed ? "opacity-60" : ""}>
                  <CardContent className="p-4">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-4">
                        <div className={`h-10 w-10 rounded-full flex items-center justify-center ${
                          sub.isSubscribed ? "bg-green-500/20" : "bg-muted"
                        }`}>
                          {sub.isSubscribed ? (
                            <Bell className="h-5 w-5 text-green-500" />
                          ) : (
                            <UserMinus className="h-5 w-5 text-muted-foreground" />
                          )}
                        </div>
                        <div>
                          <p className="font-medium">{sub.customer?.name}</p>
                          <div className="flex gap-2 text-sm text-muted-foreground">
                            <span>{sub.customer?.phone}</span>
                            <span>|</span>
                            <span>{sub.city}</span>
                            <span>|</span>
                            <span>{sub.totalTipsSent} {t('careTips.tipsSent')}</span>
                          </div>
                        </div>
                      </div>
                      <div className="flex items-center gap-3">
                        <Badge variant={sub.isSubscribed ? "default" : "secondary"}>
                          {sub.isSubscribed ? t('careTips.active') : t('careTips.inactive')}
                        </Badge>
                        {sub.isSubscribed ? (
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => unsubscribeMutation.mutate(sub.customerId)}
                          >
                            <UserMinus className="h-4 w-4" />
                          </Button>
                        ) : (
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => subscribeMutation.mutate({ 
                              customerId: sub.customerId, 
                              city: sub.city 
                            })}
                          >
                            <UserPlus className="h-4 w-4" />
                          </Button>
                        )}
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </TabsContent>
      </Tabs>

      <Dialog open={subscribeDialogOpen} onOpenChange={setSubscribeDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{t('careTips.addSubscription')}</DialogTitle>
            <DialogDescription>
              {t('careTips.addSubscriptionDesc')}
            </DialogDescription>
          </DialogHeader>
          
          <div className="space-y-4">
            <div className="space-y-2">
              <Label>{t('careTips.selectCustomer')}</Label>
              <Select 
                value={selectedCustomer?.id || ""} 
                onValueChange={(val) => setSelectedCustomer(customers.find((c: any) => c.id === val))}
              >
                <SelectTrigger>
                  <SelectValue placeholder={t('careTips.selectCustomerPlaceholder')} />
                </SelectTrigger>
                <SelectContent>
                  {unsubscribedCustomers.map((customer: any) => (
                    <SelectItem key={customer.id} value={customer.id}>
                      {customer.name} - {customer.phone}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            
            <div className="space-y-2">
              <Label>{t('careTips.selectCity')}</Label>
              <Select value={selectedCity} onValueChange={setSelectedCity}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {pakistanCities.map((city) => (
                    <SelectItem key={city} value={city}>{city}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>
          
          <DialogFooter>
            <Button variant="outline" onClick={() => setSubscribeDialogOpen(false)}>
              {t('common.cancel')}
            </Button>
            <Button 
              onClick={() => {
                if (selectedCustomer) {
                  subscribeMutation.mutate({ 
                    customerId: selectedCustomer.id, 
                    city: selectedCity 
                  });
                }
              }}
              disabled={!selectedCustomer || subscribeMutation.isPending}
            >
              {t('careTips.subscribe')}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={previewDialogOpen} onOpenChange={setPreviewDialogOpen}>
        <DialogContent className="max-w-2xl max-h-[80vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <MessageCircle className="h-5 w-5" />
              {t('careTips.messagePreview')}
            </DialogTitle>
          </DialogHeader>
          
          {generatedTips && (
            <div className="space-y-4">
              {generatedTips.weather && (
                <div className="flex gap-4 p-3 bg-secondary/30 rounded-lg">
                  <div className="flex items-center gap-2">
                    <Thermometer className="h-4 w-4 text-amber-500" />
                    <span>{generatedTips.weather.temperature}°C</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <CloudSun className="h-4 w-4 text-blue-500" />
                    <span>{generatedTips.weather.description}</span>
                  </div>
                  {generatedTips.airQuality && (
                    <div className="flex items-center gap-2">
                      <Wind className="h-4 w-4 text-green-500" />
                      <span>AQI: {generatedTips.airQuality.aqi}</span>
                    </div>
                  )}
                </div>
              )}
              
              <div className="p-4 bg-card border rounded-lg whitespace-pre-wrap text-sm">
                {generatedTips.message}
              </div>
              
              <div className="flex gap-2">
                <Button 
                  className="flex-1 gap-2"
                  onClick={() => {
                    window.open(generatedTips.whatsappUrl, '_blank');
                    setPreviewDialogOpen(false);
                  }}
                >
                  <ExternalLink className="h-4 w-4" />
                  {t('careTips.openWhatsApp')}
                </Button>
                <Button 
                  variant="outline"
                  onClick={() => {
                    navigator.clipboard.writeText(generatedTips.message);
                    toast({ title: t('common.copied') });
                  }}
                >
                  {t('common.copy')}
                </Button>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}

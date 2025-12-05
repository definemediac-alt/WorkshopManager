import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Checkbox } from "@/components/ui/checkbox";
import { Textarea } from "@/components/ui/textarea";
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
  Settings,
  ExternalLink,
  MapPin,
  Sparkles,
  PenLine,
  CheckSquare,
  Square,
  Users2
} from "lucide-react";

export default function CareTipsPage() {
  const { t } = useTranslation();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  
  const [selectedCustomer, setSelectedCustomer] = useState<any>(null);
  const [subscribeDialogOpen, setSubscribeDialogOpen] = useState(false);
  const [selectedCity, setSelectedCity] = useState("Karachi");
  
  const [sendDialogOpen, setSendDialogOpen] = useState(false);
  const [sendMode, setSendMode] = useState<"auto" | "manual">("auto");
  const [selectedSubscribers, setSelectedSubscribers] = useState<Set<string>>(new Set());
  const [selectAll, setSelectAll] = useState(false);
  const [sendLanguage, setSendLanguage] = useState("en");
  const [manualMessage, setManualMessage] = useState("");
  const [bulkResults, setBulkResults] = useState<any>(null);
  const [resultsDialogOpen, setResultsDialogOpen] = useState(false);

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

  const activeSubscriptions = allSubscriptions.filter((s: any) => s.isSubscribed);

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

  const bulkSendMutation = useMutation({
    mutationFn: (data: { subscriberIds?: string[]; sendToAll?: boolean; language: string; manualMessage?: string }) =>
      api.careTips.bulkSend(data),
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ["care-tips-stats"] });
      queryClient.invalidateQueries({ queryKey: ["care-tips-subscriptions"] });
      queryClient.invalidateQueries({ queryKey: ["care-tips-due"] });
      
      setBulkResults(data);
      setSendDialogOpen(false);
      setResultsDialogOpen(true);
      setSelectedSubscribers(new Set());
      setSelectAll(false);
      setManualMessage("");
    },
    onError: () => {
      toast({
        title: t('common.error'),
        description: t('careTips.sendFailed'),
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

  const handleSelectSubscriber = (subId: string) => {
    const newSelected = new Set(selectedSubscribers);
    if (newSelected.has(subId)) {
      newSelected.delete(subId);
    } else {
      newSelected.add(subId);
    }
    setSelectedSubscribers(newSelected);
    setSelectAll(newSelected.size === activeSubscriptions.length);
  };

  const handleSelectAll = () => {
    if (selectAll) {
      setSelectedSubscribers(new Set());
      setSelectAll(false);
    } else {
      setSelectedSubscribers(new Set(activeSubscriptions.map((s: any) => s.id)));
      setSelectAll(true);
    }
  };

  const handleBulkSend = () => {
    const data: any = {
      language: sendLanguage,
    };
    
    if (selectAll) {
      data.sendToAll = true;
    } else {
      data.subscriberIds = Array.from(selectedSubscribers);
    }
    
    if (sendMode === "manual" && manualMessage.trim()) {
      data.manualMessage = manualMessage;
    }
    
    bulkSendMutation.mutate(data);
  };

  const openAllWhatsAppLinks = () => {
    if (bulkResults?.results) {
      bulkResults.results.forEach((result: any, index: number) => {
        setTimeout(() => {
          window.open(result.whatsappUrl, '_blank');
        }, index * 500);
      });
    }
  };

  const templateMessages = {
    en: [
      "🚗 Quick Reminder: Check your tire pressure this week for safer driving!",
      "🔧 Your vehicle might be due for an oil change. Visit us for a quick service!",
      "☀️ Hot weather ahead! Make sure your AC is working properly.",
      "🌧️ Rainy season is coming. Check your wipers and brakes!",
      "⚡ Is your battery more than 2 years old? Consider getting it tested."
    ],
    ur: [
      "🚗 یاد دہانی: اس ہفتے اپنے ٹائر پریشر چیک کریں!",
      "🔧 آپ کی گاڑی کو آئل چینج کی ضرورت ہو سکتی ہے۔ ہمارے پاس آئیں!",
      "☀️ گرم موسم آ رہا ہے! اپنا AC چیک کروائیں۔",
      "🌧️ بارش کا موسم آ رہا ہے۔ وائپرز اور بریکس چیک کریں!",
      "⚡ کیا آپ کی بیٹری 2 سال سے پرانی ہے؟ ٹیسٹ کروائیں۔"
    ]
  };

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
        <div className="flex gap-2">
          {selectedSubscribers.size > 0 && (
            <Button 
              onClick={() => setSendDialogOpen(true)} 
              className="gap-2 bg-green-600 hover:bg-green-700"
              data-testid="send-selected-btn"
            >
              <Send className="h-4 w-4" />
              {t('careTips.sendToSelected')} ({selectedSubscribers.size})
            </Button>
          )}
          <Button onClick={() => setSubscribeDialogOpen(true)} className="gap-2" data-testid="add-subscription-btn">
            <UserPlus className="h-4 w-4" />
            {t('careTips.addSubscription')}
          </Button>
        </div>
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

        <Card 
          className="bg-gradient-to-br from-amber-500/10 to-card cursor-pointer hover:border-amber-500/50 transition-colors"
          onClick={() => {
            setSelectedSubscribers(new Set(dueSubscriptions.map((s: any) => s.id)));
            setSelectAll(false);
          }}
        >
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

      <Card>
        <CardHeader className="pb-3">
          <div className="flex items-center justify-between">
            <CardTitle className="flex items-center gap-2">
              <Users2 className="h-5 w-5" />
              {t('careTips.subscriberList')}
            </CardTitle>
            <div className="flex items-center gap-4">
              <div className="flex items-center gap-2">
                <Checkbox 
                  checked={selectAll} 
                  onCheckedChange={handleSelectAll}
                  id="select-all"
                />
                <Label htmlFor="select-all" className="text-sm cursor-pointer">
                  {t('careTips.selectAll')} ({activeSubscriptions.length})
                </Label>
              </div>
              {activeSubscriptions.length > 0 && (
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => {
                    setSelectAll(true);
                    setSelectedSubscribers(new Set(activeSubscriptions.map((s: any) => s.id)));
                    setSendDialogOpen(true);
                  }}
                  className="gap-2"
                >
                  <Users className="h-4 w-4" />
                  {t('careTips.sendToAll')}
                </Button>
              )}
            </div>
          </div>
        </CardHeader>
        <CardContent>
          {loadingAll ? (
            <div className="p-8 text-center">
              <div className="animate-spin h-8 w-8 border-2 border-primary border-t-transparent rounded-full mx-auto mb-4" />
            </div>
          ) : allSubscriptions.length === 0 ? (
            <div className="p-8 text-center border border-dashed rounded-lg">
              <Bell className="h-12 w-12 mx-auto mb-4 text-muted-foreground opacity-50" />
              <h3 className="font-bold mb-2">{t('careTips.noSubscribers')}</h3>
              <p className="text-muted-foreground">{t('careTips.noSubscribersDesc')}</p>
            </div>
          ) : (
            <div className="space-y-2">
              {allSubscriptions.map((sub: any) => {
                const isDue = dueSubscriptions.some((d: any) => d.id === sub.id);
                const isSelected = selectedSubscribers.has(sub.id);
                
                return (
                  <div 
                    key={sub.id} 
                    className={`flex items-center gap-4 p-3 rounded-lg border transition-colors ${
                      isSelected ? "bg-primary/10 border-primary" : 
                      isDue ? "bg-amber-500/10 border-amber-500/30" : 
                      !sub.isSubscribed ? "opacity-50 bg-muted/30" : "hover:bg-muted/50"
                    }`}
                    data-testid={`subscriber-row-${sub.id}`}
                  >
                    {sub.isSubscribed && (
                      <Checkbox
                        checked={isSelected}
                        onCheckedChange={() => handleSelectSubscriber(sub.id)}
                      />
                    )}
                    
                    <div className={`h-10 w-10 rounded-full flex items-center justify-center ${
                      isDue ? "bg-amber-500/20" : sub.isSubscribed ? "bg-green-500/20" : "bg-muted"
                    }`}>
                      {isDue ? (
                        <Clock className="h-5 w-5 text-amber-500" />
                      ) : sub.isSubscribed ? (
                        <Bell className="h-5 w-5 text-green-500" />
                      ) : (
                        <UserMinus className="h-5 w-5 text-muted-foreground" />
                      )}
                    </div>
                    
                    <div className="flex-1">
                      <div className="flex items-center gap-2">
                        <p className="font-medium">{sub.customer?.name}</p>
                        {isDue && <Badge className="bg-amber-500 text-xs">{t('careTips.due')}</Badge>}
                        {sub.customer?.vehicles?.[0]?.isHybrid && (
                          <Badge variant="outline" className="text-xs">Hybrid</Badge>
                        )}
                      </div>
                      <div className="flex gap-3 text-sm text-muted-foreground">
                        <span className="flex items-center gap-1">
                          <Phone className="h-3 w-3" />
                          {sub.customer?.phone}
                        </span>
                        <span className="flex items-center gap-1">
                          <MapPin className="h-3 w-3" />
                          {sub.city}
                        </span>
                        <span>{sub.totalTipsSent || 0} {t('careTips.tipsSent')}</span>
                      </div>
                    </div>
                    
                    <div className="flex items-center gap-2">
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
                );
              })}
            </div>
          )}
        </CardContent>
      </Card>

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

      <Dialog open={sendDialogOpen} onOpenChange={setSendDialogOpen}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Send className="h-5 w-5" />
              {t('careTips.sendTips')}
            </DialogTitle>
            <DialogDescription>
              {selectAll 
                ? t('careTips.sendingToAll', { count: activeSubscriptions.length })
                : t('careTips.sendingToSelected', { count: selectedSubscribers.size })
              }
            </DialogDescription>
          </DialogHeader>
          
          <Tabs value={sendMode} onValueChange={(v) => setSendMode(v as "auto" | "manual")}>
            <TabsList className="grid w-full grid-cols-2">
              <TabsTrigger value="auto" className="gap-2">
                <Sparkles className="h-4 w-4" />
                {t('careTips.autoGenerate')}
              </TabsTrigger>
              <TabsTrigger value="manual" className="gap-2">
                <PenLine className="h-4 w-4" />
                {t('careTips.manualCompose')}
              </TabsTrigger>
            </TabsList>
            
            <TabsContent value="auto" className="space-y-4">
              <div className="p-4 bg-secondary/30 rounded-lg">
                <p className="text-sm text-muted-foreground">
                  {t('careTips.autoGenerateDesc')}
                </p>
                <div className="flex gap-2 mt-3 flex-wrap">
                  <Badge variant="outline"><CloudSun className="h-3 w-3 me-1" />{t('careTips.weatherBased')}</Badge>
                  <Badge variant="outline"><Wind className="h-3 w-3 me-1" />{t('careTips.airQualityBased')}</Badge>
                  <Badge variant="outline"><Car className="h-3 w-3 me-1" />{t('careTips.vehicleBased')}</Badge>
                </div>
              </div>
            </TabsContent>
            
            <TabsContent value="manual" className="space-y-4">
              <div className="space-y-2">
                <Label>{t('careTips.customMessage')}</Label>
                <Textarea
                  value={manualMessage}
                  onChange={(e) => setManualMessage(e.target.value)}
                  placeholder={t('careTips.customMessagePlaceholder')}
                  rows={5}
                />
              </div>
              
              <div className="space-y-2">
                <Label className="text-sm text-muted-foreground">{t('careTips.quickTemplates')}</Label>
                <div className="flex flex-wrap gap-2">
                  {templateMessages[sendLanguage as "en" | "ur"].map((template, i) => (
                    <Button
                      key={i}
                      variant="outline"
                      size="sm"
                      onClick={() => setManualMessage(template)}
                      className="text-xs h-auto py-1 whitespace-normal text-start"
                    >
                      {template.substring(0, 40)}...
                    </Button>
                  ))}
                </div>
              </div>
            </TabsContent>
          </Tabs>
          
          <div className="space-y-2">
            <Label>{t('careTips.language')}</Label>
            <Select value={sendLanguage} onValueChange={setSendLanguage}>
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="en">English</SelectItem>
                <SelectItem value="ur">اردو (Urdu)</SelectItem>
              </SelectContent>
            </Select>
          </div>
          
          <DialogFooter>
            <Button variant="outline" onClick={() => setSendDialogOpen(false)}>
              {t('common.cancel')}
            </Button>
            <Button 
              onClick={handleBulkSend}
              disabled={bulkSendMutation.isPending || (sendMode === "manual" && !manualMessage.trim())}
              className="gap-2"
            >
              {bulkSendMutation.isPending ? (
                <div className="animate-spin h-4 w-4 border-2 border-white border-t-transparent rounded-full" />
              ) : (
                <Send className="h-4 w-4" />
              )}
              {t('careTips.sendNow')}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={resultsDialogOpen} onOpenChange={setResultsDialogOpen}>
        <DialogContent className="max-w-2xl max-h-[80vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <CheckCircle className="h-5 w-5 text-green-500" />
              {t('careTips.sendComplete')}
            </DialogTitle>
            <DialogDescription>
              {t('careTips.sendCompleteDesc', { 
                sent: bulkResults?.totalSent || 0, 
                total: bulkResults?.totalRequested || 0 
              })}
            </DialogDescription>
          </DialogHeader>
          
          {bulkResults?.results && (
            <div className="space-y-3">
              <Button onClick={openAllWhatsAppLinks} className="w-full gap-2 bg-green-600 hover:bg-green-700">
                <ExternalLink className="h-4 w-4" />
                {t('careTips.openAllWhatsApp')}
              </Button>
              
              <div className="text-sm text-muted-foreground text-center">
                {t('careTips.orOpenIndividually')}
              </div>
              
              <div className="space-y-2 max-h-64 overflow-y-auto">
                {bulkResults.results.map((result: any, i: number) => (
                  <div 
                    key={i} 
                    className="flex items-center justify-between p-2 bg-secondary/30 rounded-lg"
                  >
                    <div>
                      <p className="font-medium">{result.customerName}</p>
                      <p className="text-sm text-muted-foreground">{result.phone}</p>
                    </div>
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => window.open(result.whatsappUrl, '_blank')}
                      className="gap-1"
                    >
                      <MessageCircle className="h-3 w-3" />
                      WhatsApp
                    </Button>
                  </div>
                ))}
              </div>
            </div>
          )}
          
          <DialogFooter>
            <Button onClick={() => setResultsDialogOpen(false)}>
              {t('common.done')}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}

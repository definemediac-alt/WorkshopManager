import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Progress } from "@/components/ui/progress";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useToast } from "@/hooks/use-toast";
import { api } from "@/lib/api";
import { useTranslation } from "react-i18next";
import { 
  Gift, 
  Users, 
  Trophy, 
  MessageCircle, 
  CheckCircle, 
  Clock, 
  Star,
  Car,
  Phone,
  ExternalLink,
  Award,
  TrendingUp
} from "lucide-react";

export default function LoyaltyPage() {
  const { t } = useTranslation();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [selectedReward, setSelectedReward] = useState<any>(null);
  const [redeemDialogOpen, setRedeemDialogOpen] = useState(false);
  const [selectedJobId, setSelectedJobId] = useState("");

  const { data: pendingRewards = [], isLoading: loadingPending } = useQuery({
    queryKey: ["loyalty-pending"],
    queryFn: api.loyalty.getPendingRewards,
    refetchInterval: 30000,
  });

  const { data: allRewards = [], isLoading: loadingAll } = useQuery({
    queryKey: ["loyalty-all"],
    queryFn: api.loyalty.getAllRewards,
  });

  const { data: loyaltyStats = [], isLoading: loadingStats } = useQuery({
    queryKey: ["loyalty-stats"],
    queryFn: api.loyalty.getAllStats,
  });

  const { data: allJobs = [] } = useQuery({
    queryKey: ["jobs"],
    queryFn: api.jobs.getAll,
  });

  const notifyMutation = useMutation({
    mutationFn: (rewardId: string) => api.loyalty.notifyCustomer(rewardId),
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ["loyalty-pending"] });
      queryClient.invalidateQueries({ queryKey: ["loyalty-all"] });
      
      window.open(data.whatsappUrl, '_blank');
      
      toast({
        title: t('loyalty.notificationSent'),
        description: t('loyalty.whatsappOpened'),
      });
    },
    onError: () => {
      toast({
        title: t('common.error'),
        description: t('loyalty.notificationFailed'),
        variant: "destructive",
      });
    },
  });

  const redeemMutation = useMutation({
    mutationFn: ({ rewardId, jobId }: { rewardId: string; jobId: string }) => 
      api.loyalty.redeemReward(rewardId, jobId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["loyalty-pending"] });
      queryClient.invalidateQueries({ queryKey: ["loyalty-all"] });
      queryClient.invalidateQueries({ queryKey: ["loyalty-stats"] });
      setRedeemDialogOpen(false);
      setSelectedReward(null);
      setSelectedJobId("");
      
      toast({
        title: t('loyalty.rewardRedeemed'),
        description: t('loyalty.rewardRedeemedDesc'),
      });
    },
    onError: () => {
      toast({
        title: t('common.error'),
        description: t('loyalty.redeemFailed'),
        variant: "destructive",
      });
    },
  });

  const getStatusBadge = (status: string) => {
    switch (status) {
      case "Earned":
        return <Badge className="bg-amber-500">{t('loyalty.statusEarned')}</Badge>;
      case "Notified":
        return <Badge className="bg-blue-500">{t('loyalty.statusNotified')}</Badge>;
      case "Redeemed":
        return <Badge className="bg-green-500">{t('loyalty.statusRedeemed')}</Badge>;
      case "Expired":
        return <Badge variant="destructive">{t('loyalty.statusExpired')}</Badge>;
      default:
        return <Badge>{status}</Badge>;
    }
  };

  const totalCustomers = loyaltyStats.length;
  const totalServicesTracked = loyaltyStats.reduce((sum: number, s: any) => sum + (s.totalServices || 0), 0);
  const totalRewardsEarned = loyaltyStats.reduce((sum: number, s: any) => sum + (s.totalRewardsEarned || 0), 0);
  const totalRewardsRedeemed = loyaltyStats.reduce((sum: number, s: any) => sum + (s.totalRewardsRedeemed || 0), 0);

  return (
    <div className="space-y-6 animate-in slide-in-from-bottom-4 duration-500">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h1 className="text-3xl font-display font-bold text-foreground flex items-center gap-3">
            <Gift className="h-8 w-8 text-primary" />
            {t('loyalty.title')}
          </h1>
          <p className="text-muted-foreground">{t('loyalty.subtitle')}</p>
        </div>
        <div className="flex items-center gap-2">
          {pendingRewards.length > 0 && (
            <Badge variant="destructive" className="text-lg px-3 py-1">
              {pendingRewards.length} {t('loyalty.pendingRewards')}
            </Badge>
          )}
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
                <p className="text-2xl font-bold">{totalCustomers}</p>
                <p className="text-xs text-muted-foreground">{t('loyalty.trackedCustomers')}</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="bg-gradient-to-br from-blue-500/10 to-card">
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="h-12 w-12 rounded-full bg-blue-500/20 flex items-center justify-center">
                <TrendingUp className="h-6 w-6 text-blue-500" />
              </div>
              <div>
                <p className="text-2xl font-bold">{totalServicesTracked}</p>
                <p className="text-xs text-muted-foreground">{t('loyalty.totalServices')}</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="bg-gradient-to-br from-amber-500/10 to-card">
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="h-12 w-12 rounded-full bg-amber-500/20 flex items-center justify-center">
                <Trophy className="h-6 w-6 text-amber-500" />
              </div>
              <div>
                <p className="text-2xl font-bold">{totalRewardsEarned}</p>
                <p className="text-xs text-muted-foreground">{t('loyalty.rewardsEarned')}</p>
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
                <p className="text-2xl font-bold">{totalRewardsRedeemed}</p>
                <p className="text-xs text-muted-foreground">{t('loyalty.rewardsRedeemed')}</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      <Tabs defaultValue="pending" className="w-full">
        <TabsList className="grid w-full grid-cols-3 mb-4">
          <TabsTrigger value="pending" className="relative">
            <Clock className="h-4 w-4 me-2" />
            {t('loyalty.pendingTab')}
            {pendingRewards.length > 0 && (
              <span className="absolute -top-1 -end-1 h-5 w-5 rounded-full bg-red-500 text-white text-xs flex items-center justify-center">
                {pendingRewards.length}
              </span>
            )}
          </TabsTrigger>
          <TabsTrigger value="all">
            <Gift className="h-4 w-4 me-2" />
            {t('loyalty.allRewardsTab')}
          </TabsTrigger>
          <TabsTrigger value="customers">
            <Star className="h-4 w-4 me-2" />
            {t('loyalty.customerStatsTab')}
          </TabsTrigger>
        </TabsList>

        <TabsContent value="pending" className="space-y-4">
          {loadingPending ? (
            <Card>
              <CardContent className="p-8 text-center">
                <div className="animate-spin h-8 w-8 border-2 border-primary border-t-transparent rounded-full mx-auto mb-4" />
                <p className="text-muted-foreground">{t('common.loading')}</p>
              </CardContent>
            </Card>
          ) : pendingRewards.length === 0 ? (
            <Card className="border-dashed">
              <CardContent className="p-8 text-center">
                <Gift className="h-12 w-12 mx-auto mb-4 text-muted-foreground opacity-50" />
                <h3 className="font-bold mb-2">{t('loyalty.noPendingRewards')}</h3>
                <p className="text-muted-foreground">{t('loyalty.noPendingDesc')}</p>
              </CardContent>
            </Card>
          ) : (
            <div className="grid gap-4">
              {pendingRewards.map((reward: any) => (
                <Card key={reward.id} className="border-amber-500/50 bg-gradient-to-r from-amber-500/5 to-card" data-testid={`reward-card-${reward.id}`}>
                  <CardContent className="p-4">
                    <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
                      <div className="flex items-center gap-4">
                        <div className="h-14 w-14 rounded-full bg-amber-500/20 flex items-center justify-center">
                          <Award className="h-7 w-7 text-amber-500" />
                        </div>
                        <div>
                          <div className="flex items-center gap-2 mb-1">
                            <h3 className="font-bold text-lg">{reward.customer?.name || 'Unknown'}</h3>
                            {getStatusBadge(reward.status)}
                          </div>
                          <div className="flex gap-3 text-sm text-muted-foreground">
                            <span className="flex items-center gap-1">
                              <Phone className="h-3 w-3" />
                              {reward.customer?.phone}
                            </span>
                            {reward.vehicle && (
                              <span className="flex items-center gap-1">
                                <Car className="h-3 w-3" />
                                {reward.vehicle.make} {reward.vehicle.model}
                              </span>
                            )}
                          </div>
                          <p className="text-sm mt-1">
                            <span className="font-medium text-primary">{reward.serviceNumber}th</span> {t('loyalty.serviceMilestone')}
                          </p>
                        </div>
                      </div>
                      
                      <div className="flex gap-2 w-full md:w-auto">
                        {reward.status === "Earned" && (
                          <Button
                            onClick={() => notifyMutation.mutate(reward.id)}
                            disabled={notifyMutation.isPending}
                            className="flex-1 md:flex-none gap-2"
                            data-testid={`notify-btn-${reward.id}`}
                          >
                            <MessageCircle className="h-4 w-4" />
                            {t('loyalty.sendWhatsApp')}
                          </Button>
                        )}
                        <Button
                          variant="outline"
                          onClick={() => {
                            setSelectedReward(reward);
                            setRedeemDialogOpen(true);
                          }}
                          className="flex-1 md:flex-none gap-2"
                          data-testid={`redeem-btn-${reward.id}`}
                        >
                          <CheckCircle className="h-4 w-4" />
                          {t('loyalty.markRedeemed')}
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
          ) : allRewards.length === 0 ? (
            <Card className="border-dashed">
              <CardContent className="p-8 text-center">
                <Trophy className="h-12 w-12 mx-auto mb-4 text-muted-foreground opacity-50" />
                <h3 className="font-bold mb-2">{t('loyalty.noRewardsYet')}</h3>
                <p className="text-muted-foreground">{t('loyalty.noRewardsDesc')}</p>
              </CardContent>
            </Card>
          ) : (
            <div className="space-y-3">
              {allRewards.map((reward: any) => (
                <Card key={reward.id} className={reward.status === "Redeemed" ? "opacity-75" : ""}>
                  <CardContent className="p-4">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-4">
                        <div className={`h-10 w-10 rounded-full flex items-center justify-center ${
                          reward.status === "Redeemed" ? "bg-green-500/20" : "bg-amber-500/20"
                        }`}>
                          {reward.status === "Redeemed" ? (
                            <CheckCircle className="h-5 w-5 text-green-500" />
                          ) : (
                            <Gift className="h-5 w-5 text-amber-500" />
                          )}
                        </div>
                        <div>
                          <p className="font-medium">{reward.customer?.name}</p>
                          <p className="text-sm text-muted-foreground">
                            {reward.serviceNumber}th service - {new Date(reward.earnedAt).toLocaleDateString()}
                          </p>
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                        {getStatusBadge(reward.status)}
                        {reward.status === "Redeemed" && reward.redeemedAt && (
                          <span className="text-xs text-muted-foreground">
                            {new Date(reward.redeemedAt).toLocaleDateString()}
                          </span>
                        )}
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </TabsContent>

        <TabsContent value="customers" className="space-y-4">
          {loadingStats ? (
            <Card>
              <CardContent className="p-8 text-center">
                <div className="animate-spin h-8 w-8 border-2 border-primary border-t-transparent rounded-full mx-auto mb-4" />
              </CardContent>
            </Card>
          ) : loyaltyStats.length === 0 ? (
            <Card className="border-dashed">
              <CardContent className="p-8 text-center">
                <Users className="h-12 w-12 mx-auto mb-4 text-muted-foreground opacity-50" />
                <h3 className="font-bold mb-2">{t('loyalty.noCustomerStats')}</h3>
                <p className="text-muted-foreground">{t('loyalty.noCustomerStatsDesc')}</p>
              </CardContent>
            </Card>
          ) : (
            <div className="grid gap-4">
              {loyaltyStats.map((stats: any) => {
                const progressToNext = ((stats.totalServices % 10) / 10) * 100;
                const nextRewardAt = Math.ceil(stats.totalServices / 10) * 10;
                const servicesUntilReward = nextRewardAt - stats.totalServices;
                
                return (
                  <Card key={stats.id} data-testid={`customer-stats-${stats.customerId}`}>
                    <CardContent className="p-4">
                      <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
                        <div className="flex items-center gap-4">
                          <div className="h-12 w-12 rounded-full bg-primary/20 flex items-center justify-center">
                            <Star className="h-6 w-6 text-primary" />
                          </div>
                          <div>
                            <h3 className="font-bold">{stats.customer?.name || 'Unknown'}</h3>
                            <p className="text-sm text-muted-foreground">{stats.customer?.phone}</p>
                          </div>
                        </div>
                        
                        <div className="flex-1 md:max-w-md w-full">
                          <div className="flex justify-between text-sm mb-1">
                            <span>{stats.totalServices} {t('loyalty.servicesCompleted')}</span>
                            <span>{servicesUntilReward} {t('loyalty.untilNextReward')}</span>
                          </div>
                          <Progress value={progressToNext} className="h-2" />
                        </div>
                        
                        <div className="flex gap-4 text-center">
                          <div>
                            <p className="text-xl font-bold text-amber-500">{stats.totalRewardsEarned}</p>
                            <p className="text-xs text-muted-foreground">{t('loyalty.earned')}</p>
                          </div>
                          <div>
                            <p className="text-xl font-bold text-green-500">{stats.totalRewardsRedeemed}</p>
                            <p className="text-xs text-muted-foreground">{t('loyalty.redeemed')}</p>
                          </div>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                );
              })}
            </div>
          )}
        </TabsContent>
      </Tabs>

      <Dialog open={redeemDialogOpen} onOpenChange={setRedeemDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{t('loyalty.redeemReward')}</DialogTitle>
            <DialogDescription>
              {t('loyalty.redeemDesc')}
            </DialogDescription>
          </DialogHeader>
          
          {selectedReward && (
            <div className="space-y-4">
              <div className="p-4 bg-secondary/30 rounded-lg">
                <p className="font-medium">{selectedReward.customer?.name}</p>
                <p className="text-sm text-muted-foreground">
                  {selectedReward.serviceNumber}th {t('loyalty.serviceMilestone')} - {selectedReward.rewardType}
                </p>
              </div>
              
              <div className="space-y-2">
                <label className="text-sm font-medium">{t('loyalty.selectJob')}</label>
                <Select value={selectedJobId} onValueChange={setSelectedJobId}>
                  <SelectTrigger>
                    <SelectValue placeholder={t('loyalty.selectJobPlaceholder')} />
                  </SelectTrigger>
                  <SelectContent>
                    {allJobs
                      .filter((job: any) => job.customerId === selectedReward.customerId)
                      .map((job: any) => (
                        <SelectItem key={job.id} value={job.id}>
                          Job #{job.id.slice(0, 8)} - {job.status}
                        </SelectItem>
                      ))}
                  </SelectContent>
                </Select>
              </div>
            </div>
          )}
          
          <DialogFooter>
            <Button variant="outline" onClick={() => setRedeemDialogOpen(false)}>
              {t('common.cancel')}
            </Button>
            <Button 
              onClick={() => {
                if (selectedReward && selectedJobId) {
                  redeemMutation.mutate({ rewardId: selectedReward.id, jobId: selectedJobId });
                }
              }}
              disabled={!selectedJobId || redeemMutation.isPending}
            >
              {t('loyalty.confirmRedeem')}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}

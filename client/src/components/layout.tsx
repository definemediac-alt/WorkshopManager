import { useState, useEffect } from "react";
import { Link, useLocation } from "wouter";
import { LayoutDashboard, ClipboardCheck, FileText, Users, QrCode, Menu, X, Receipt, Package, Clock, BarChart3, Wrench, Database, Bell, MessageSquare, Volume2, VolumeX, Gift, LogOut } from "lucide-react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetTrigger } from "@/components/ui/sheet";
import { ScrollArea } from "@/components/ui/scroll-area";
import { LanguageToggle } from "@/components/language-toggle";
import { useTranslation } from "react-i18next";
import { workshopConfig } from "@/lib/workshop-config";
import { useNotifications } from "@/hooks/use-notifications";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { api } from "@/lib/api";

export default function Layout({ children }: { children: React.ReactNode }) {
  const [location, setLocation] = useLocation();
  const [open, setOpen] = useState(false);
  const [notificationsEnabled, setNotificationsEnabled] = useState(true);
  const { t } = useTranslation();
  const queryClient = useQueryClient();

  const { data: authData } = useQuery({
    queryKey: ["auth"],
    queryFn: api.auth.getMe,
    retry: false,
  });

  const userId = authData?.user?.id || "";
  const userName = authData?.user?.username || "Admin";

  const handleLogout = async () => {
    try {
      await api.auth.logout();
      queryClient.clear();
      setLocation("/login");
    } catch (error) {
      console.error("Logout failed:", error);
      setLocation("/login");
    }
  };

  const { isConnected, notifications } = useNotifications({
    userType: "staff",
    userId,
    userName,
    enabled: notificationsEnabled && !!userId
  });

  const navItems = [
    { icon: LayoutDashboard, labelKey: "nav.dashboard", href: "/" },
    { icon: Clock, labelKey: "nav.serviceTimeline", href: "/service-timeline" },
    { icon: ClipboardCheck, labelKey: "nav.inspections", href: "/inspections" },
    { icon: FileText, labelKey: "nav.estimates", href: "/quotations" },
    { icon: Receipt, labelKey: "nav.invoices", href: "/invoices" },
    { icon: Users, labelKey: "nav.customers", href: "/customers" },
    { icon: Wrench, labelKey: "nav.technicians", href: "/technicians" },
    { icon: Package, labelKey: "nav.inventory", href: "/inventory" },
    { icon: QrCode, labelKey: "nav.sticker", href: "/sticker" },
    { icon: Bell, labelKey: "nav.reminders", href: "/reminders" },
    { icon: MessageSquare, labelKey: "nav.inquiries", href: "/inquiries" },
    { icon: Gift, labelKey: "nav.loyalty", href: "/loyalty" },
    { icon: Bell, labelKey: "nav.careTips", href: "/care-tips" },
    { icon: BarChart3, labelKey: "nav.reports", href: "/reports" },
    { icon: Database, labelKey: "nav.cms", href: "/cms" },
  ];

  return (
    <div className="min-h-screen bg-background text-foreground flex flex-col md:flex-row">
      {/* Mobile Header */}
      <div className="md:hidden flex items-center justify-between p-4 border-b border-border bg-card/50 backdrop-blur-md sticky top-0 z-50">
        <div className="flex items-center gap-2">
          <img src={workshopConfig.logo} alt={workshopConfig.name} className="h-8 w-8 rounded-md" />
          <span className="font-display font-bold text-lg tracking-wider">{workshopConfig.name}</span>
        </div>
        <div className="flex items-center gap-2">
          <Button
            variant="ghost"
            size="icon"
            onClick={() => setNotificationsEnabled(!notificationsEnabled)}
            className="relative"
            data-testid="toggle-notifications-mobile"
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
          <Sheet open={open} onOpenChange={setOpen}>
            <SheetTrigger asChild>
              <Button variant="ghost" size="icon">
                <Menu className="h-6 w-6" />
              </Button>
            </SheetTrigger>
          <SheetContent side="left" className="bg-card border-r border-border p-0">
            <div className="p-6 flex items-center gap-3 border-b border-border">
              <img src={workshopConfig.logo} alt={workshopConfig.name} className="h-10 w-10 rounded-md" />
              <span className="font-display font-bold text-xl tracking-wider text-primary">{workshopConfig.name}</span>
            </div>
            <nav className="flex flex-col p-4 gap-2">
              {navItems.map((item) => (
                <Link key={item.href} href={item.href}>
                  <div
                    className={cn(
                      "flex items-center gap-3 px-4 py-3 rounded-md transition-all cursor-pointer",
                      location === item.href
                        ? "bg-primary text-primary-foreground shadow-[0_0_15px_rgba(14,165,233,0.3)]"
                        : "hover:bg-secondary/50 text-muted-foreground hover:text-foreground"
                    )}
                    onClick={() => setOpen(false)}
                  >
                    <item.icon className="h-5 w-5" />
                    <span className="font-medium">{t(item.labelKey)}</span>
                  </div>
                </Link>
              ))}
              <div className="border-t border-border mt-4 pt-4">
                <Button
                  variant="ghost"
                  className="w-full flex items-center gap-3 px-4 py-3 text-red-500 hover:text-red-400 hover:bg-red-500/10"
                  onClick={() => { setOpen(false); handleLogout(); }}
                  data-testid="button-logout-mobile"
                >
                  <LogOut className="h-5 w-5" />
                  <span className="font-medium">{t('common.logout')}</span>
                </Button>
              </div>
            </nav>
          </SheetContent>
          </Sheet>
        </div>
      </div>

      {/* Desktop Sidebar */}
      <aside className="hidden md:flex flex-col w-64 border-r border-border bg-card/30 h-screen sticky top-0">
        <div className="p-6 flex items-center gap-3 border-b border-border">
          <img src={workshopConfig.logo} alt={workshopConfig.name} className="h-10 w-10 rounded-md shadow-lg" />
          <div>
            <h1 className="font-display font-bold text-xl tracking-wider text-primary leading-none">{workshopConfig.name}</h1>
            <p className="text-xs text-muted-foreground font-sans">{workshopConfig.shortTagline}</p>
          </div>
        </div>
        <ScrollArea className="flex-1">
          <nav className="p-4 gap-1 flex flex-col">
            {navItems.map((item) => (
              <Link key={item.href} href={item.href}>
                <div
                  className={cn(
                    "flex items-center gap-3 px-4 py-2.5 rounded-md transition-all cursor-pointer group relative overflow-hidden",
                    location === item.href
                      ? "bg-primary text-primary-foreground shadow-[0_0_20px_rgba(14,165,233,0.3)]"
                      : "hover:bg-secondary/50 text-muted-foreground hover:text-foreground"
                  )}
                >
                  <item.icon className="h-4 w-4 z-10" />
                  <span className="font-medium text-sm z-10">{t(item.labelKey)}</span>
                  {location === item.href && (
                    <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/10 to-transparent w-1/2 skew-x-12 animate-shimmer" />
                  )}
                </div>
              </Link>
            ))}
          </nav>
        </ScrollArea>
        <div className="p-4 border-t border-border space-y-3">
          <div className="flex justify-center gap-2">
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setNotificationsEnabled(!notificationsEnabled)}
              className="relative gap-2"
              data-testid="toggle-notifications-desktop"
            >
              {notificationsEnabled ? (
                <Volume2 className={cn("h-4 w-4", isConnected ? "text-green-500" : "text-muted-foreground")} />
              ) : (
                <VolumeX className="h-4 w-4 text-muted-foreground" />
              )}
              <span className="text-xs">{notificationsEnabled ? t('common.soundOn') : t('common.soundOff')}</span>
              {isConnected && notificationsEnabled && (
                <span className="absolute top-1 right-1 h-2 w-2 bg-green-500 rounded-full animate-pulse" />
              )}
            </Button>
            <LanguageToggle />
          </div>
          <Button
            variant="ghost"
            size="sm"
            onClick={handleLogout}
            className="w-full flex items-center justify-center gap-2 text-red-500 hover:text-red-400 hover:bg-red-500/10"
            data-testid="button-logout-desktop"
          >
            <LogOut className="h-4 w-4" />
            <span className="text-xs">{t('common.logout')}</span>
          </Button>
          <div className="bg-secondary/30 rounded-lg p-3 text-xs text-muted-foreground text-center">
            v{workshopConfig.version} • PWA Ready
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 overflow-y-auto">
        <div className="max-w-5xl mx-auto p-4 md:p-8 pb-24 md:pb-8">
          {children}
        </div>
      </main>
    </div>
  );
}

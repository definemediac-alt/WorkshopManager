import { useState } from "react";
import { useLocation } from "wouter";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { ShieldCheck, User, Wrench } from "lucide-react";
import { workshopConfig } from "@/lib/workshop-config";
import { api } from "@/lib/api";
import { useToast } from "@/hooks/use-toast";

export default function Login() {
  const [location, setLocation] = useLocation();
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [userType, setUserType] = useState<"admin" | "customer">("admin");
  const [loading, setLoading] = useState(false);
  const { toast } = useToast();

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    
    try {
      if (userType === "admin") {
        await api.auth.staffLogin(username, password);
        toast({
          title: "Welcome back!",
          description: "Logged in successfully",
        });
        setLocation("/");
      } else {
        await api.auth.customerLogin(username, password);
        toast({
          title: "Welcome!",
          description: "Access granted to your portal",
        });
        setLocation("/customer/portal");
      }
    } catch (error: any) {
      toast({
        title: "Login Failed",
        description: error.message || "Invalid credentials",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-background relative overflow-hidden">
      {/* Background Elements */}
      <div className="absolute top-0 left-0 w-full h-full opacity-10 pointer-events-none">
        <div className="absolute top-10 left-10 w-96 h-96 bg-primary rounded-full blur-[100px]"></div>
        <div className="absolute bottom-10 right-10 w-96 h-96 bg-accent rounded-full blur-[100px]"></div>
      </div>

      <Card className="w-full max-w-md border-border/50 bg-card/80 backdrop-blur-xl shadow-2xl z-10">
        <CardHeader className="text-center space-y-4 pb-2">
          <div className="mx-auto w-20 h-20 bg-primary/10 rounded-xl flex items-center justify-center mb-2 shadow-lg">
             <img src={workshopConfig.logo} alt={workshopConfig.name} className="w-14 h-14 rounded-lg" />
          </div>
          <CardTitle className="text-3xl font-display font-bold tracking-wider">{workshopConfig.name}</CardTitle>
          <CardDescription>{workshopConfig.tagline}</CardDescription>
        </CardHeader>
        <CardContent className="p-6 pt-2">
          <Tabs defaultValue="admin" className="w-full" onValueChange={(v) => setUserType(v as any)}>
            <TabsList className="grid w-full grid-cols-2 mb-6">
              <TabsTrigger value="admin" className="flex gap-2 items-center">
                <Wrench className="h-4 w-4" /> Staff Login
              </TabsTrigger>
              <TabsTrigger value="customer" className="flex gap-2 items-center">
                <User className="h-4 w-4" /> Customer
              </TabsTrigger>
            </TabsList>

            <form onSubmit={handleLogin} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="username">{userType === "admin" ? "Staff ID" : "Customer ID / Mobile"}</Label>
                <Input 
                  id="username" 
                  placeholder={userType === "admin" ? "admin" : "e.g. C001 or 0300..."} 
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  className="bg-secondary/30"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="password">{userType === "admin" ? "Password" : "Access PIN"}</Label>
                <Input 
                  id="password" 
                  type="password" 
                  placeholder="••••••" 
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="bg-secondary/30"
                />
              </div>
              
              <Button type="submit" className="w-full font-bold mt-4 h-11 text-lg" disabled={loading || !username || !password}>
                {loading ? "Signing in..." : (userType === "admin" ? "Enter Workshop" : "View My Vehicle")}
              </Button>

              {userType === "customer" && (
                <div className="text-center text-xs text-muted-foreground mt-4">
                  <p>Don't have a PIN? Check your latest invoice or sticker QR code.</p>
                </div>
              )}
            </form>
          </Tabs>
        </CardContent>
      </Card>
    </div>
  );
}

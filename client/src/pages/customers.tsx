import { useState, useEffect } from "react";
import { useLocation } from "wouter";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { customers } from "@/lib/mock-data";
import { Search, MessageCircle, Calendar, History, User, Car, FileText, ChevronRight } from "lucide-react";
import { Badge } from "@/components/ui/badge";

export default function Customers() {
  const [location, setLocation] = useLocation();
  const [search, setSearch] = useState("");
  const [selectedCustomer, setSelectedCustomer] = useState<any>(null);

  // Auto-open customer if ID is in URL query
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const id = params.get("id");
    if (id) {
      const found = customers.find(c => c.id === id);
      if (found) setSelectedCustomer(found);
    }
  }, []);

  const filtered = customers.filter(c => 
    c.name.toLowerCase().includes(search.toLowerCase()) || 
    c.vehicle.toLowerCase().includes(search.toLowerCase()) ||
    c.plate.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      <div className="flex flex-col md:flex-row justify-between items-center gap-4">
        <h1 className="text-3xl font-display font-bold">Customer Database</h1>
        <div className="relative w-full md:w-96">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input 
            placeholder="Search by name, vehicle, or plate..." 
            className="pl-10 bg-secondary/30 border-border/50"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {filtered.map((customer) => (
          <Card key={customer.id} className="bg-card/50 border-border/50 hover:border-primary/50 transition-colors cursor-pointer group" onClick={() => setSelectedCustomer(customer)}>
            <CardContent className="p-6 flex items-center justify-between">
              <div className="flex items-center gap-4">
                <div className="h-12 w-12 rounded-full bg-primary/10 flex items-center justify-center text-primary font-bold text-lg">
                  {customer.name.charAt(0)}
                </div>
                <div>
                  <h3 className="font-bold text-lg group-hover:text-primary transition-colors">{customer.name}</h3>
                  <div className="flex flex-wrap gap-2 text-sm text-muted-foreground mt-1">
                    <span className="flex items-center gap-1"><Car className="h-3 w-3" /> {customer.vehicle}</span>
                    <span className="bg-secondary px-1.5 rounded text-xs font-mono">{customer.plate}</span>
                  </div>
                </div>
              </div>
              <div className="text-right">
                 <Badge variant={customer.status === "Active" ? "default" : "secondary"}>
                   {customer.status}
                 </Badge>
                 <p className="text-xs text-muted-foreground mt-2">Last: {customer.lastVisit}</p>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      <Dialog open={!!selectedCustomer} onOpenChange={() => setSelectedCustomer(null)}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle className="font-display text-2xl flex items-center gap-2">
              <User className="h-6 w-6 text-primary" /> 
              {selectedCustomer?.name}
            </DialogTitle>
          </DialogHeader>
          
          {selectedCustomer && (
            <div className="space-y-6">
               <div className="grid grid-cols-2 gap-4 bg-secondary/20 p-4 rounded-lg">
                  <div>
                    <p className="text-xs text-muted-foreground uppercase tracking-wider">Vehicle</p>
                    <p className="font-medium text-lg">{selectedCustomer.vehicle}</p>
                  </div>
                  <div>
                    <p className="text-xs text-muted-foreground uppercase tracking-wider">License Plate</p>
                    <p className="font-medium text-lg">{selectedCustomer.plate}</p>
                  </div>
                  <div>
                    <p className="text-xs text-muted-foreground uppercase tracking-wider">Phone</p>
                    <p className="font-medium text-lg">{selectedCustomer.phone}</p>
                  </div>
                  <div>
                    <p className="text-xs text-muted-foreground uppercase tracking-wider">Last Visit</p>
                    <p className="font-medium text-lg">{selectedCustomer.lastVisit}</p>
                  </div>
               </div>

               <div>
                 <h4 className="font-display text-lg mb-3 flex items-center gap-2"><History className="h-4 w-4" /> Service History</h4>
                 <div className="border rounded-lg divide-y">
                    {[1, 2].map((i) => (
                      <div key={i} className="p-3 flex justify-between items-center hover:bg-secondary/10 group/item">
                        <div>
                           <p className="font-medium">Full Inspection & Oil Change</p>
                           <p className="text-xs text-muted-foreground">Dec {10 - i}, 2023 • Invoice #102{i}</p>
                        </div>
                        <Button 
                          variant="ghost" 
                          size="sm" 
                          className="gap-2 text-primary"
                          onClick={() => setLocation(`/invoices?id=INV-102${3+i}`)} // Mock link to invoice
                        >
                          View Report <ChevronRight className="h-4 w-4" />
                        </Button>
                      </div>
                    ))}
                 </div>
               </div>

               <div className="flex gap-3 pt-4 border-t">
                 <Button className="flex-1 bg-green-600 hover:bg-green-700">
                   <MessageCircle className="h-4 w-4 mr-2" /> WhatsApp Reminder
                 </Button>
                 <Button variant="secondary" className="flex-1">
                   <Calendar className="h-4 w-4 mr-2" /> Schedule Visit
                 </Button>
               </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}

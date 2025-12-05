import { useState, useEffect } from "react";
import { useLocation } from "wouter";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Search, MessageCircle, Calendar, History, User, Car, FileText, ChevronRight } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { useQuery } from "@tanstack/react-query";
import { api } from "@/lib/api";
import type { Customer, Vehicle, Job } from "@shared/schema";

type CustomerWithDetails = Customer & {
  vehicles?: Vehicle[];
  jobs?: Job[];
};

export default function Customers() {
  const [location, setLocation] = useLocation();
  const [search, setSearch] = useState("");
  const [selectedCustomer, setSelectedCustomer] = useState<CustomerWithDetails | null>(null);

  const { data: customers = [], isLoading } = useQuery({
    queryKey: ["customers"],
    queryFn: api.customers.getAll,
  });

  const { data: selectedVehicles } = useQuery({
    queryKey: ["customer-vehicles", selectedCustomer?.id],
    queryFn: () => api.customers.getVehicles(selectedCustomer!.id),
    enabled: !!selectedCustomer,
  });

  const { data: selectedJobs } = useQuery({
    queryKey: ["customer-jobs", selectedCustomer?.id],
    queryFn: () => api.customers.getJobs(selectedCustomer!.id),
    enabled: !!selectedCustomer,
  });

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const id = params.get("id");
    if (id && customers.length > 0) {
      const found = customers.find(c => c.id === id);
      if (found) setSelectedCustomer(found);
    }
  }, [customers]);

  const filtered = customers.filter(c => 
    c.name.toLowerCase().includes(search.toLowerCase()) || 
    c.phone.toLowerCase().includes(search.toLowerCase())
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

      {isLoading ? (
        <div className="text-center py-12 text-muted-foreground">Loading customers...</div>
      ) : (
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
                      <span>{customer.phone}</span>
                    </div>
                  </div>
                </div>
                <div className="text-right">
                   <Badge variant={customer.status === "Active" ? "default" : "secondary"}>
                     {customer.status}
                   </Badge>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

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
                    <p className="text-xs text-muted-foreground uppercase tracking-wider">Customer Name</p>
                    <p className="font-medium text-lg">{selectedCustomer.name}</p>
                  </div>
                  <div>
                    <p className="text-xs text-muted-foreground uppercase tracking-wider">Phone</p>
                    <p className="font-medium text-lg">{selectedCustomer.phone}</p>
                  </div>
                  <div>
                    <p className="text-xs text-muted-foreground uppercase tracking-wider">Email</p>
                    <p className="font-medium text-lg">{selectedCustomer.email || "N/A"}</p>
                  </div>
                  <div>
                    <p className="text-xs text-muted-foreground uppercase tracking-wider">Status</p>
                    <p className="font-medium text-lg">{selectedCustomer.status}</p>
                  </div>
               </div>

               <div>
                 <h4 className="font-display text-lg mb-3 flex items-center gap-2"><Car className="h-4 w-4" /> Vehicles</h4>
                 <div className="border rounded-lg divide-y">
                    {selectedVehicles?.map((vehicle) => (
                      <div key={vehicle.id} className="p-3 flex justify-between items-center hover:bg-secondary/10">
                        <div>
                           <p className="font-medium">{vehicle.make} {vehicle.model} ({vehicle.year})</p>
                           <p className="text-xs text-muted-foreground">{vehicle.plate} • {vehicle.color}</p>
                        </div>
                        {vehicle.isHybrid && <Badge variant="secondary">Hybrid</Badge>}
                      </div>
                    ))}
                 </div>
               </div>

               <div>
                 <h4 className="font-display text-lg mb-3 flex items-center gap-2"><History className="h-4 w-4" /> Service History</h4>
                 <div className="border rounded-lg divide-y">
                    {selectedJobs && selectedJobs.length > 0 ? (
                      selectedJobs.map((job) => (
                        <div key={job.id} className="p-3 flex justify-between items-center hover:bg-secondary/10 group/item">
                          <div>
                             <p className="font-medium">{job.status}</p>
                             <p className="text-xs text-muted-foreground">{new Date(job.checkInDate).toLocaleDateString()}</p>
                          </div>
                          <Button 
                            variant="ghost" 
                            size="sm" 
                            className="gap-2 text-primary"
                          >
                            View Details <ChevronRight className="h-4 w-4" />
                          </Button>
                        </div>
                      ))
                    ) : (
                      <p className="p-3 text-sm text-muted-foreground">No service history yet</p>
                    )}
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

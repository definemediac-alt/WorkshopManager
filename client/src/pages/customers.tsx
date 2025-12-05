import { useState, useEffect } from "react";
import { useLocation } from "wouter";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogFooter } from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Search, MessageCircle, Calendar, History, User, Car, FileText, ChevronRight, QrCode, Copy, ExternalLink, RefreshCw, Plus, UserPlus, Trash2 } from "lucide-react";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Separator } from "@/components/ui/separator";
import { Badge } from "@/components/ui/badge";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { api } from "@/lib/api";
import { QRCodeSVG } from "qrcode.react";
import { useToast } from "@/hooks/use-toast";
import type { Customer, Vehicle, Job } from "@shared/schema";

type CustomerWithDetails = Customer & {
  vehicles?: Vehicle[];
  jobs?: Job[];
};

export default function Customers() {
  const [location, setLocation] = useLocation();
  const [search, setSearch] = useState("");
  const [selectedCustomer, setSelectedCustomer] = useState<CustomerWithDetails | null>(null);
  const [addDialogOpen, setAddDialogOpen] = useState(false);
  const [addVehicleDialogOpen, setAddVehicleDialogOpen] = useState(false);
  const [credentialsDialogOpen, setCredentialsDialogOpen] = useState(false);
  const [generatedCredentials, setGeneratedCredentials] = useState<{username: string; password: string} | null>(null);
  const [newCustomer, setNewCustomer] = useState({ name: "", phone: "", email: "" });
  const [newVehicle, setNewVehicle] = useState({ make: "", model: "", year: "", plate: "", color: "", vin: "" });
  const [customerVehicles, setCustomerVehicles] = useState<Array<{ make: string; model: string; year: string; plate: string; color: string; vin: string }>>([
    { make: "", model: "", year: "", plate: "", color: "", vin: "" }
  ]);
  const { toast } = useToast();
  const queryClient = useQueryClient();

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

  const { data: qrProfile, isLoading: qrLoading } = useQuery({
    queryKey: ["customer-qr-profile", selectedCustomer?.id],
    queryFn: () => api.qrProfiles.getProfile(selectedCustomer!.id),
    enabled: !!selectedCustomer,
  });

  const regenerateQrMutation = useMutation({
    mutationFn: (customerId: string) => api.qrProfiles.regenerateToken(customerId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["customer-qr-profile"] });
      toast({ title: "QR code regenerated successfully" });
    },
    onError: () => {
      toast({ title: "Failed to regenerate QR code", variant: "destructive" });
    }
  });

  const createCustomerMutation = useMutation({
    mutationFn: async (data: { name: string; phone: string; email?: string; vehicles?: Array<{ make: string; model: string; year: number; plate: string; color?: string; vin?: string }> }) => {
      const customer = await api.customers.create({ name: data.name, phone: data.phone, email: data.email });
      
      // Create vehicles if provided
      if (data.vehicles && data.vehicles.length > 0) {
        for (const vehicle of data.vehicles) {
          if (vehicle.make && vehicle.model && vehicle.year && vehicle.plate) {
            await api.vehicles.create({
              customerId: customer.id,
              make: vehicle.make,
              model: vehicle.model,
              year: vehicle.year,
              plate: vehicle.plate,
              color: vehicle.color || undefined,
              vin: vehicle.vin || undefined
            });
          }
        }
      }
      
      return customer;
    },
    onSuccess: (response: any) => {
      queryClient.invalidateQueries({ queryKey: ["customers"] });
      queryClient.invalidateQueries({ queryKey: ["customer-vehicles"] });
      setAddDialogOpen(false);
      setNewCustomer({ name: "", phone: "", email: "" });
      setCustomerVehicles([{ make: "", model: "", year: "", plate: "", color: "", vin: "" }]);
      
      // Show generated credentials dialog
      if (response.generatedCredentials) {
        setGeneratedCredentials(response.generatedCredentials);
        setCredentialsDialogOpen(true);
      }
      
      // Set selected customer (without credentials in the object)
      const { generatedCredentials, ...customer } = response;
      setSelectedCustomer(customer);
      
      toast({ title: "Customer created successfully!" });
    },
    onError: () => {
      toast({ title: "Failed to create customer", variant: "destructive" });
    }
  });

  const createVehicleMutation = useMutation({
    mutationFn: (data: { customerId: string; make: string; model: string; year: number; plate: string; color?: string; vin?: string }) => 
      api.vehicles.create(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["customer-vehicles"] });
      toast({ title: "Vehicle added successfully!" });
      setAddVehicleDialogOpen(false);
      setNewVehicle({ make: "", model: "", year: "", plate: "", color: "", vin: "" });
    },
    onError: () => {
      toast({ title: "Failed to add vehicle", variant: "destructive" });
    }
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
        <div className="flex gap-3 items-center w-full md:w-auto">
          <div className="relative flex-1 md:w-96">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input 
              placeholder="Search by name, vehicle, or plate..." 
              className="pl-10 bg-secondary/30 border-border/50"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
          <Button onClick={() => setAddDialogOpen(true)} className="gap-2" data-testid="add-customer-btn">
            <UserPlus className="h-4 w-4" />
            <span className="hidden md:inline">Add Customer</span>
          </Button>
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

               <div>
                 <h4 className="font-display text-lg mb-3 flex items-center gap-2"><QrCode className="h-4 w-4" /> Customer QR Code</h4>
                 {qrLoading ? (
                   <p className="text-sm text-muted-foreground">Loading QR profile...</p>
                 ) : qrProfile ? (
                   <div className="border rounded-lg p-4 space-y-4">
                     <div className="flex items-center gap-4">
                       <div className="bg-white p-2 rounded-lg">
                         <QRCodeSVG 
                           value={`${window.location.origin}/verify/${qrProfile.qrToken}`}
                           size={100}
                           level="H"
                         />
                       </div>
                       <div className="flex-1 space-y-2">
                         <div className="flex items-center gap-2">
                           <Badge variant="outline">ID: {qrProfile.publicId}</Badge>
                           <Badge className={qrProfile.isActive ? "bg-green-500" : "bg-muted"}>
                             {qrProfile.isActive ? "Active" : "Inactive"}
                           </Badge>
                         </div>
                         <p className="text-sm text-muted-foreground">
                           Total Scans: {qrProfile.totalScans}
                         </p>
                         {qrProfile.lastScannedAt && (
                           <p className="text-xs text-muted-foreground">
                             Last scanned: {new Date(qrProfile.lastScannedAt).toLocaleString()}
                           </p>
                         )}
                       </div>
                     </div>
                     <div className="flex gap-2">
                       <Button 
                         size="sm" 
                         variant="outline"
                         onClick={() => {
                           navigator.clipboard.writeText(`${window.location.origin}/verify/${qrProfile.qrToken}`);
                           toast({ title: "Link copied to clipboard" });
                         }}
                       >
                         <Copy className="h-4 w-4 me-1" /> Copy Link
                       </Button>
                       <Button 
                         size="sm" 
                         variant="outline"
                         onClick={() => window.open(`/verify/${qrProfile.qrToken}`, '_blank')}
                       >
                         <ExternalLink className="h-4 w-4 me-1" /> Preview
                       </Button>
                       <Button 
                         size="sm" 
                         variant="destructive"
                         onClick={() => regenerateQrMutation.mutate(selectedCustomer!.id)}
                         disabled={regenerateQrMutation.isPending}
                       >
                         <RefreshCw className={`h-4 w-4 me-1 ${regenerateQrMutation.isPending ? 'animate-spin' : ''}`} /> 
                         Regenerate
                       </Button>
                     </div>
                   </div>
                 ) : (
                   <p className="text-sm text-muted-foreground p-4 border rounded-lg">No QR profile yet. One will be created automatically.</p>
                 )}
               </div>

               <div className="flex gap-3 pt-4 border-t">
                 <Button className="flex-1 bg-green-600 hover:bg-green-700">
                   <MessageCircle className="h-4 w-4 mr-2" /> WhatsApp Reminder
                 </Button>
                 <Button variant="secondary" className="flex-1">
                   <Calendar className="h-4 w-4 mr-2" /> Schedule Visit
                 </Button>
                 <Button variant="outline" className="gap-2" onClick={() => setAddVehicleDialogOpen(true)}>
                   <Plus className="h-4 w-4" /> Add Vehicle
                 </Button>
               </div>
            </div>
          )}
        </DialogContent>
      </Dialog>

      {/* Add Customer Dialog */}
      <Dialog open={addDialogOpen} onOpenChange={(open) => {
        setAddDialogOpen(open);
        if (!open) {
          setCustomerVehicles([{ make: "", model: "", year: "", plate: "", color: "", vin: "" }]);
        }
      }}>
        <DialogContent className="max-w-2xl max-h-[90vh]">
          <DialogHeader>
            <DialogTitle className="font-display text-xl flex items-center gap-2">
              <UserPlus className="h-5 w-5 text-primary" /> 
              Add New Customer
            </DialogTitle>
          </DialogHeader>
          
          <ScrollArea className="max-h-[60vh] pr-4">
            <div className="space-y-6 py-4">
              {/* Customer Information */}
              <div className="space-y-4">
                <h3 className="font-semibold text-sm text-muted-foreground flex items-center gap-2">
                  <User className="h-4 w-4" /> Customer Information
                </h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  <div className="space-y-2">
                    <Label htmlFor="name">Customer Name *</Label>
                    <Input 
                      id="name"
                      placeholder="Enter full name"
                      value={newCustomer.name}
                      onChange={(e) => setNewCustomer({ ...newCustomer, name: e.target.value })}
                      data-testid="input-customer-name"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="phone">Phone Number *</Label>
                    <Input 
                      id="phone"
                      placeholder="03XX-XXXXXXX"
                      value={newCustomer.phone}
                      onChange={(e) => setNewCustomer({ ...newCustomer, phone: e.target.value })}
                      data-testid="input-customer-phone"
                    />
                  </div>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="email">Email (Optional)</Label>
                  <Input 
                    id="email"
                    type="email"
                    placeholder="customer@example.com"
                    value={newCustomer.email}
                    onChange={(e) => setNewCustomer({ ...newCustomer, email: e.target.value })}
                    data-testid="input-customer-email"
                  />
                </div>
              </div>

              <Separator />

              {/* Vehicle Information */}
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <h3 className="font-semibold text-sm text-muted-foreground flex items-center gap-2">
                    <Car className="h-4 w-4" /> Vehicle Information
                  </h3>
                  <Badge variant="secondary" className="text-xs">
                    {customerVehicles.length} {customerVehicles.length === 1 ? 'Vehicle' : 'Vehicles'}
                  </Badge>
                </div>

                {customerVehicles.map((vehicle, index) => (
                  <div key={index} className="p-4 border border-border/50 rounded-lg space-y-3 bg-secondary/10">
                    <div className="flex items-center justify-between">
                      <span className="text-sm font-medium text-primary">Vehicle {index + 1}</span>
                      {customerVehicles.length > 1 && (
                        <Button
                          variant="ghost"
                          size="sm"
                          className="h-8 w-8 p-0 text-destructive hover:text-destructive"
                          onClick={() => {
                            const updated = customerVehicles.filter((_, i) => i !== index);
                            setCustomerVehicles(updated);
                          }}
                          data-testid={`remove-vehicle-${index}`}
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      )}
                    </div>
                    <div className="grid grid-cols-2 gap-3">
                      <div className="space-y-2">
                        <Label className="text-xs">Make *</Label>
                        <Input 
                          placeholder="Toyota, Honda..."
                          value={vehicle.make}
                          onChange={(e) => {
                            const updated = [...customerVehicles];
                            updated[index].make = e.target.value;
                            setCustomerVehicles(updated);
                          }}
                          data-testid={`input-new-vehicle-make-${index}`}
                        />
                      </div>
                      <div className="space-y-2">
                        <Label className="text-xs">Model *</Label>
                        <Input 
                          placeholder="Corolla, Civic..."
                          value={vehicle.model}
                          onChange={(e) => {
                            const updated = [...customerVehicles];
                            updated[index].model = e.target.value;
                            setCustomerVehicles(updated);
                          }}
                          data-testid={`input-new-vehicle-model-${index}`}
                        />
                      </div>
                    </div>
                    <div className="grid grid-cols-2 gap-3">
                      <div className="space-y-2">
                        <Label className="text-xs">Year *</Label>
                        <Input 
                          type="number"
                          placeholder="2020"
                          value={vehicle.year}
                          onChange={(e) => {
                            const updated = [...customerVehicles];
                            updated[index].year = e.target.value;
                            setCustomerVehicles(updated);
                          }}
                          data-testid={`input-new-vehicle-year-${index}`}
                        />
                      </div>
                      <div className="space-y-2">
                        <Label className="text-xs">Registration Number *</Label>
                        <Input 
                          placeholder="ABC-1234"
                          value={vehicle.plate}
                          onChange={(e) => {
                            const updated = [...customerVehicles];
                            updated[index].plate = e.target.value;
                            setCustomerVehicles(updated);
                          }}
                          data-testid={`input-new-vehicle-plate-${index}`}
                        />
                      </div>
                    </div>
                    <div className="grid grid-cols-2 gap-3">
                      <div className="space-y-2">
                        <Label className="text-xs">Color (Optional)</Label>
                        <Input 
                          placeholder="White, Black..."
                          value={vehicle.color}
                          onChange={(e) => {
                            const updated = [...customerVehicles];
                            updated[index].color = e.target.value;
                            setCustomerVehicles(updated);
                          }}
                          data-testid={`input-new-vehicle-color-${index}`}
                        />
                      </div>
                      <div className="space-y-2">
                        <Label className="text-xs">VIN (Optional)</Label>
                        <Input 
                          placeholder="Vehicle Identification"
                          value={vehicle.vin}
                          onChange={(e) => {
                            const updated = [...customerVehicles];
                            updated[index].vin = e.target.value;
                            setCustomerVehicles(updated);
                          }}
                          data-testid={`input-new-vehicle-vin-${index}`}
                        />
                      </div>
                    </div>
                  </div>
                ))}

                <Button
                  type="button"
                  variant="outline"
                  className="w-full gap-2 border-dashed"
                  onClick={() => {
                    setCustomerVehicles([...customerVehicles, { make: "", model: "", year: "", plate: "", color: "", vin: "" }]);
                  }}
                  data-testid="add-more-vehicles-btn"
                >
                  <Plus className="h-4 w-4" />
                  Add More Cars
                </Button>
              </div>

              <div className="bg-primary/10 p-3 rounded-lg">
                <div className="flex items-center gap-2 text-primary">
                  <QrCode className="h-4 w-4" />
                  <span className="text-sm font-medium">QR code will be generated automatically</span>
                </div>
                <p className="text-xs text-muted-foreground mt-1">
                  A unique QR code will be created for this customer that can be used to identify them and all their vehicles.
                </p>
              </div>
            </div>
          </ScrollArea>

          <DialogFooter className="mt-4">
            <Button variant="outline" onClick={() => setAddDialogOpen(false)}>
              Cancel
            </Button>
            <Button 
              onClick={() => {
                if (!newCustomer.name || !newCustomer.phone) {
                  toast({ title: "Please fill in name and phone number", variant: "destructive" });
                  return;
                }
                
                // Validate at least first vehicle has required fields
                const firstVehicle = customerVehicles[0];
                if (!firstVehicle.make || !firstVehicle.model || !firstVehicle.year || !firstVehicle.plate) {
                  toast({ title: "Please fill in vehicle details (Make, Model, Year, Registration Number)", variant: "destructive" });
                  return;
                }
                
                // Filter valid vehicles and convert year to number
                const validVehicles = customerVehicles
                  .filter(v => v.make && v.model && v.year && v.plate)
                  .map(v => ({
                    make: v.make,
                    model: v.model,
                    year: parseInt(v.year),
                    plate: v.plate,
                    color: v.color || undefined,
                    vin: v.vin || undefined
                  }));
                
                createCustomerMutation.mutate({
                  name: newCustomer.name,
                  phone: newCustomer.phone,
                  email: newCustomer.email || undefined,
                  vehicles: validVehicles
                });
              }}
              disabled={createCustomerMutation.isPending}
              data-testid="submit-customer-btn"
            >
              {createCustomerMutation.isPending ? "Creating..." : "Create Customer & Vehicles"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Add Vehicle Dialog */}
      <Dialog open={addVehicleDialogOpen} onOpenChange={setAddVehicleDialogOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle className="font-display text-xl flex items-center gap-2">
              <Car className="h-5 w-5 text-primary" /> 
              Add Vehicle for {selectedCustomer?.name}
            </DialogTitle>
          </DialogHeader>
          
          <div className="space-y-4 py-4">
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-2">
                <Label htmlFor="make">Make *</Label>
                <Input 
                  id="make"
                  placeholder="Toyota, Honda..."
                  value={newVehicle.make}
                  onChange={(e) => setNewVehicle({ ...newVehicle, make: e.target.value })}
                  data-testid="input-vehicle-make"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="model">Model *</Label>
                <Input 
                  id="model"
                  placeholder="Corolla, Civic..."
                  value={newVehicle.model}
                  onChange={(e) => setNewVehicle({ ...newVehicle, model: e.target.value })}
                  data-testid="input-vehicle-model"
                />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-2">
                <Label htmlFor="year">Year *</Label>
                <Input 
                  id="year"
                  type="number"
                  placeholder="2020"
                  value={newVehicle.year}
                  onChange={(e) => setNewVehicle({ ...newVehicle, year: e.target.value })}
                  data-testid="input-vehicle-year"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="plate">Plate Number *</Label>
                <Input 
                  id="plate"
                  placeholder="ABC-1234"
                  value={newVehicle.plate}
                  onChange={(e) => setNewVehicle({ ...newVehicle, plate: e.target.value })}
                  data-testid="input-vehicle-plate"
                />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-2">
                <Label htmlFor="color">Color</Label>
                <Input 
                  id="color"
                  placeholder="White, Black..."
                  value={newVehicle.color}
                  onChange={(e) => setNewVehicle({ ...newVehicle, color: e.target.value })}
                  data-testid="input-vehicle-color"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="vin">VIN (Optional)</Label>
                <Input 
                  id="vin"
                  placeholder="Vehicle Identification"
                  value={newVehicle.vin}
                  onChange={(e) => setNewVehicle({ ...newVehicle, vin: e.target.value })}
                  data-testid="input-vehicle-vin"
                />
              </div>
            </div>
          </div>

          <DialogFooter>
            <Button variant="outline" onClick={() => setAddVehicleDialogOpen(false)}>
              Cancel
            </Button>
            <Button 
              onClick={() => {
                if (!newVehicle.make || !newVehicle.model || !newVehicle.year || !newVehicle.plate) {
                  toast({ title: "Please fill in all required fields", variant: "destructive" });
                  return;
                }
                if (!selectedCustomer) return;
                createVehicleMutation.mutate({
                  customerId: selectedCustomer.id,
                  make: newVehicle.make,
                  model: newVehicle.model,
                  year: parseInt(newVehicle.year),
                  plate: newVehicle.plate,
                  color: newVehicle.color || undefined,
                  vin: newVehicle.vin || undefined
                });
              }}
              disabled={createVehicleMutation.isPending}
              data-testid="submit-vehicle-btn"
            >
              {createVehicleMutation.isPending ? "Adding..." : "Add Vehicle"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Credentials Dialog - Shows after customer creation */}
      <Dialog open={credentialsDialogOpen} onOpenChange={setCredentialsDialogOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle className="font-display text-xl flex items-center gap-2 text-green-500">
              <User className="h-5 w-5" /> 
              Customer Portal Login Created!
            </DialogTitle>
          </DialogHeader>
          
          {generatedCredentials && (
            <div className="space-y-4 py-4">
              <div className="bg-green-500/10 border border-green-500/30 p-4 rounded-lg space-y-3">
                <p className="text-sm text-muted-foreground mb-3">
                  Share these login details with the customer so they can access their vehicle dashboard:
                </p>
                
                <div className="space-y-2">
                  <div className="flex items-center justify-between bg-secondary/50 p-3 rounded-md">
                    <div>
                      <p className="text-xs text-muted-foreground">Username</p>
                      <p className="font-mono font-bold text-lg">{generatedCredentials.username}</p>
                    </div>
                    <Button 
                      variant="ghost" 
                      size="icon"
                      onClick={() => {
                        navigator.clipboard.writeText(generatedCredentials.username);
                        toast({ title: "Username copied!" });
                      }}
                    >
                      <Copy className="h-4 w-4" />
                    </Button>
                  </div>
                  
                  <div className="flex items-center justify-between bg-secondary/50 p-3 rounded-md">
                    <div>
                      <p className="text-xs text-muted-foreground">Password</p>
                      <p className="font-mono font-bold text-lg">{generatedCredentials.password}</p>
                    </div>
                    <Button 
                      variant="ghost" 
                      size="icon"
                      onClick={() => {
                        navigator.clipboard.writeText(generatedCredentials.password);
                        toast({ title: "Password copied!" });
                      }}
                    >
                      <Copy className="h-4 w-4" />
                    </Button>
                  </div>
                </div>

                <Button 
                  className="w-full mt-3 gap-2"
                  variant="outline"
                  onClick={() => {
                    const text = `Your Newtech Autos Portal Login:\nUsername: ${generatedCredentials.username}\nPassword: ${generatedCredentials.password}\n\nLogin at: ${window.location.origin}/login`;
                    navigator.clipboard.writeText(text);
                    toast({ title: "All credentials copied! Ready to share via WhatsApp or SMS" });
                  }}
                  data-testid="copy-all-credentials"
                >
                  <Copy className="h-4 w-4" /> Copy All (for WhatsApp/SMS)
                </Button>
              </div>

              <div className="text-xs text-amber-500/80 bg-amber-500/10 p-3 rounded-lg">
                <strong>Important:</strong> This password is shown only once. If the customer loses it, you can reset it from their profile.
              </div>
            </div>
          )}

          <DialogFooter>
            <Button onClick={() => setCredentialsDialogOpen(false)} data-testid="close-credentials-dialog">
              Done
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}

import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Label } from "@/components/ui/label";
import { Printer, Download, ShieldCheck, Car, User } from "lucide-react";
import { QRCodeSVG } from "qrcode.react";
import { useQuery } from "@tanstack/react-query";
import { api } from "@/lib/api";
import type { Customer, Vehicle } from "@shared/schema";
import { workshopConfig } from "@/lib/workshop-config";

export default function Sticker() {
  const [selectedCustomerId, setSelectedCustomerId] = useState<string>("");
  const [selectedVehicleId, setSelectedVehicleId] = useState<string>("");

  const { data: customers = [] } = useQuery({
    queryKey: ["customers"],
    queryFn: api.customers.getAll,
  });

  const { data: allVehicles = [] } = useQuery({
    queryKey: ["all-vehicles"],
    queryFn: api.vehicles.getAll,
  });

  const selectedCustomer = customers.find((c: Customer) => c.id === selectedCustomerId);
  const customerVehicles = allVehicles.filter((v: Vehicle) => v.customerId === selectedCustomerId);
  const selectedVehicle = allVehicles.find((v: Vehicle) => v.id === selectedVehicleId);

  const handleCustomerChange = (customerId: string) => {
    setSelectedCustomerId(customerId);
    setSelectedVehicleId("");
  };

  const handleVehicleChange = (vehicleId: string) => {
    setSelectedVehicleId(vehicleId);
    const vehicle = allVehicles.find((v: Vehicle) => v.id === vehicleId);
    if (vehicle && vehicle.customerId !== selectedCustomerId) {
      setSelectedCustomerId(vehicle.customerId);
    }
  };

  const portalUrl = `${window.location.origin}/customer/portal`;
  
  const qrValue = selectedVehicle 
    ? `${window.location.origin}/customer/portal?vehicle=${selectedVehicle.id}`
    : selectedCustomer 
    ? portalUrl
    : "";

  const displayPlate = selectedVehicle?.plate || "XXX-0000";
  const displayName = selectedCustomer?.name || "Customer Name";
  const displayVehicle = selectedVehicle 
    ? `${selectedVehicle.year} ${selectedVehicle.make} ${selectedVehicle.model}`
    : "Vehicle Details";
  const displayId = selectedCustomer?.id?.slice(0, 8).toUpperCase() || "--------";

  return (
    <div className="space-y-8 animate-in fade-in duration-500" data-testid="sticker-page">
      <h1 className="text-3xl font-display font-bold">Sticker & Certification</h1>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-1 space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Configuration</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label className="flex items-center gap-2">
                  <User className="h-4 w-4" />
                  Select Customer
                </Label>
                <Select value={selectedCustomerId} onValueChange={handleCustomerChange}>
                  <SelectTrigger data-testid="select-customer-sticker">
                    <SelectValue placeholder="Choose a customer..." />
                  </SelectTrigger>
                  <SelectContent>
                    {customers.map((c: Customer) => (
                      <SelectItem key={c.id} value={c.id}>
                        {c.name} ({c.phone})
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              
              <div className="space-y-2">
                <Label className="flex items-center gap-2">
                  <Car className="h-4 w-4" />
                  Select Vehicle
                </Label>
                <Select 
                  value={selectedVehicleId} 
                  onValueChange={handleVehicleChange}
                  disabled={!selectedCustomerId && customerVehicles.length === 0}
                >
                  <SelectTrigger data-testid="select-vehicle-sticker">
                    <SelectValue placeholder={selectedCustomerId ? "Choose a vehicle..." : "Select customer first..."} />
                  </SelectTrigger>
                  <SelectContent>
                    {(selectedCustomerId ? customerVehicles : allVehicles).map((v: Vehicle) => (
                      <SelectItem key={v.id} value={v.id}>
                        {v.year} {v.make} {v.model} ({v.plate})
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              {selectedCustomer && (
                <div className="p-3 bg-muted/30 rounded-lg border border-border space-y-2">
                  <p className="text-xs text-muted-foreground uppercase font-medium">Customer Unique ID</p>
                  <p className="font-mono text-lg font-bold text-primary" data-testid="customer-unique-id">
                    {selectedCustomer.id.slice(0, 8).toUpperCase()}
                  </p>
                  <div className="flex justify-center pt-2">
                    <div className="bg-white p-2 rounded">
                      <QRCodeSVG 
                        value={portalUrl} 
                        size={80}
                        data-testid="customer-qr-code"
                      />
                    </div>
                  </div>
                  <p className="text-xs text-center text-muted-foreground">
                    Scan for customer portal access
                  </p>
                  <p className="text-xs text-center font-mono text-muted-foreground/60">
                    Login: {selectedCustomer.username}
                  </p>
                </div>
              )}

              <div className="pt-4 space-y-2">
                <Button 
                  className="w-full" 
                  variant="outline"
                  disabled={!selectedVehicle}
                  data-testid="print-sticker-btn"
                >
                  <Printer className="mr-2 h-4 w-4" /> Print Sticker
                </Button>
                <Button 
                  className="w-full" 
                  variant="secondary"
                  disabled={!selectedVehicle}
                  data-testid="download-pdf-btn"
                >
                  <Download className="mr-2 h-4 w-4" /> Download PDF
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Sticker Preview Area */}
        <div className="lg:col-span-2 space-y-8">
          
          {/* Rear Glass Sticker */}
          <div>
            <h3 className="font-display text-xl mb-4">Rear Glass Sticker</h3>
            <div className="bg-gradient-to-br from-gray-900 to-black p-10 rounded-xl border border-border/50 flex justify-center">
               {/* The Sticker Itself */}
               <div className="bg-white text-black w-[400px] h-[120px] rounded-lg shadow-[0_0_30px_rgba(255,255,255,0.1)] flex overflow-hidden relative">
                  <div className="w-2 bg-primary h-full absolute left-0 top-0"></div>
                  
                  <div className="p-3 flex-1 flex flex-col justify-between z-10 pl-5">
                    <div className="flex items-center gap-2">
                       <img src={workshopConfig.logo} className="h-6 w-6 grayscale" />
                       <span className="font-display font-bold text-sm tracking-wider">{workshopConfig.name}</span>
                    </div>
                    <div>
                       <p className="text-[8px] uppercase font-bold text-gray-400">Maintained by {workshopConfig.name} | {workshopConfig.contact.phone}</p>
                       <p className="text-[10px] uppercase font-bold text-gray-500">Next Service</p>
                       <p className="font-mono font-bold text-xl">JAN 2026</p>
                    </div>
                  </div>

                  <div className="bg-black text-white w-[120px] flex flex-col items-center justify-center p-2 z-10 relative">
                     <p className="text-[6px] uppercase font-bold mb-1 whitespace-nowrap">Car Report</p>
                     <div className="bg-white p-1 rounded">
                       <QRCodeSVG value={qrValue || "https://newtechautos.com"} size={55} />
                     </div>
                     <p className="text-[10px] font-mono font-bold mt-1" data-testid="sticker-plate">{displayPlate}</p>
                  </div>

                  {/* Watermark effect */}
                  <div className="absolute inset-0 opacity-5 pointer-events-none flex items-center justify-center overflow-hidden">
                     <span className="text-5xl font-black -rotate-12 scale-150">{workshopConfig.name.split(' ')[0]}</span>
                  </div>
               </div>
            </div>
            <p className="text-sm text-muted-foreground mt-2 text-center">12cm x 4cm - Weatherproof Adhesive Vinyl</p>
          </div>

          {/* Validation Certificate */}
          <div>
             <h3 className="font-display text-xl mb-4">Validation Certificate</h3>
             <div className="bg-card border border-border p-8 rounded-lg relative overflow-hidden">
                <div className="absolute top-0 right-0 p-4">
                   <ShieldCheck className="h-24 w-24 text-primary/10" />
                </div>
                
                <div className="border-4 border-double border-primary/20 p-6 relative">
                   <div className="text-center space-y-2 mb-8">
                      <h2 className="text-3xl font-display font-bold text-primary">CERTIFICATE OF INSPECTION</h2>
                      <p className="text-muted-foreground tracking-widest uppercase text-sm">{workshopConfig.name} Verified</p>
                   </div>

                   <div className="grid grid-cols-2 gap-8 mb-8">
                      <div>
                         <p className="text-xs text-muted-foreground uppercase">Vehicle Owner</p>
                         <p className="font-bold text-lg" data-testid="cert-owner">{displayName}</p>
                      </div>
                      <div>
                         <p className="text-xs text-muted-foreground uppercase">Vehicle Details</p>
                         <p className="font-bold text-lg" data-testid="cert-vehicle">{displayVehicle}</p>
                         <p className="font-mono" data-testid="cert-plate">{displayPlate}</p>
                      </div>
                      <div>
                         <p className="text-xs text-muted-foreground uppercase">Inspection Date</p>
                         <p className="font-bold text-lg">{new Date().toLocaleDateString()}</p>
                      </div>
                      <div>
                         <p className="text-xs text-muted-foreground uppercase">Customer ID</p>
                         <p className="font-mono text-lg" data-testid="cert-customer-id">{displayId}</p>
                      </div>
                   </div>

                   <div className="flex items-center justify-between border-t border-border pt-6">
                      <div className="flex items-center gap-4">
                         <QRCodeSVG value={qrValue || "https://newtechautos.com"} size={64} />
                         <div className="text-xs text-muted-foreground">
                            Scan to verify<br/>authenticity online
                         </div>
                      </div>
                      <div className="text-right">
                         <div className="h-12 w-32 border-b border-foreground/20 mb-1"></div>
                         <p className="text-xs uppercase">Authorized Signature</p>
                      </div>
                   </div>
                </div>
             </div>
          </div>

        </div>
      </div>
    </div>
  );
}

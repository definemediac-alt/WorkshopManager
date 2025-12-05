import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { customers } from "@/lib/mock-data";
import { Printer, Download, ShieldCheck } from "lucide-react";
import { QRCodeSVG } from "qrcode.react";
import logo from "@assets/generated_images/modern_automotive_workshop_logo.png";

export default function Sticker() {
  const [selectedCustomer, setSelectedCustomer] = useState(customers[0].id);
  const customer = customers.find(c => c.id === selectedCustomer) || customers[0];

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      <h1 className="text-3xl font-display font-bold">Sticker & Certification</h1>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-1 space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Configuration</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <label className="text-sm font-medium">Select Customer</label>
                <Select value={selectedCustomer} onValueChange={setSelectedCustomer}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {customers.map(c => (
                      <SelectItem key={c.id} value={c.id}>{c.vehicle} ({c.plate})</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="pt-4 space-y-2">
                <Button className="w-full" variant="outline">
                  <Printer className="mr-2 h-4 w-4" /> Print Sticker
                </Button>
                <Button className="w-full" variant="secondary">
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
                       <img src={logo} className="h-6 w-6 grayscale" />
                       <span className="font-display font-bold text-sm tracking-wider">NEWTECH AUTOS</span>
                    </div>
                    <div>
                       <p className="text-[8px] uppercase font-bold text-gray-400">Maintained by Newtech Autos</p>
                       <p className="text-[10px] uppercase font-bold text-gray-500">Next Service</p>
                       <p className="font-mono font-bold text-xl">JAN 2026</p>
                    </div>
                  </div>

                  <div className="bg-black text-white w-[120px] flex flex-col items-center justify-center p-2 z-10 relative">
                     <p className="text-[6px] uppercase font-bold mb-1 whitespace-nowrap">Car Report</p>
                     <div className="bg-white p-1 rounded">
                       <QRCodeSVG value={`vehicle:${customer.plate}`} size={55} />
                     </div>
                     <p className="text-[10px] font-mono font-bold mt-1">{customer.plate}</p>
                  </div>

                  {/* Watermark effect */}
                  <div className="absolute inset-0 opacity-5 pointer-events-none flex items-center justify-center overflow-hidden">
                     <span className="text-5xl font-black -rotate-12 scale-150">NEWTECH</span>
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
                      <p className="text-muted-foreground tracking-widest uppercase text-sm">Newtech Autos Verified</p>
                   </div>

                   <div className="grid grid-cols-2 gap-8 mb-8">
                      <div>
                         <p className="text-xs text-muted-foreground uppercase">Vehicle Owner</p>
                         <p className="font-bold text-lg">{customer.name}</p>
                      </div>
                      <div>
                         <p className="text-xs text-muted-foreground uppercase">Vehicle Details</p>
                         <p className="font-bold text-lg">{customer.vehicle}</p>
                         <p className="font-mono">{customer.plate}</p>
                      </div>
                      <div>
                         <p className="text-xs text-muted-foreground uppercase">Inspection Date</p>
                         <p className="font-bold text-lg">{new Date().toLocaleDateString()}</p>
                      </div>
                      <div>
                         <p className="text-xs text-muted-foreground uppercase">Validation ID</p>
                         <p className="font-mono text-lg">VAL-{Math.floor(Math.random() * 10000)}</p>
                      </div>
                   </div>

                   <div className="flex items-center justify-between border-t border-border pt-6">
                      <div className="flex items-center gap-4">
                         <QRCodeSVG value={`cert:${customer.id}`} size={64} />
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

import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { customers, mockInvoices, mockInspections } from "@/lib/mock-data";
import { Printer, Eye, FileText, CheckCircle, Clock, QrCode, ChevronRight, ImageIcon, Wrench, Box, Plus, Trash2, Mic, Percent, DollarSign } from "lucide-react";
import { QRCodeSVG } from "qrcode.react";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { VoiceInput } from "@/components/ui/voice-input";
import { useTranslation } from "react-i18next";
import { workshopConfig } from "@/lib/workshop-config";

interface InvoiceItem {
  id: number;
  desc: string;
  qty: number;
  price: number;
  type: "part" | "labor";
}

export default function Invoices() {
  const { t } = useTranslation();
  const [selectedInvoiceId, setSelectedInvoiceId] = useState<string | null>(null);
  const [createDialogOpen, setCreateDialogOpen] = useState(false);
  const [invoiceItems, setInvoiceItems] = useState<InvoiceItem[]>([
    { id: 1, desc: "", qty: 1, price: 0, type: "part" }
  ]);
  const [discountType, setDiscountType] = useState<"none" | "percentage" | "amount">("none");
  const [discountValue, setDiscountValue] = useState("");
  
  const selectedInvoice = mockInvoices.find(i => i.id === selectedInvoiceId);
  const selectedCustomer = selectedInvoice ? customers.find(c => c.id === selectedInvoice.customerId) : null;
  const customerInspections = selectedInvoice ? mockInspections[selectedInvoice.customerId] : [];

  const formatCurrency = (amount: number) => `PKR ${amount.toLocaleString()}`;

  const addInvoiceItem = () => {
    setInvoiceItems([...invoiceItems, { id: Date.now(), desc: "", qty: 1, price: 0, type: "part" }]);
  };

  const removeInvoiceItem = (id: number) => {
    if (invoiceItems.length > 1) {
      setInvoiceItems(invoiceItems.filter(item => item.id !== id));
    }
  };

  const updateInvoiceItem = (id: number, field: keyof InvoiceItem, value: string | number) => {
    setInvoiceItems(invoiceItems.map(item => 
      item.id === id ? { ...item, [field]: value } : item
    ));
  };

  const subtotal = invoiceItems.reduce((sum, item) => sum + (item.qty * item.price), 0);
  
  const calculateDiscountAmount = () => {
    const value = parseFloat(discountValue) || 0;
    if (discountType === "percentage") {
      return Math.round(subtotal * value / 100);
    } else if (discountType === "amount") {
      return Math.min(value, subtotal);
    }
    return 0;
  };

  const discountAmount = calculateDiscountAmount();
  const grandTotal = Math.max(0, subtotal - discountAmount);

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      <div className="flex flex-col md:flex-row justify-between items-center gap-4">
        <div>
          <h1 className="text-3xl font-display font-bold text-foreground">{t('invoices.title')}</h1>
          <p className="text-muted-foreground">{t('invoices.subtitle')}</p>
        </div>
        <Dialog open={createDialogOpen} onOpenChange={setCreateDialogOpen}>
          <DialogTrigger asChild>
            <Button data-testid="button-create-invoice">
              <FileText className="mr-2 h-4 w-4" /> {t('invoices.createNew')}
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle>{t('invoices.createNew')}</DialogTitle>
            </DialogHeader>
            <div className="space-y-6">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>{t('invoices.customer')}</Label>
                  <Select>
                    <SelectTrigger>
                      <SelectValue placeholder="Select customer" />
                    </SelectTrigger>
                    <SelectContent>
                      {customers.map(c => (
                        <SelectItem key={c.id} value={c.id}>{c.name} - {c.vehicle}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label>{t('invoices.date')}</Label>
                  <Input type="date" defaultValue={new Date().toISOString().split('T')[0]} />
                </div>
              </div>

              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <Label className="text-lg font-semibold">{t('invoices.partsReplaced')} & {t('invoices.servicesLabor')}</Label>
                  <Button type="button" size="sm" variant="outline" onClick={addInvoiceItem} data-testid="button-add-invoice-item">
                    <Plus className="h-4 w-4 mr-1" /> Add Item
                  </Button>
                </div>
                
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead className="w-[35%]">{t('invoices.description')}</TableHead>
                      <TableHead className="w-[15%]">Type</TableHead>
                      <TableHead className="w-[12%]">{t('invoices.qty')}</TableHead>
                      <TableHead className="w-[18%]">{t('invoices.price')}</TableHead>
                      <TableHead className="w-[15%]">{t('invoices.total')}</TableHead>
                      <TableHead className="w-[5%]"></TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {invoiceItems.map((item, idx) => (
                      <TableRow key={item.id}>
                        <TableCell>
                          <div className="flex items-center gap-1">
                            <Input 
                              value={item.desc}
                              onChange={(e) => updateInvoiceItem(item.id, 'desc', e.target.value)}
                              placeholder="Item description"
                              className="h-8"
                              data-testid={`input-invoice-item-desc-${idx}`}
                            />
                            <VoiceInput 
                              onResult={(text) => updateInvoiceItem(item.id, 'desc', text)}
                              currentValue={item.desc}
                              onAppend={true}
                              size="icon"
                              variant="ghost"
                              className="h-8 w-8 shrink-0"
                            />
                          </div>
                        </TableCell>
                        <TableCell>
                          <Select 
                            value={item.type} 
                            onValueChange={(v) => updateInvoiceItem(item.id, 'type', v as "part" | "labor")}
                          >
                            <SelectTrigger className="h-8">
                              <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                              <SelectItem value="part">Part</SelectItem>
                              <SelectItem value="labor">Labor</SelectItem>
                            </SelectContent>
                          </Select>
                        </TableCell>
                        <TableCell>
                          <Input 
                            type="number"
                            value={item.qty}
                            onChange={(e) => updateInvoiceItem(item.id, 'qty', parseInt(e.target.value) || 0)}
                            className="h-8 w-16"
                            data-testid={`input-invoice-item-qty-${idx}`}
                          />
                        </TableCell>
                        <TableCell>
                          <div className="flex items-center gap-1">
                            <Input 
                              type="number"
                              value={item.price}
                              onChange={(e) => updateInvoiceItem(item.id, 'price', parseInt(e.target.value) || 0)}
                              className="h-8"
                              data-testid={`input-invoice-item-price-${idx}`}
                            />
                            <VoiceInput 
                              onResult={(text) => {
                                const num = text.replace(/[^\d]/g, '');
                                if (num) updateInvoiceItem(item.id, 'price', parseInt(num));
                              }}
                              size="icon"
                              variant="ghost"
                              className="h-8 w-8 shrink-0"
                            />
                          </div>
                        </TableCell>
                        <TableCell className="font-medium">
                          {formatCurrency(item.qty * item.price)}
                        </TableCell>
                        <TableCell>
                          <Button 
                            variant="ghost" 
                            size="icon" 
                            className="h-6 w-6 text-destructive"
                            onClick={() => removeInvoiceItem(item.id)}
                            disabled={invoiceItems.length <= 1}
                          >
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>

              <Card className="bg-secondary/10">
                <CardContent className="p-4 space-y-4">
                  <div className="flex items-center gap-4">
                    <Label className="font-semibold">{t('invoices.discountType')}</Label>
                    <div className="flex gap-2">
                      <Button 
                        type="button"
                        variant={discountType === "none" ? "default" : "outline"}
                        size="sm"
                        onClick={() => { setDiscountType("none"); setDiscountValue(""); }}
                        data-testid="button-discount-none"
                      >
                        {t('invoices.noDiscount')}
                      </Button>
                      <Button 
                        type="button"
                        variant={discountType === "percentage" ? "default" : "outline"}
                        size="sm"
                        onClick={() => setDiscountType("percentage")}
                        className="gap-1"
                        data-testid="button-discount-percentage"
                      >
                        <Percent className="h-3 w-3" /> {t('invoices.percentage')}
                      </Button>
                      <Button 
                        type="button"
                        variant={discountType === "amount" ? "default" : "outline"}
                        size="sm"
                        onClick={() => setDiscountType("amount")}
                        className="gap-1"
                        data-testid="button-discount-amount"
                      >
                        <DollarSign className="h-3 w-3" /> {t('invoices.fixedAmount')}
                      </Button>
                    </div>
                  </div>
                  
                  {discountType !== "none" && (
                    <div className="flex items-center gap-4">
                      <Label>{t('invoices.discountValue')}</Label>
                      <div className="flex items-center gap-2">
                        <Input 
                          type="number"
                          value={discountValue}
                          onChange={(e) => setDiscountValue(e.target.value)}
                          placeholder={discountType === "percentage" ? t('invoices.enterPercentage') : t('invoices.enterAmount')}
                          className="w-40"
                          data-testid="input-discount-value"
                        />
                        <VoiceInput 
                          onResult={(text) => {
                            const num = text.replace(/[^\d.]/g, '');
                            if (num) setDiscountValue(num);
                          }}
                          size="icon"
                          variant="outline"
                        />
                        {discountType === "percentage" && <span className="text-muted-foreground">%</span>}
                        {discountType === "amount" && <span className="text-muted-foreground">PKR</span>}
                      </div>
                    </div>
                  )}
                </CardContent>
              </Card>

              <div className="border-t pt-4 space-y-2">
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">{t('invoices.subtotal')}</span>
                  <span>{formatCurrency(subtotal)}</span>
                </div>
                {discountAmount > 0 && (
                  <div className="flex justify-between text-sm text-green-500">
                    <span>{t('invoices.discount')} ({discountType === "percentage" ? `${discountValue}%` : formatCurrency(parseFloat(discountValue) || 0)})</span>
                    <span>-{formatCurrency(discountAmount)}</span>
                  </div>
                )}
                <div className="flex justify-between text-lg font-bold border-t pt-2">
                  <span>{t('invoices.grandTotal')}</span>
                  <span className="text-primary">{formatCurrency(grandTotal)}</span>
                </div>
              </div>

              <div className="flex gap-2 justify-end">
                <Button variant="outline" onClick={() => setCreateDialogOpen(false)}>
                  {t('common.cancel')}
                </Button>
                <Button data-testid="button-save-invoice">
                  <FileText className="h-4 w-4 mr-2" /> {t('common.save')} Invoice
                </Button>
              </div>
            </div>
          </DialogContent>
        </Dialog>
      </div>

      {/* Invoice List */}
      {!selectedInvoice ? (
        <Card className="border-border/50">
          <CardHeader>
            <CardTitle>Recent Invoices</CardTitle>
          </CardHeader>
          <CardContent>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Invoice ID</TableHead>
                  <TableHead>Customer</TableHead>
                  <TableHead>Date</TableHead>
                  <TableHead>Amount</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {mockInvoices.map((invoice) => {
                  const customer = customers.find(c => c.id === invoice.customerId);
                  return (
                    <TableRow key={invoice.id} className="cursor-pointer hover:bg-secondary/20" onClick={() => setSelectedInvoiceId(invoice.id)}>
                      <TableCell className="font-mono font-medium">{invoice.id}</TableCell>
                      <TableCell>
                        <div className="font-medium">{customer?.name}</div>
                        <div className="text-xs text-muted-foreground">{customer?.vehicle} ({customer?.plate})</div>
                      </TableCell>
                      <TableCell>{invoice.date}</TableCell>
                      <TableCell className="font-bold">{formatCurrency(invoice.total)}</TableCell>
                      <TableCell>
                        <Badge variant={invoice.status === "Paid" ? "default" : "secondary"} className={invoice.status === "Paid" ? "bg-green-500/20 text-green-400" : "bg-amber-500/20 text-amber-400"}>
                          {invoice.status}
                        </Badge>
                      </TableCell>
                      <TableCell className="text-right">
                        <Button variant="ghost" size="sm">
                          View <ChevronRight className="ml-2 h-4 w-4" />
                        </Button>
                      </TableCell>
                    </TableRow>
                  );
                })}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      ) : (
        /* Invoice Detail View */
        <div className="space-y-6">
          <div className="flex items-center gap-4">
             <Button variant="outline" size="sm" onClick={() => setSelectedInvoiceId(null)}>
                &larr; Back to List
             </Button>
             <div className="flex-1"></div>
             <Dialog>
                <DialogTrigger asChild>
                  <Button variant="outline" size="sm" className="gap-2">
                    <QrCode className="h-4 w-4" /> Customer QR Link
                  </Button>
                </DialogTrigger>
                <DialogContent>
                  <DialogHeader>
                    <DialogTitle>Share Invoice with Customer</DialogTitle>
                  </DialogHeader>
                  <div className="flex flex-col items-center justify-center p-6 space-y-4">
                     <div className="bg-white p-4 rounded-xl">
                        <QRCodeSVG value={`https://autotech.app/invoice/${selectedInvoice.id}`} size={200} />
                     </div>
                     <p className="text-center text-sm text-muted-foreground">
                        Scan to view Detailed Invoice with Images
                     </p>
                     <div className="flex gap-2 w-full">
                        <Button className="flex-1">Copy Link</Button>
                        <Button variant="secondary" className="flex-1">WhatsApp</Button>
                     </div>
                  </div>
                </DialogContent>
             </Dialog>
             <Button size="sm" className="gap-2">
                <Printer className="h-4 w-4" /> Print Generic Invoice
             </Button>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
             {/* Left Col: Invoice Data */}
             <div className="lg:col-span-2 space-y-6">
                <Card className="border-l-4 border-l-primary">
                   <CardHeader>
                      <div className="flex justify-between">
                         <div>
                            <CardTitle className="text-2xl font-display">{selectedCustomer?.name}</CardTitle>
                            <CardDescription>{selectedCustomer?.vehicle} • {selectedCustomer?.plate}</CardDescription>
                         </div>
                         <div className="text-right">
                            <h2 className="text-2xl font-bold">{selectedInvoice.id}</h2>
                            <p className="text-muted-foreground">{selectedInvoice.date}</p>
                         </div>
                      </div>
                   </CardHeader>
                   <CardContent>
                      <Tabs defaultValue="generic">
                         <TabsList className="w-full grid grid-cols-2 mb-6">
                            <TabsTrigger value="generic">Generic Invoice</TabsTrigger>
                            <TabsTrigger value="detailed">Detailed (With Photos)</TabsTrigger>
                         </TabsList>

                         <TabsContent value="generic" className="space-y-6">
                            {/* Parts Section */}
                            <div>
                               <h3 className="font-bold text-lg mb-3 flex items-center gap-2 text-primary">
                                  <Box className="h-5 w-5" /> Parts Replaced
                               </h3>
                               <Table>
                                  <TableHeader>
                                     <TableRow>
                                        <TableHead>Description</TableHead>
                                        <TableHead className="text-right">Qty</TableHead>
                                        <TableHead className="text-right">Price</TableHead>
                                        <TableHead className="text-right">Total</TableHead>
                                     </TableRow>
                                  </TableHeader>
                                  <TableBody>
                                     {selectedInvoice.items.filter(i => i.type === "part").map(item => (
                                        <TableRow key={item.id}>
                                           <TableCell>{item.desc}</TableCell>
                                           <TableCell className="text-right">{item.qty}</TableCell>
                                           <TableCell className="text-right">{formatCurrency(item.price)}</TableCell>
                                           <TableCell className="text-right font-medium">{formatCurrency(item.price * item.qty)}</TableCell>
                                        </TableRow>
                                     ))}
                                  </TableBody>
                               </Table>
                            </div>

                            {/* Labor Section */}
                            <div>
                               <h3 className="font-bold text-lg mb-3 flex items-center gap-2 text-primary">
                                  <Wrench className="h-5 w-5" /> Services & Labor
                               </h3>
                               <Table>
                                  <TableHeader>
                                     <TableRow>
                                        <TableHead>Description</TableHead>
                                        <TableHead className="text-right">Price</TableHead>
                                        <TableHead className="text-right">Total</TableHead>
                                     </TableRow>
                                  </TableHeader>
                                  <TableBody>
                                     {selectedInvoice.items.filter(i => i.type === "labor").map(item => (
                                        <TableRow key={item.id}>
                                           <TableCell>{item.desc}</TableCell>
                                           <TableCell className="text-right">{formatCurrency(item.price)}</TableCell>
                                           <TableCell className="text-right font-medium">{formatCurrency(item.price * item.qty)}</TableCell>
                                        </TableRow>
                                     ))}
                                  </TableBody>
                               </Table>
                            </div>

                            <div className="flex justify-end border-t border-border pt-4">
                               <div className="text-right space-y-1">
                                  <div className="text-muted-foreground">Subtotal</div>
                                  <div className="text-3xl font-bold text-primary">{formatCurrency(selectedInvoice.total)}</div>
                               </div>
                            </div>
                         </TabsContent>

                         <TabsContent value="detailed" className="space-y-6">
                            <div className="bg-secondary/10 p-4 rounded-lg border border-border">
                               <p className="text-sm text-muted-foreground mb-4">
                                  This detailed view includes inspection photos and specific work logs. 
                                  This is what the customer sees when scanning the QR code.
                               </p>
                               
                               <h3 className="font-bold text-lg mb-3 flex items-center gap-2">
                                  <ImageIcon className="h-5 w-5" /> Inspection Evidence
                               </h3>
                               
                               <div className="grid grid-cols-2 gap-4">
                                  {customerInspections.filter(i => i.images && i.images.length > 0).map((inspection) => (
                                     <div key={inspection.id} className="bg-card p-3 rounded-lg border border-border/50">
                                        <div className="flex justify-between items-start mb-2">
                                           <span className="font-medium text-sm">{inspection.name}</span>
                                           <Badge variant={inspection.status === "Critical" ? "destructive" : "outline"}>{inspection.status}</Badge>
                                        </div>
                                        <div className="aspect-video bg-black/20 rounded-md overflow-hidden relative group">
                                           <img src={inspection.images![0]} className="w-full h-full object-cover" alt="Evidence" />
                                           <div className="absolute bottom-0 left-0 w-full bg-black/60 p-1 text-[10px] text-white truncate">
                                              Pre-Repair Condition
                                           </div>
                                        </div>
                                     </div>
                                  ))}
                                  {/* Mock "After" images if we had them */}
                                  <div className="bg-card p-3 rounded-lg border border-border/50">
                                        <div className="flex justify-between items-start mb-2">
                                           <span className="font-medium text-sm">Brake Pads Replacement</span>
                                           <Badge className="bg-green-500 hover:bg-green-600">Completed</Badge>
                                        </div>
                                        <div className="aspect-video bg-black/20 rounded-md overflow-hidden relative group">
                                           <img src="https://images.unsplash.com/photo-1621905476438-166a6d1e04dc?auto=format&fit=crop&q=80&w=300" className="w-full h-full object-cover" alt="New Parts" />
                                           <div className="absolute bottom-0 left-0 w-full bg-green-900/80 p-1 text-[10px] text-white truncate">
                                              New Parts Installed
                                           </div>
                                        </div>
                                  </div>
                               </div>
                            </div>
                         </TabsContent>
                      </Tabs>
                   </CardContent>
                </Card>
             </div>

             {/* Right Col: Actions & Summary */}
             <div className="space-y-6">
                <Card>
                   <CardHeader>
                      <CardTitle>Invoice Summary</CardTitle>
                   </CardHeader>
                   <CardContent className="space-y-4">
                      <div className="flex justify-between text-sm">
                         <span className="text-muted-foreground">Parts Total</span>
                         <span>{formatCurrency(selectedInvoice.items.filter(i => i.type === "part").reduce((sum, i) => sum + i.price * i.qty, 0))}</span>
                      </div>
                      <div className="flex justify-between text-sm">
                         <span className="text-muted-foreground">Labor Total</span>
                         <span>{formatCurrency(selectedInvoice.items.filter(i => i.type === "labor").reduce((sum, i) => sum + i.price * i.qty, 0))}</span>
                      </div>
                      <div className="border-t border-border pt-2 mt-2">
                         <div className="flex justify-between font-bold text-lg">
                            <span>Total</span>
                            <span>{formatCurrency(selectedInvoice.total)}</span>
                         </div>
                      </div>
                      <div className="pt-4">
                         <Button className="w-full" size="lg">Mark as Paid</Button>
                      </div>
                   </CardContent>
                </Card>

                <Card className="bg-secondary/10">
                   <CardContent className="p-4">
                      <h4 className="font-bold mb-2 text-sm">Customer Note</h4>
                      <p className="text-xs text-muted-foreground">
                         {t('invoices.thankYouNote').replace('Newtech Autos', workshopConfig.name)}
                      </p>
                   </CardContent>
                </Card>
             </div>
          </div>
        </div>
      )}
    </div>
  );
}

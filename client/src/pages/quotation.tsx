import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { customers } from "@/lib/mock-data";
import { Plus, Trash2, Printer, Share2, Download, Mic } from "lucide-react";
import { QRCodeSVG } from "qrcode.react";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { VoiceInput } from "@/components/ui/voice-input";
import { useTranslation } from "react-i18next";
import { workshopConfig } from "@/lib/workshop-config";

export default function Quotation() {
  const { t, i18n } = useTranslation();
  const [items, setItems] = useState([
    { id: 1, desc: "Oil Filter", qty: 1, price: 1500 },
    { id: 2, desc: "Engine Oil (4L)", qty: 1, price: 8500 },
    { id: 3, desc: "Service Charges", qty: 1, price: 3000 },
  ]);

  const addItem = () => {
    setItems([...items, { id: Date.now(), desc: "", qty: 1, price: 0 }]);
  };

  const removeItem = (id: number) => {
    setItems(items.filter(i => i.id !== id));
  };

  const updateItemDesc = (idx: number, value: string) => {
    const newItems = [...items];
    newItems[idx].desc = value;
    setItems(newItems);
  };

  const updateItemPrice = (idx: number, value: string) => {
    const newItems = [...items];
    newItems[idx].price = parseInt(value) || 0;
    setItems(newItems);
  };

  const total = items.reduce((sum, item) => sum + (item.qty * item.price), 0);

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      <div className="flex justify-between items-center">
        <h1 className="text-3xl font-display font-bold">Quotation / Invoice</h1>
        <div className="flex gap-2">
          <Button variant="outline" size="sm"><Share2 className="h-4 w-4 mr-2" /> WhatsApp</Button>
          <Button size="sm"><Printer className="h-4 w-4 mr-2" /> Print</Button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Invoice Editor */}
        <div className="lg:col-span-2 space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Customer Details</CardTitle>
            </CardHeader>
            <CardContent>
              <Select defaultValue={customers[0].id}>
                <SelectTrigger>
                  <SelectValue placeholder="Select Customer" />
                </SelectTrigger>
                <SelectContent>
                  {customers.map(c => (
                     <SelectItem key={c.id} value={c.id}>{c.name} - {c.vehicle}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </CardContent>
          </Card>

          <Card>
             <CardHeader className="flex flex-row items-center justify-between">
               <CardTitle>Service Items</CardTitle>
               <Button size="sm" variant="secondary" onClick={addItem}><Plus className="h-4 w-4 mr-2"/> Add Item</Button>
             </CardHeader>
             <CardContent>
               <Table>
                 <TableHeader>
                   <TableRow>
                     <TableHead className="w-[40%]">Description</TableHead>
                     <TableHead>Qty</TableHead>
                     <TableHead>Price</TableHead>
                     <TableHead>Total</TableHead>
                     <TableHead className="w-[50px]"></TableHead>
                   </TableRow>
                 </TableHeader>
                 <TableBody>
                   {items.map((item, idx) => (
                     <TableRow key={item.id}>
                       <TableCell>
                         <div className="flex items-center gap-1">
                           <Input 
                              value={item.desc} 
                              onChange={(e) => updateItemDesc(idx, e.target.value)}
                              placeholder="Item name"
                              className="bg-transparent border-none h-8 p-0 focus-visible:ring-0"
                              data-testid={`input-item-desc-${idx}`}
                           />
                           <VoiceInput 
                             onResult={(text) => updateItemDesc(idx, text)} 
                             currentValue={item.desc}
                             onAppend={true}
                             size="icon"
                             variant="ghost"
                             className="h-6 w-6 shrink-0"
                           />
                         </div>
                       </TableCell>
                       <TableCell>
                         <Input 
                            type="number" 
                            value={item.qty} 
                            onChange={(e) => {
                              const newItems = [...items];
                              newItems[idx].qty = parseInt(e.target.value) || 0;
                              setItems(newItems);
                            }}
                            className="w-16 bg-transparent border-none h-8 p-0 focus-visible:ring-0"
                            data-testid={`input-item-qty-${idx}`}
                         />
                       </TableCell>
                       <TableCell>
                         <div className="flex items-center gap-1">
                           <Input 
                              type="number" 
                              value={item.price} 
                              onChange={(e) => updateItemPrice(idx, e.target.value)}
                              className="w-20 bg-transparent border-none h-8 p-0 focus-visible:ring-0"
                              data-testid={`input-item-price-${idx}`}
                           />
                           <VoiceInput 
                             onResult={(text) => {
                               const num = text.replace(/[^\d]/g, '');
                               if (num) updateItemPrice(idx, num);
                             }} 
                             size="icon"
                             variant="ghost"
                             className="h-6 w-6 shrink-0"
                           />
                         </div>
                       </TableCell>
                       <TableCell className="font-medium">
                         {(item.qty * item.price).toLocaleString()}
                       </TableCell>
                       <TableCell>
                         <Button variant="ghost" size="icon" className="h-6 w-6 text-destructive" onClick={() => removeItem(item.id)}>
                           <Trash2 className="h-4 w-4" />
                         </Button>
                       </TableCell>
                     </TableRow>
                   ))}
                 </TableBody>
               </Table>
             </CardContent>
          </Card>
        </div>

        {/* Invoice Preview (Compact Print Ready) */}
        <div className="lg:col-span-1">
           <div className="bg-white text-black p-6 rounded-lg shadow-xl text-xs leading-tight font-mono relative">
              <div className="absolute top-0 right-0 w-20 h-20 bg-black/5 -rotate-45 transform translate-x-10 -translate-y-10"></div>
              
              <div className="text-center border-b-2 border-black pb-4 mb-4">
                 <h2 className="text-2xl font-bold uppercase tracking-tighter">{workshopConfig.name}</h2>
                 <p>{workshopConfig.shortTagline}</p>
                 <p>{workshopConfig.contact.address}</p>
                 <p>Tel: {workshopConfig.contact.phone}</p>
              </div>

              <div className="flex justify-between mb-4">
                 <div>
                    <p className="font-bold">Bill To:</p>
                    <p>Farrukh Farid</p>
                    <p>Toyota Corolla</p>
                    <p>ABC-123</p>
                 </div>
                 <div className="text-right">
                    <p className="font-bold">Invoice #1024</p>
                    <p>{new Date().toLocaleDateString()}</p>
                    <div className="mt-2 flex justify-end">
                       <QRCodeSVG value="invoice:1024" size={48} />
                    </div>
                 </div>
              </div>

              <table className="w-full mb-6">
                 <thead>
                    <tr className="border-b border-black text-left">
                       <th className="py-1">Item</th>
                       <th className="py-1 text-right">Qty</th>
                       <th className="py-1 text-right">Price</th>
                       <th className="py-1 text-right">Amt</th>
                    </tr>
                 </thead>
                 <tbody>
                    {items.map((item) => (
                       <tr key={item.id} className="border-b border-black/10">
                          <td className="py-1">{item.desc || "Item"}</td>
                          <td className="py-1 text-right">{item.qty}</td>
                          <td className="py-1 text-right">{item.price}</td>
                          <td className="py-1 text-right">{item.qty * item.price}</td>
                       </tr>
                    ))}
                 </tbody>
              </table>

              <div className="flex justify-between items-center border-t-2 border-black pt-2 mb-8">
                 <p className="text-lg font-bold">Total</p>
                 <p className="text-lg font-bold">PKR {total.toLocaleString()}</p>
              </div>

              <div className="text-center text-[10px] opacity-70">
                 <p>Thank you for your business!</p>
                 <p>Software by Replit Design</p>
              </div>
           </div>
           <div className="mt-4 text-center text-muted-foreground text-sm">
              Compact print preview
           </div>
        </div>
      </div>
    </div>
  );
}

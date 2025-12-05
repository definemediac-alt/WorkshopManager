import { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { api } from "@/lib/api";
import { useToast } from "@/hooks/use-toast";
import { Package, Search, Plus, AlertTriangle, TrendingDown, RefreshCcw, AlertCircle, Bell, Mic } from "lucide-react";
import { VoiceInput } from "@/components/ui/voice-input";
import { useTranslation } from "react-i18next";

export default function InventoryPage() {
  const { t, i18n } = useTranslation();
  const [search, setSearch] = useState("");
  const [addDialogOpen, setAddDialogOpen] = useState(false);
  const [restockDialogOpen, setRestockDialogOpen] = useState(false);
  const [selectedItem, setSelectedItem] = useState<any>(null);
  const [formData, setFormData] = useState({
    name: "",
    sku: "",
    unitPrice: "",
    quantity: "0",
    minQuantity: "5",
    supplier: "",
    location: "",
  });
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const { data: inventory = [], isLoading } = useQuery({
    queryKey: ["inventory"],
    queryFn: api.inventory.getAll,
  });

  const { data: lowStock = [] } = useQuery({
    queryKey: ["inventory-low-stock"],
    queryFn: api.inventory.getLowStock,
  });

  const { data: criticalStock = [] } = useQuery({
    queryKey: ["inventory-critical-stock"],
    queryFn: api.inventory.getCriticalStock,
    refetchInterval: 30000,
  });

  const [showCriticalAlert, setShowCriticalAlert] = useState(true);

  const createMutation = useMutation({
    mutationFn: api.inventory.create,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["inventory"] });
      toast({ title: "Item Added", description: "Inventory item created successfully" });
      setAddDialogOpen(false);
    },
    onError: (error: any) => {
      toast({ title: "Error", description: error.message, variant: "destructive" });
    },
  });

  const restockMutation = useMutation({
    mutationFn: api.inventory.recordUsage,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["inventory"] });
      queryClient.invalidateQueries({ queryKey: ["inventory-low-stock"] });
      toast({ title: "Stock Updated", description: "Inventory restocked successfully" });
      setRestockDialogOpen(false);
    },
  });

  const filtered = inventory.filter(item =>
    item.name.toLowerCase().includes(search.toLowerCase()) ||
    item.sku.toLowerCase().includes(search.toLowerCase()) ||
    item.category.toLowerCase().includes(search.toLowerCase())
  );

  const handleAddItem = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    createMutation.mutate({
      name: formData.get("name"),
      sku: formData.get("sku"),
      category: formData.get("category"),
      quantity: parseInt(formData.get("quantity") as string) || 0,
      minQuantity: parseInt(formData.get("minQuantity") as string) || 5,
      unitPrice: parseInt(formData.get("unitPrice") as string) || 0,
      supplier: formData.get("supplier"),
      location: formData.get("location"),
    });
  };

  const handleRestock = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    restockMutation.mutate({
      inventoryId: selectedItem.id,
      quantity: parseInt(formData.get("quantity") as string),
      usageType: "restocked",
      notes: formData.get("notes"),
    });
  };

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h1 className="text-3xl font-display font-bold">Inventory Management</h1>
          <p className="text-muted-foreground">Track parts, supplies, and consumables</p>
        </div>
        <Dialog open={addDialogOpen} onOpenChange={setAddDialogOpen}>
          <DialogTrigger asChild>
            <Button className="gap-2">
              <Plus className="h-4 w-4" /> Add Item
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Add New Inventory Item</DialogTitle>
            </DialogHeader>
            <form onSubmit={handleAddItem} className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="name">Item Name</Label>
                  <div className="flex items-center gap-2">
                    <Input 
                      id="name" 
                      name="name" 
                      value={formData.name}
                      onChange={(e) => setFormData({...formData, name: e.target.value})}
                      required 
                      data-testid="input-inventory-name"
                    />
                    <VoiceInput 
                      onResult={(text) => setFormData({...formData, name: text})}
                      currentValue={formData.name}
                      onAppend={true}
                      size="icon"
                      variant="outline"
                    />
                  </div>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="sku">SKU</Label>
                  <div className="flex items-center gap-2">
                    <Input 
                      id="sku" 
                      name="sku" 
                      value={formData.sku}
                      onChange={(e) => setFormData({...formData, sku: e.target.value})}
                      required 
                      data-testid="input-inventory-sku"
                    />
                    <VoiceInput 
                      onResult={(text) => setFormData({...formData, sku: text.toUpperCase().replace(/\s+/g, '-')})}
                      size="icon"
                      variant="outline"
                    />
                  </div>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="category">Category</Label>
                  <Select name="category" required>
                    <SelectTrigger>
                      <SelectValue placeholder="Select category" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="Parts">Parts</SelectItem>
                      <SelectItem value="Fluids">Fluids</SelectItem>
                      <SelectItem value="Filters">Filters</SelectItem>
                      <SelectItem value="Electrical">Electrical</SelectItem>
                      <SelectItem value="Consumables">Consumables</SelectItem>
                      <SelectItem value="Tools">Tools</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="unitPrice">Unit Price (PKR)</Label>
                  <div className="flex items-center gap-2">
                    <Input 
                      id="unitPrice" 
                      name="unitPrice" 
                      type="number" 
                      value={formData.unitPrice}
                      onChange={(e) => setFormData({...formData, unitPrice: e.target.value})}
                      required 
                      data-testid="input-inventory-price"
                    />
                    <VoiceInput 
                      onResult={(text) => {
                        const num = text.replace(/[^\d]/g, '');
                        if (num) setFormData({...formData, unitPrice: num});
                      }}
                      size="icon"
                      variant="outline"
                    />
                  </div>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="quantity">Initial Quantity</Label>
                  <div className="flex items-center gap-2">
                    <Input 
                      id="quantity" 
                      name="quantity" 
                      type="number" 
                      value={formData.quantity}
                      onChange={(e) => setFormData({...formData, quantity: e.target.value})}
                      data-testid="input-inventory-quantity"
                    />
                    <VoiceInput 
                      onResult={(text) => {
                        const num = text.replace(/[^\d]/g, '');
                        if (num) setFormData({...formData, quantity: num});
                      }}
                      size="icon"
                      variant="outline"
                    />
                  </div>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="minQuantity">Min Stock Level</Label>
                  <div className="flex items-center gap-2">
                    <Input 
                      id="minQuantity" 
                      name="minQuantity" 
                      type="number" 
                      value={formData.minQuantity}
                      onChange={(e) => setFormData({...formData, minQuantity: e.target.value})}
                      data-testid="input-inventory-min-qty"
                    />
                    <VoiceInput 
                      onResult={(text) => {
                        const num = text.replace(/[^\d]/g, '');
                        if (num) setFormData({...formData, minQuantity: num});
                      }}
                      size="icon"
                      variant="outline"
                    />
                  </div>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="supplier">Supplier</Label>
                  <div className="flex items-center gap-2">
                    <Input 
                      id="supplier" 
                      name="supplier" 
                      value={formData.supplier}
                      onChange={(e) => setFormData({...formData, supplier: e.target.value})}
                      data-testid="input-inventory-supplier"
                    />
                    <VoiceInput 
                      onResult={(text) => setFormData({...formData, supplier: text})}
                      currentValue={formData.supplier}
                      onAppend={true}
                      size="icon"
                      variant="outline"
                    />
                  </div>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="location">Storage Location</Label>
                  <div className="flex items-center gap-2">
                    <Input 
                      id="location" 
                      name="location" 
                      value={formData.location}
                      onChange={(e) => setFormData({...formData, location: e.target.value})}
                      data-testid="input-inventory-location"
                    />
                    <VoiceInput 
                      onResult={(text) => setFormData({...formData, location: text})}
                      currentValue={formData.location}
                      onAppend={true}
                      size="icon"
                      variant="outline"
                    />
                  </div>
                </div>
              </div>
              <Button type="submit" className="w-full" disabled={createMutation.isPending}>
                {createMutation.isPending ? "Adding..." : "Add Item"}
              </Button>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      {criticalStock.length > 0 && showCriticalAlert && (
        <Alert className="border-red-500 bg-red-500/10 animate-pulse">
          <AlertCircle className="h-5 w-5 text-red-500" />
          <AlertTitle className="text-red-500 font-bold flex items-center gap-2">
            <Bell className="h-4 w-4" /> CRITICAL STOCK ALERT - Immediate Action Required!
          </AlertTitle>
          <AlertDescription className="mt-2">
            <p className="text-red-400 mb-3">The following items have 2 or fewer pieces remaining:</p>
            <div className="flex flex-wrap gap-2 mb-3">
              {criticalStock.map(item => (
                <Badge key={item.id} className="bg-red-500/20 border-red-500 text-red-400 text-sm py-1 px-3">
                  <AlertTriangle className="h-3 w-3 mr-1" />
                  {item.name}: Only {item.quantity} left!
                </Badge>
              ))}
            </div>
            <Button 
              variant="outline" 
              size="sm" 
              className="border-red-500/50 text-red-400 hover:bg-red-500/10"
              onClick={() => setShowCriticalAlert(false)}
            >
              Dismiss Alert
            </Button>
          </AlertDescription>
        </Alert>
      )}

      {lowStock.length > 0 && (
        <Card className="border-amber-500/30 bg-amber-500/5">
          <CardHeader className="pb-2">
            <CardTitle className="text-lg flex items-center gap-2 text-amber-500">
              <AlertTriangle className="h-5 w-5" /> Low Stock Warning
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-sm text-muted-foreground mb-3">Items below minimum stock level:</p>
            <div className="flex flex-wrap gap-2">
              {lowStock.map(item => (
                <Badge key={item.id} variant="outline" className={`border-amber-500/50 ${item.quantity <= 2 ? 'text-red-400 border-red-500/50 animate-pulse' : 'text-amber-400'}`}>
                  {item.name} ({item.quantity} left)
                </Badge>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      <div className="relative w-full md:w-96">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
        <Input
          placeholder="Search by name, SKU, or category..."
          className="pl-10 bg-secondary/30"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
      </div>

      {isLoading ? (
        <div className="text-center py-12 text-muted-foreground">Loading inventory...</div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filtered.map((item) => (
            <Card key={item.id} className={`bg-card/50 border-border/50 ${item.quantity <= item.minQuantity ? 'border-amber-500/30' : ''}`}>
              <CardContent className="p-6">
                <div className="flex items-start justify-between mb-4">
                  <div>
                    <h3 className="font-bold text-lg">{item.name}</h3>
                    <p className="text-xs text-muted-foreground font-mono">{item.sku}</p>
                  </div>
                  <Badge variant="secondary">{item.category}</Badge>
                </div>
                <div className="grid grid-cols-2 gap-4 text-sm">
                  <div>
                    <p className="text-muted-foreground">In Stock</p>
                    <p className={`font-bold text-lg ${item.quantity <= item.minQuantity ? 'text-amber-500' : 'text-green-500'}`}>
                      {item.quantity}
                    </p>
                  </div>
                  <div>
                    <p className="text-muted-foreground">Unit Price</p>
                    <p className="font-bold">PKR {item.unitPrice.toLocaleString()}</p>
                  </div>
                </div>
                <div className="flex gap-2 mt-4">
                  <Button
                    variant="outline"
                    size="sm"
                    className="flex-1"
                    onClick={() => {
                      setSelectedItem(item);
                      setRestockDialogOpen(true);
                    }}
                  >
                    <RefreshCcw className="h-3 w-3 mr-1" /> Restock
                  </Button>
                  <Button variant="secondary" size="sm" className="flex-1">
                    <TrendingDown className="h-3 w-3 mr-1" /> Use
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      <Dialog open={restockDialogOpen} onOpenChange={setRestockDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Restock: {selectedItem?.name}</DialogTitle>
          </DialogHeader>
          <form onSubmit={handleRestock} className="space-y-4">
            <div className="space-y-2">
              <Label>Current Stock: {selectedItem?.quantity}</Label>
            </div>
            <div className="space-y-2">
              <Label htmlFor="restockQty">Quantity to Add</Label>
              <Input id="restockQty" name="quantity" type="number" required min="1" />
            </div>
            <div className="space-y-2">
              <Label htmlFor="notes">Notes (Optional)</Label>
              <Input id="notes" name="notes" placeholder="PO number, supplier, etc." />
            </div>
            <Button type="submit" className="w-full" disabled={restockMutation.isPending}>
              {restockMutation.isPending ? "Updating..." : "Update Stock"}
            </Button>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}

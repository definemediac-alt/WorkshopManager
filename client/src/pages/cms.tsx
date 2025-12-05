import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogFooter } from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { api } from "@/lib/api";
import { useToast } from "@/hooks/use-toast";
import { 
  Database, Users, Car, Wrench, Receipt, Package, ClipboardCheck,
  Plus, Pencil, Trash2, Search, RefreshCw, Download, Upload,
  ChevronLeft, ChevronRight, MoreHorizontal, Eye
} from "lucide-react";

type TableName = "customers" | "vehicles" | "jobs" | "invoices" | "inventory" | "technicians" | "inspections";

export default function CMSPage() {
  const [activeTable, setActiveTable] = useState<TableName>("customers");
  const [searchQuery, setSearchQuery] = useState("");
  const [addDialogOpen, setAddDialogOpen] = useState(false);
  const [editDialogOpen, setEditDialogOpen] = useState(false);
  const [viewDialogOpen, setViewDialogOpen] = useState(false);
  const [selectedRecord, setSelectedRecord] = useState<any>(null);
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const { data: customers = [], isLoading: loadingCustomers } = useQuery({
    queryKey: ["customers"],
    queryFn: api.customers.getAll,
  });

  const { data: jobs = [], isLoading: loadingJobs } = useQuery({
    queryKey: ["jobs"],
    queryFn: api.jobs.getAll,
  });

  const { data: invoices = [], isLoading: loadingInvoices } = useQuery({
    queryKey: ["invoices"],
    queryFn: api.invoices.getAll,
  });

  const { data: inventory = [], isLoading: loadingInventory } = useQuery({
    queryKey: ["inventory"],
    queryFn: api.inventory.getAll,
  });

  const { data: technicians = [], isLoading: loadingTechs } = useQuery({
    queryKey: ["technicians"],
    queryFn: api.technicians.getAll,
  });

  const createCustomerMutation = useMutation({
    mutationFn: api.customers.create,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["customers"] });
      toast({ title: "Success", description: "Customer created successfully" });
      setAddDialogOpen(false);
    },
    onError: (error: any) => {
      toast({ title: "Error", description: error.message, variant: "destructive" });
    },
  });

  const createVehicleMutation = useMutation({
    mutationFn: api.vehicles.create,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["customers"] });
      toast({ title: "Success", description: "Vehicle created successfully" });
      setAddDialogOpen(false);
    },
  });

  const createInventoryMutation = useMutation({
    mutationFn: api.inventory.create,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["inventory"] });
      toast({ title: "Success", description: "Inventory item created successfully" });
      setAddDialogOpen(false);
    },
  });

  const createTechnicianMutation = useMutation({
    mutationFn: api.technicians.create,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["technicians"] });
      toast({ title: "Success", description: "Technician created successfully" });
      setAddDialogOpen(false);
    },
  });

  const updateInvoiceMutation = useMutation({
    mutationFn: ({ id, data }: { id: string; data: any }) => api.invoices.update(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["invoices"] });
      toast({ title: "Success", description: "Invoice updated successfully" });
      setEditDialogOpen(false);
    },
  });

  const updateJobMutation = useMutation({
    mutationFn: ({ id, data }: { id: string; data: any }) => api.jobs.update(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["jobs"] });
      toast({ title: "Success", description: "Job updated successfully" });
      setEditDialogOpen(false);
    },
  });

  const updateCustomerMutation = useMutation({
    mutationFn: ({ id, data }: { id: string; data: any }) => api.customers.update(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["customers"] });
      toast({ title: "Success", description: "Customer updated successfully" });
      setEditDialogOpen(false);
    },
  });

  const tables: { id: TableName; label: string; icon: any; count: number }[] = [
    { id: "customers", label: "Customers", icon: Users, count: customers.length },
    { id: "jobs", label: "Jobs", icon: Wrench, count: jobs.length },
    { id: "invoices", label: "Invoices", icon: Receipt, count: invoices.length },
    { id: "inventory", label: "Inventory", icon: Package, count: inventory.length },
    { id: "technicians", label: "Technicians", icon: Wrench, count: technicians.length },
  ];

  const getTableData = () => {
    switch (activeTable) {
      case "customers": return customers;
      case "jobs": return jobs;
      case "invoices": return invoices;
      case "inventory": return inventory;
      case "technicians": return technicians;
      default: return [];
    }
  };

  const getTableColumns = () => {
    switch (activeTable) {
      case "customers":
        return ["ID", "Name", "Phone", "Email", "Status", "Actions"];
      case "jobs":
        return ["ID", "Customer", "Vehicle", "Status", "Progress", "Date", "Actions"];
      case "invoices":
        return ["Invoice #", "Amount", "Status", "Tax", "Created", "Actions"];
      case "inventory":
        return ["SKU", "Name", "Category", "Qty", "Price", "Actions"];
      case "technicians":
        return ["ID", "Name", "Phone", "Specialization", "Status", "Jobs", "Actions"];
      default:
        return [];
    }
  };

  const renderTableRow = (record: any) => {
    switch (activeTable) {
      case "customers":
        return (
          <>
            <TableCell className="font-mono text-xs">{record.id.slice(0, 8)}</TableCell>
            <TableCell className="font-medium">{record.name}</TableCell>
            <TableCell>{record.phone}</TableCell>
            <TableCell>{record.email || "-"}</TableCell>
            <TableCell>
              <Badge variant={record.status === "Active" ? "default" : "secondary"}>
                {record.status}
              </Badge>
            </TableCell>
          </>
        );
      case "jobs":
        return (
          <>
            <TableCell className="font-mono text-xs">{record.id.slice(0, 8)}</TableCell>
            <TableCell>{record.customerId.slice(0, 8)}</TableCell>
            <TableCell>{record.vehicleId.slice(0, 8)}</TableCell>
            <TableCell>
              <Badge className={
                record.status === "Job Done" ? "bg-green-500" :
                record.status === "Work In Progress" ? "bg-amber-500" :
                "bg-blue-500"
              }>
                {record.status}
              </Badge>
            </TableCell>
            <TableCell>{record.progress || 0}%</TableCell>
            <TableCell className="text-xs">{new Date(record.checkInDate).toLocaleDateString()}</TableCell>
          </>
        );
      case "invoices":
        return (
          <>
            <TableCell className="font-mono">{record.invoiceNumber}</TableCell>
            <TableCell className="font-bold">PKR {record.amount.toLocaleString()}</TableCell>
            <TableCell>
              <Badge variant={record.status === "Paid" ? "default" : "secondary"}>
                {record.status}
              </Badge>
            </TableCell>
            <TableCell>{record.taxAmount || 0}</TableCell>
            <TableCell className="text-xs">{new Date(record.createdAt).toLocaleDateString()}</TableCell>
          </>
        );
      case "inventory":
        return (
          <>
            <TableCell className="font-mono text-xs">{record.sku}</TableCell>
            <TableCell className="font-medium">{record.name}</TableCell>
            <TableCell>
              <Badge variant="outline">{record.category}</Badge>
            </TableCell>
            <TableCell className={record.quantity <= record.minQuantity ? "text-red-500 font-bold" : ""}>
              {record.quantity}
            </TableCell>
            <TableCell>PKR {record.unitPrice.toLocaleString()}</TableCell>
          </>
        );
      case "technicians":
        return (
          <>
            <TableCell className="font-mono text-xs">{record.id.slice(0, 8)}</TableCell>
            <TableCell className="font-medium">{record.name}</TableCell>
            <TableCell>{record.phone}</TableCell>
            <TableCell>{record.specialization || "General"}</TableCell>
            <TableCell>
              <Badge variant={record.status === "Available" ? "default" : "secondary"}>
                {record.status}
              </Badge>
            </TableCell>
            <TableCell>{record.jobsCompleted}</TableCell>
          </>
        );
      default:
        return null;
    }
  };

  const handleAdd = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    const data: any = {};
    formData.forEach((value, key) => {
      if (value) data[key] = value;
    });

    switch (activeTable) {
      case "customers":
        createCustomerMutation.mutate(data);
        break;
      case "inventory":
        data.quantity = parseInt(data.quantity) || 0;
        data.minQuantity = parseInt(data.minQuantity) || 5;
        data.unitPrice = parseInt(data.unitPrice) || 0;
        createInventoryMutation.mutate(data);
        break;
      case "technicians":
        createTechnicianMutation.mutate(data);
        break;
    }
  };

  const handleEdit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    const data: any = {};
    formData.forEach((value, key) => {
      if (value) data[key] = value;
    });

    switch (activeTable) {
      case "invoices":
        updateInvoiceMutation.mutate({ id: selectedRecord.id, data });
        break;
      case "jobs":
        updateJobMutation.mutate({ id: selectedRecord.id, data });
        break;
      case "customers":
        updateCustomerMutation.mutate({ id: selectedRecord.id, data });
        break;
    }
  };

  const filteredData = getTableData().filter((record: any) => {
    if (!searchQuery) return true;
    const searchLower = searchQuery.toLowerCase();
    return Object.values(record).some(
      (val) => val && String(val).toLowerCase().includes(searchLower)
    );
  });

  return (
    <div className="space-y-6 animate-in fade-in duration-500">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h1 className="text-3xl font-display font-bold flex items-center gap-3">
            <Database className="h-8 w-8 text-primary" />
            Content Management System
          </h1>
          <p className="text-muted-foreground">Manage your database records</p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" size="sm" onClick={() => queryClient.invalidateQueries()}>
            <RefreshCw className="h-4 w-4 mr-1" /> Refresh
          </Button>
          <Button variant="outline" size="sm">
            <Download className="h-4 w-4 mr-1" /> Export
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-5 gap-3">
        {tables.map((table) => (
          <Card
            key={table.id}
            className={`cursor-pointer transition-all ${
              activeTable === table.id ? "border-primary bg-primary/5" : "hover:border-primary/50"
            }`}
            onClick={() => setActiveTable(table.id)}
          >
            <CardContent className="p-4 flex items-center gap-3">
              <table.icon className={`h-5 w-5 ${activeTable === table.id ? "text-primary" : "text-muted-foreground"}`} />
              <div>
                <p className="font-medium text-sm">{table.label}</p>
                <p className="text-xs text-muted-foreground">{table.count} records</p>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      <Card>
        <CardHeader className="pb-4">
          <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
            <CardTitle className="text-lg capitalize">{activeTable} Table</CardTitle>
            <div className="flex gap-2 w-full md:w-auto">
              <div className="relative flex-1 md:w-64">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input
                  placeholder="Search records..."
                  className="pl-9"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                />
              </div>
              <Dialog open={addDialogOpen} onOpenChange={setAddDialogOpen}>
                <DialogTrigger asChild>
                  <Button size="sm" className="gap-1">
                    <Plus className="h-4 w-4" /> Add
                  </Button>
                </DialogTrigger>
                <DialogContent>
                  <DialogHeader>
                    <DialogTitle>Add New {activeTable.slice(0, -1)}</DialogTitle>
                  </DialogHeader>
                  <form onSubmit={handleAdd} className="space-y-4">
                    {activeTable === "customers" && (
                      <>
                        <div className="space-y-2">
                          <Label>Name</Label>
                          <Input name="name" required />
                        </div>
                        <div className="space-y-2">
                          <Label>Phone</Label>
                          <Input name="phone" required />
                        </div>
                        <div className="space-y-2">
                          <Label>Email</Label>
                          <Input name="email" type="email" />
                        </div>
                        <div className="space-y-2">
                          <Label>Username (for portal login)</Label>
                          <Input name="username" />
                        </div>
                        <div className="space-y-2">
                          <Label>Password</Label>
                          <Input name="password" type="password" />
                        </div>
                      </>
                    )}
                    {activeTable === "inventory" && (
                      <>
                        <div className="grid grid-cols-2 gap-4">
                          <div className="space-y-2">
                            <Label>Name</Label>
                            <Input name="name" required />
                          </div>
                          <div className="space-y-2">
                            <Label>SKU</Label>
                            <Input name="sku" required />
                          </div>
                        </div>
                        <div className="grid grid-cols-2 gap-4">
                          <div className="space-y-2">
                            <Label>Category</Label>
                            <Select name="category">
                              <SelectTrigger><SelectValue placeholder="Select" /></SelectTrigger>
                              <SelectContent>
                                <SelectItem value="Parts">Parts</SelectItem>
                                <SelectItem value="Fluids">Fluids</SelectItem>
                                <SelectItem value="Filters">Filters</SelectItem>
                                <SelectItem value="Electrical">Electrical</SelectItem>
                                <SelectItem value="Consumables">Consumables</SelectItem>
                              </SelectContent>
                            </Select>
                          </div>
                          <div className="space-y-2">
                            <Label>Unit Price (PKR)</Label>
                            <Input name="unitPrice" type="number" required />
                          </div>
                        </div>
                        <div className="grid grid-cols-2 gap-4">
                          <div className="space-y-2">
                            <Label>Quantity</Label>
                            <Input name="quantity" type="number" defaultValue="0" />
                          </div>
                          <div className="space-y-2">
                            <Label>Min Stock</Label>
                            <Input name="minQuantity" type="number" defaultValue="5" />
                          </div>
                        </div>
                        <div className="space-y-2">
                          <Label>Supplier</Label>
                          <Input name="supplier" />
                        </div>
                      </>
                    )}
                    {activeTable === "technicians" && (
                      <>
                        <div className="space-y-2">
                          <Label>Name</Label>
                          <Input name="name" required />
                        </div>
                        <div className="space-y-2">
                          <Label>Phone</Label>
                          <Input name="phone" required />
                        </div>
                        <div className="space-y-2">
                          <Label>Specialization</Label>
                          <Select name="specialization">
                            <SelectTrigger><SelectValue placeholder="Select" /></SelectTrigger>
                            <SelectContent>
                              <SelectItem value="General">General Mechanic</SelectItem>
                              <SelectItem value="Engine">Engine Specialist</SelectItem>
                              <SelectItem value="Electrical">Electrical Systems</SelectItem>
                              <SelectItem value="Hybrid">Hybrid/EV Specialist</SelectItem>
                              <SelectItem value="Body">Body Work</SelectItem>
                              <SelectItem value="AC">AC & Cooling</SelectItem>
                            </SelectContent>
                          </Select>
                        </div>
                      </>
                    )}
                    <DialogFooter>
                      <Button type="submit">Create</Button>
                    </DialogFooter>
                  </form>
                </DialogContent>
              </Dialog>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <ScrollArea className="h-[500px]">
            <Table>
              <TableHeader>
                <TableRow>
                  {getTableColumns().map((col) => (
                    <TableHead key={col}>{col}</TableHead>
                  ))}
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredData.map((record: any) => (
                  <TableRow key={record.id} className="hover:bg-secondary/20">
                    {renderTableRow(record)}
                    <TableCell>
                      <div className="flex gap-1">
                        <Button
                          variant="ghost"
                          size="icon"
                          className="h-8 w-8"
                          onClick={() => {
                            setSelectedRecord(record);
                            setViewDialogOpen(true);
                          }}
                        >
                          <Eye className="h-4 w-4" />
                        </Button>
                        <Button
                          variant="ghost"
                          size="icon"
                          className="h-8 w-8"
                          onClick={() => {
                            setSelectedRecord(record);
                            setEditDialogOpen(true);
                          }}
                        >
                          <Pencil className="h-4 w-4" />
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </ScrollArea>
          <div className="flex justify-between items-center pt-4 border-t mt-4">
            <p className="text-sm text-muted-foreground">
              Showing {filteredData.length} of {getTableData().length} records
            </p>
          </div>
        </CardContent>
      </Card>

      <Dialog open={viewDialogOpen} onOpenChange={setViewDialogOpen}>
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle>Record Details</DialogTitle>
          </DialogHeader>
          {selectedRecord && (
            <ScrollArea className="max-h-[400px]">
              <div className="space-y-3">
                {Object.entries(selectedRecord).map(([key, value]) => (
                  <div key={key} className="flex justify-between py-2 border-b">
                    <span className="font-medium text-sm capitalize">{key.replace(/([A-Z])/g, ' $1')}</span>
                    <span className="text-sm text-muted-foreground max-w-[200px] truncate">
                      {typeof value === 'object' ? JSON.stringify(value) : String(value ?? '-')}
                    </span>
                  </div>
                ))}
              </div>
            </ScrollArea>
          )}
        </DialogContent>
      </Dialog>

      <Dialog open={editDialogOpen} onOpenChange={setEditDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Edit Record</DialogTitle>
          </DialogHeader>
          {selectedRecord && (
            <form onSubmit={handleEdit} className="space-y-4">
              {activeTable === "customers" && (
                <>
                  <div className="space-y-2">
                    <Label>Name</Label>
                    <Input name="name" defaultValue={selectedRecord.name} />
                  </div>
                  <div className="space-y-2">
                    <Label>Phone</Label>
                    <Input name="phone" defaultValue={selectedRecord.phone} />
                  </div>
                  <div className="space-y-2">
                    <Label>Status</Label>
                    <Select name="status" defaultValue={selectedRecord.status}>
                      <SelectTrigger><SelectValue /></SelectTrigger>
                      <SelectContent>
                        <SelectItem value="Active">Active</SelectItem>
                        <SelectItem value="Inactive">Inactive</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </>
              )}
              {activeTable === "invoices" && (
                <>
                  <div className="space-y-2">
                    <Label>Status</Label>
                    <Select name="status" defaultValue={selectedRecord.status}>
                      <SelectTrigger><SelectValue /></SelectTrigger>
                      <SelectContent>
                        <SelectItem value="Unpaid">Unpaid</SelectItem>
                        <SelectItem value="Paid">Paid</SelectItem>
                        <SelectItem value="Overdue">Overdue</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </>
              )}
              {activeTable === "jobs" && (
                <>
                  <div className="space-y-2">
                    <Label>Status</Label>
                    <Select name="status" defaultValue={selectedRecord.status}>
                      <SelectTrigger><SelectValue /></SelectTrigger>
                      <SelectContent>
                        <SelectItem value="Checked In">Checked In</SelectItem>
                        <SelectItem value="Initial Inspection">Initial Inspection</SelectItem>
                        <SelectItem value="Work In Progress">Work In Progress</SelectItem>
                        <SelectItem value="Quality Check">Quality Check</SelectItem>
                        <SelectItem value="Job Done">Job Done</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-2">
                    <Label>Notes</Label>
                    <Textarea name="notes" defaultValue={selectedRecord.notes || ''} />
                  </div>
                </>
              )}
              <DialogFooter>
                <Button type="submit">Save Changes</Button>
              </DialogFooter>
            </form>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}

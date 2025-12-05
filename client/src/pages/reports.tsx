import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useQuery } from "@tanstack/react-query";
import { api } from "@/lib/api";
import { 
  TrendingUp, 
  DollarSign, 
  Users, 
  Wrench, 
  Car, 
  FileText, 
  Download,
  Calendar,
  BarChart3,
  PieChart
} from "lucide-react";

export default function ReportsPage() {
  const { data: stats } = useQuery({
    queryKey: ["dashboard-stats"],
    queryFn: api.dashboard.getStats,
  });

  const { data: customers = [] } = useQuery({
    queryKey: ["customers"],
    queryFn: api.customers.getAll,
  });

  const { data: jobs = [] } = useQuery({
    queryKey: ["jobs"],
    queryFn: api.jobs.getAll,
  });

  const { data: invoices = [] } = useQuery({
    queryKey: ["invoices"],
    queryFn: api.invoices.getAll,
  });

  const { data: technicians = [] } = useQuery({
    queryKey: ["technicians"],
    queryFn: api.technicians.getAll,
  });

  const completedJobs = jobs.filter(j => j.status === "Job Done").length;
  const paidInvoices = invoices.filter(i => i.status === "Paid");
  const unpaidInvoices = invoices.filter(i => i.status === "Unpaid");

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h1 className="text-3xl font-display font-bold">Reports & Analytics</h1>
          <p className="text-muted-foreground">Business insights and performance metrics</p>
        </div>
        <Button variant="outline" className="gap-2">
          <Download className="h-4 w-4" /> Export Report
        </Button>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card className="bg-gradient-to-br from-green-500/10 to-card border-green-500/20">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Total Revenue</p>
                <h3 className="text-2xl font-bold mt-1">
                  PKR {((stats?.totalRevenue || 0) / 1000).toFixed(1)}K
                </h3>
              </div>
              <div className="p-3 rounded-full bg-green-500/20">
                <DollarSign className="h-6 w-6 text-green-500" />
              </div>
            </div>
            <p className="text-xs text-green-500 mt-2">All time earnings</p>
          </CardContent>
        </Card>

        <Card className="bg-gradient-to-br from-blue-500/10 to-card border-blue-500/20">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Monthly Revenue</p>
                <h3 className="text-2xl font-bold mt-1">
                  PKR {((stats?.monthlyRevenue || 0) / 1000).toFixed(1)}K
                </h3>
              </div>
              <div className="p-3 rounded-full bg-blue-500/20">
                <TrendingUp className="h-6 w-6 text-blue-500" />
              </div>
            </div>
            <p className="text-xs text-blue-500 mt-2">This month</p>
          </CardContent>
        </Card>

        <Card className="bg-gradient-to-br from-purple-500/10 to-card border-purple-500/20">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Total Customers</p>
                <h3 className="text-2xl font-bold mt-1">{customers.length}</h3>
              </div>
              <div className="p-3 rounded-full bg-purple-500/20">
                <Users className="h-6 w-6 text-purple-500" />
              </div>
            </div>
            <p className="text-xs text-purple-500 mt-2">Registered clients</p>
          </CardContent>
        </Card>

        <Card className="bg-gradient-to-br from-amber-500/10 to-card border-amber-500/20">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Jobs Completed</p>
                <h3 className="text-2xl font-bold mt-1">{completedJobs}</h3>
              </div>
              <div className="p-3 rounded-full bg-amber-500/20">
                <Wrench className="h-6 w-6 text-amber-500" />
              </div>
            </div>
            <p className="text-xs text-amber-500 mt-2">Total services done</p>
          </CardContent>
        </Card>
      </div>

      <Tabs defaultValue="financial" className="w-full">
        <TabsList className="mb-4">
          <TabsTrigger value="financial" className="gap-2">
            <DollarSign className="h-4 w-4" /> Financial
          </TabsTrigger>
          <TabsTrigger value="technicians" className="gap-2">
            <Wrench className="h-4 w-4" /> Technicians
          </TabsTrigger>
          <TabsTrigger value="customers" className="gap-2">
            <Users className="h-4 w-4" /> Customers
          </TabsTrigger>
        </TabsList>

        <TabsContent value="financial" className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <Card>
              <CardHeader>
                <CardTitle className="text-lg flex items-center gap-2">
                  <FileText className="h-5 w-5" /> Invoice Summary
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div className="flex justify-between items-center p-3 bg-secondary/20 rounded-lg">
                    <span>Total Invoices</span>
                    <Badge variant="secondary">{invoices.length}</Badge>
                  </div>
                  <div className="flex justify-between items-center p-3 bg-green-500/10 rounded-lg">
                    <span className="text-green-500">Paid</span>
                    <Badge className="bg-green-500">{paidInvoices.length}</Badge>
                  </div>
                  <div className="flex justify-between items-center p-3 bg-amber-500/10 rounded-lg">
                    <span className="text-amber-500">Unpaid</span>
                    <Badge className="bg-amber-500">{unpaidInvoices.length}</Badge>
                  </div>
                  <div className="border-t pt-4 mt-4">
                    <div className="flex justify-between items-center">
                      <span className="text-muted-foreground">Pending Amount</span>
                      <span className="font-bold text-lg">
                        PKR {unpaidInvoices.reduce((sum, inv) => sum + inv.amount, 0).toLocaleString()}
                      </span>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="text-lg flex items-center gap-2">
                  <BarChart3 className="h-5 w-5" /> Recent Transactions
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {invoices.slice(0, 5).map(invoice => (
                    <div key={invoice.id} className="flex justify-between items-center p-3 border rounded-lg">
                      <div>
                        <p className="font-medium text-sm">{invoice.invoiceNumber}</p>
                        <p className="text-xs text-muted-foreground">
                          {new Date(invoice.createdAt).toLocaleDateString()}
                        </p>
                      </div>
                      <div className="text-right">
                        <p className="font-bold">PKR {invoice.amount.toLocaleString()}</p>
                        <Badge variant={invoice.status === "Paid" ? "default" : "secondary"} className="text-[10px]">
                          {invoice.status}
                        </Badge>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="technicians" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Technician Performance</CardTitle>
            </CardHeader>
            <CardContent>
              {technicians.length === 0 ? (
                <p className="text-center py-8 text-muted-foreground">No technicians added yet</p>
              ) : (
                <div className="space-y-4">
                  {technicians.map(tech => (
                    <div key={tech.id} className="flex items-center justify-between p-4 border rounded-lg">
                      <div className="flex items-center gap-4">
                        <div className="h-10 w-10 rounded-full bg-primary/10 flex items-center justify-center font-bold">
                          {tech.name.charAt(0)}
                        </div>
                        <div>
                          <p className="font-medium">{tech.name}</p>
                          <p className="text-xs text-muted-foreground">{tech.specialization || "General"}</p>
                        </div>
                      </div>
                      <div className="text-right">
                        <p className="font-bold text-lg">{tech.jobsCompleted}</p>
                        <p className="text-xs text-muted-foreground">Jobs Completed</p>
                      </div>
                      <Badge variant={tech.status === "Available" ? "default" : "secondary"}>
                        {tech.status}
                      </Badge>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="customers" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Customer Analytics</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
                <div className="p-4 bg-secondary/20 rounded-lg text-center">
                  <p className="text-3xl font-bold">{customers.length}</p>
                  <p className="text-sm text-muted-foreground">Total Customers</p>
                </div>
                <div className="p-4 bg-secondary/20 rounded-lg text-center">
                  <p className="text-3xl font-bold">{customers.filter(c => c.status === "Active").length}</p>
                  <p className="text-sm text-muted-foreground">Active</p>
                </div>
                <div className="p-4 bg-secondary/20 rounded-lg text-center">
                  <p className="text-3xl font-bold">
                    {jobs.length > 0 && customers.length > 0 
                      ? (jobs.length / customers.length).toFixed(1) 
                      : 0}
                  </p>
                  <p className="text-sm text-muted-foreground">Avg Jobs/Customer</p>
                </div>
              </div>
              
              <h4 className="font-medium mb-3">Recent Customers</h4>
              <div className="space-y-2">
                {customers.slice(0, 5).map(customer => (
                  <div key={customer.id} className="flex items-center justify-between p-3 border rounded-lg">
                    <div className="flex items-center gap-3">
                      <div className="h-8 w-8 rounded-full bg-primary/10 flex items-center justify-center text-sm font-bold">
                        {customer.name.charAt(0)}
                      </div>
                      <div>
                        <p className="font-medium text-sm">{customer.name}</p>
                        <p className="text-xs text-muted-foreground">{customer.phone}</p>
                      </div>
                    </div>
                    <Badge variant={customer.status === "Active" ? "default" : "secondary"}>
                      {customer.status}
                    </Badge>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}

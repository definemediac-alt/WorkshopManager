import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Activity, Wrench, CheckCircle, Clock, AlertTriangle } from "lucide-react";
import { Link } from "wouter";
import { customers } from "@/lib/mock-data";

export default function Dashboard() {
  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h1 className="text-3xl font-display font-bold text-foreground">Workshop Overview</h1>
          <p className="text-muted-foreground">Welcome back, Manager. Here's what's happening today.</p>
        </div>
        <div className="flex gap-2">
          <Link href="/inspections">
            <button className="bg-primary text-primary-foreground px-4 py-2 rounded-md font-medium hover:bg-primary/90 transition-colors shadow-lg shadow-primary/20">
              New Inspection
            </button>
          </Link>
        </div>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { label: "Active Jobs", value: "12", icon: Wrench, color: "text-blue-400", border: "border-blue-500/20" },
          { label: "Completed", value: "8", icon: CheckCircle, color: "text-green-400", border: "border-green-500/20" },
          { label: "Pending", value: "5", icon: Clock, color: "text-amber-400", border: "border-amber-500/20" },
          { label: "Critical Issues", value: "3", icon: AlertTriangle, color: "text-red-400", border: "border-red-500/20" },
        ].map((stat, i) => (
          <Card key={i} className={`bg-card/50 backdrop-blur border ${stat.border}`}>
            <CardContent className="p-6 flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground font-medium">{stat.label}</p>
                <h3 className="text-3xl font-display font-bold mt-1">{stat.value}</h3>
              </div>
              <div className={`p-3 rounded-full bg-secondary/50 ${stat.color}`}>
                <stat.icon className="h-6 w-6" />
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Recent Activity */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <Card className="border-border/50 bg-card/30">
          <CardHeader>
            <CardTitle className="font-display tracking-wide flex items-center gap-2">
              <Activity className="h-5 w-5 text-primary" />
              Recent Customers
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {customers.slice(0, 5).map((customer) => (
                <div key={customer.id} className="flex items-center justify-between p-3 hover:bg-secondary/30 rounded-lg transition-colors border border-transparent hover:border-border/50">
                  <div className="flex items-center gap-3">
                    <div className="h-10 w-10 rounded-full bg-secondary flex items-center justify-center font-bold font-display text-primary">
                      {customer.name.charAt(0)}
                    </div>
                    <div>
                      <p className="font-medium">{customer.name}</p>
                      <p className="text-xs text-muted-foreground">{customer.vehicle} • {customer.plate}</p>
                    </div>
                  </div>
                  <div className={`px-2 py-1 rounded text-xs font-medium ${
                    customer.status === "Active" ? "bg-blue-500/10 text-blue-400" :
                    customer.status === "Completed" ? "bg-green-500/10 text-green-400" :
                    "bg-amber-500/10 text-amber-400"
                  }`}>
                    {customer.status}
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        <Card className="border-border/50 bg-card/30">
          <CardHeader>
            <CardTitle className="font-display tracking-wide flex items-center gap-2">
              <Clock className="h-5 w-5 text-accent" />
              Upcoming Reminders
            </CardTitle>
          </CardHeader>
          <CardContent>
             <div className="space-y-4">
                {[
                  { vehicle: "Toyota Corolla (ABC-123)", task: "Oil Change Due", date: "Tomorrow" },
                  { vehicle: "Honda Civic (XYZ-789)", task: "Brake Inspection", date: "Dec 05" },
                  { vehicle: "Suzuki Swift (LEA-456)", task: "General Service", date: "Dec 08" },
                ].map((item, i) => (
                  <div key={i} className="flex items-start gap-3 p-3 border-l-2 border-accent bg-accent/5 rounded-r-lg">
                    <div className="flex-1">
                      <p className="font-medium text-sm">{item.task}</p>
                      <p className="text-xs text-muted-foreground">{item.vehicle}</p>
                    </div>
                    <span className="text-xs font-medium bg-background/50 px-2 py-1 rounded text-accent">
                      {item.date}
                    </span>
                  </div>
                ))}
             </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

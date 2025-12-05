import { Switch, Route } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import NotFound from "@/pages/not-found";
import Layout from "@/components/layout";
import Dashboard from "@/pages/dashboard";
import Inspection from "@/pages/inspection";
import Quotation from "@/pages/quotation";
import Invoices from "@/pages/invoices";
import Customers from "@/pages/customers";
import Sticker from "@/pages/sticker";
import Login from "@/pages/login";
import CustomerPortal from "@/pages/customer-portal";
import InventoryPage from "@/pages/inventory";
import ServiceTimelinePage from "@/pages/service-timeline";
import ReportsPage from "@/pages/reports";
import TechniciansPage from "@/pages/technicians";
import CMSPage from "@/pages/cms";
import RemindersPage from "@/pages/reminders";
import InquiriesPage from "@/pages/inquiries";
import LoyaltyPage from "@/pages/loyalty";
import CareTipsPage from "@/pages/care-tips";
import PublicVerify from "@/pages/public-verify";

function AdminRoutes() {
  return (
    <Layout>
      <Switch>
        <Route path="/" component={Dashboard} />
        <Route path="/inspections" component={Inspection} />
        <Route path="/quotations" component={Quotation} />
        <Route path="/invoices" component={Invoices} />
        <Route path="/customers" component={Customers} />
        <Route path="/sticker" component={Sticker} />
        <Route path="/inventory" component={InventoryPage} />
        <Route path="/service-timeline" component={ServiceTimelinePage} />
        <Route path="/reports" component={ReportsPage} />
        <Route path="/technicians" component={TechniciansPage} />
        <Route path="/cms" component={CMSPage} />
        <Route path="/reminders" component={RemindersPage} />
        <Route path="/inquiries" component={InquiriesPage} />
        <Route path="/loyalty" component={LoyaltyPage} />
        <Route path="/care-tips" component={CareTipsPage} />
        {/* Default catch-all within admin layout */}
        <Route component={NotFound} />
      </Switch>
    </Layout>
  );
}

function Router() {
  return (
    <Switch>
      {/* Public / Auth Routes */}
      <Route path="/login" component={Login} />
      
      {/* Public Vehicle Verification (QR Code Access - No Auth Required) */}
      <Route path="/verify/:qrToken" component={PublicVerify} />
      <Route path="/verify/:qrToken/:vehicleId" component={PublicVerify} />
      
      {/* Customer Portal Route (No Sidebar Layout) */}
      <Route path="/customer/portal" component={CustomerPortal} />

      {/* Admin Routes (Catch-all for everything else) */}
      <Route component={AdminRoutes} />
    </Switch>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <Toaster />
      <Router />
    </QueryClientProvider>
  );
}

export default App;

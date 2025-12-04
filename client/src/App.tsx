import { Switch, Route } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import NotFound from "@/pages/not-found";
import Layout from "@/components/layout";
import Dashboard from "@/pages/dashboard";
import Inspection from "@/pages/inspection";
import Quotation from "@/pages/quotation";
import Customers from "@/pages/customers";
import Sticker from "@/pages/sticker";

function Router() {
  return (
    <Layout>
      <Switch>
        <Route path="/" component={Dashboard} />
        <Route path="/inspections" component={Inspection} />
        <Route path="/quotations" component={Quotation} />
        <Route path="/customers" component={Customers} />
        <Route path="/sticker" component={Sticker} />
        <Route component={NotFound} />
      </Switch>
    </Layout>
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

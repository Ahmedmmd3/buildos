import React from "react";
import { Switch, Route, Router as WouterRouter, Redirect } from "wouter";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";

import { I18nProvider } from "@/lib/i18n";
import { AuthProvider, useAuth } from "@/lib/auth";
import { AppLayout } from "@/components/layout/AppLayout";

import Landing from "@/pages/landing";
import Login from "@/pages/login";
import Dashboard from "@/pages/dashboard";
import Projects from "@/pages/projects";
import Services from "@/pages/services";
import Store from "@/pages/store";
import Orders from "@/pages/orders";
import Suppliers from "@/pages/suppliers";
import Contracts from "@/pages/contracts";
import Invoices from "@/pages/invoices";
import NotFound from "@/pages/not-found";

const queryClient = new QueryClient();

function ProtectedRoute({ component: Component }: { component: React.ComponentType }) {
  const { isAuthenticated } = useAuth();
  if (!isAuthenticated) return <Redirect to="/login" />;
  return (
    <AppLayout>
      <Component />
    </AppLayout>
  );
}

function Router() {
  return (
    <Switch>
      <Route path="/" component={Landing} />
      <Route path="/login" component={Login} />
      
      <Route path="/app">
        <ProtectedRoute component={Dashboard} />
      </Route>
      <Route path="/app/projects">
        <ProtectedRoute component={Projects} />
      </Route>
      <Route path="/app/services">
        <ProtectedRoute component={Services} />
      </Route>
      <Route path="/app/store">
        <ProtectedRoute component={Store} />
      </Route>
      <Route path="/app/orders">
        <ProtectedRoute component={Orders} />
      </Route>
      <Route path="/app/suppliers">
        <ProtectedRoute component={Suppliers} />
      </Route>
      <Route path="/app/contracts">
        <ProtectedRoute component={Contracts} />
      </Route>
      <Route path="/app/invoices">
        <ProtectedRoute component={Invoices} />
      </Route>
      
      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <I18nProvider>
        <AuthProvider>
          <TooltipProvider>
            <WouterRouter base={import.meta.env.BASE_URL.replace(/\/$/, "")}>
              <Router />
            </WouterRouter>
            <Toaster />
          </TooltipProvider>
        </AuthProvider>
      </I18nProvider>
    </QueryClientProvider>
  );
}

export default App;

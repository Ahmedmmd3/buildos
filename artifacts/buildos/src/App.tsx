import React from "react";
import { Switch, Route, Router as WouterRouter, Redirect } from "wouter";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";

import { I18nProvider } from "@/lib/i18n";
import { AuthProvider, useAuth } from "@/lib/auth";
import { CartProvider } from "@/lib/cart";
import { canAccess, type AppRoute } from "@/lib/permissions";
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
import Blueprints from "@/pages/blueprints";
import UsersPage from "@/pages/users";
import Privacy from "@/pages/privacy";
import NotFound from "@/pages/not-found";

const queryClient = new QueryClient();

function ProtectedRoute({ component: Component, route }: { component: React.ComponentType; route: AppRoute }) {
  const { isAuthenticated, role } = useAuth();
  if (!isAuthenticated) return <Redirect to="/login" />;
  if (!canAccess(role, route)) return <Redirect to="/app" />;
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
      <Route path="/privacy" component={Privacy} />
      
      <Route path="/app">
        <ProtectedRoute component={Dashboard} route="/app" />
      </Route>
      <Route path="/app/projects">
        <ProtectedRoute component={Projects} route="/app/projects" />
      </Route>
      <Route path="/app/services">
        <ProtectedRoute component={Services} route="/app/services" />
      </Route>
      <Route path="/app/store">
        <ProtectedRoute component={Store} route="/app/store" />
      </Route>
      <Route path="/app/orders">
        <ProtectedRoute component={Orders} route="/app/orders" />
      </Route>
      <Route path="/app/suppliers">
        <ProtectedRoute component={Suppliers} route="/app/suppliers" />
      </Route>
      <Route path="/app/contracts">
        <ProtectedRoute component={Contracts} route="/app/contracts" />
      </Route>
      <Route path="/app/invoices">
        <ProtectedRoute component={Invoices} route="/app/invoices" />
      </Route>
      <Route path="/app/blueprints">
        <ProtectedRoute component={Blueprints} route="/app/blueprints" />
      </Route>
      <Route path="/app/users">
        <ProtectedRoute component={UsersPage} route="/app/users" />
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
          <CartProvider>
          <TooltipProvider>
            <WouterRouter base={import.meta.env.BASE_URL.replace(/\/$/, "")}>
              <Router />
            </WouterRouter>
            <Toaster />
          </TooltipProvider>
          </CartProvider>
        </AuthProvider>
      </I18nProvider>
    </QueryClientProvider>
  );
}

export default App;

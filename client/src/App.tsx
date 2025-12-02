import { Switch, Route } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { ThemeProvider } from "@/components/theme-provider";
import { SidebarProvider, SidebarTrigger } from "@/components/ui/sidebar";
import { AppSidebar } from "@/components/dashboard/app-sidebar";
import { ThemeToggle } from "@/components/theme-toggle";
import { useAuth } from "@/hooks/useAuth";

import NotFound from "@/pages/not-found";
import Landing from "@/pages/landing";
import Dashboard from "@/pages/dashboard";
import QrCodesPage from "@/pages/qr-codes";
import ItemsPage from "@/pages/items";
import MessagesPage from "@/pages/messages";
import AnalyticsPage from "@/pages/analytics";
import SettingsPage from "@/pages/settings";
import ShopPage from "@/pages/shop";
import DeliveriesPage from "@/pages/deliveries";
import ScanPage from "@/pages/scan";

function AuthenticatedLayout({ children }: { children: React.ReactNode }) {
  const style = {
    "--sidebar-width": "16rem",
    "--sidebar-width-icon": "3rem",
  };

  return (
    <SidebarProvider style={style as React.CSSProperties}>
      <div className="flex min-h-screen w-full">
        <AppSidebar />
        <div className="flex flex-col flex-1">
          <header className="flex items-center justify-between gap-4 p-4 border-b bg-background/80 backdrop-blur-lg sticky top-0 z-10">
            <SidebarTrigger data-testid="button-sidebar-toggle" />
            <ThemeToggle />
          </header>
          <main className="flex-1 overflow-auto">
            {children}
          </main>
        </div>
      </div>
    </SidebarProvider>
  );
}

function Router() {
  const { isAuthenticated, isLoading } = useAuth();

  return (
    <Switch>
      <Route path="/q/:code" component={ScanPage} />
      
      {isLoading || !isAuthenticated ? (
        <Route path="/" component={Landing} />
      ) : (
        <>
          <Route path="/">
            <AuthenticatedLayout>
              <Dashboard />
            </AuthenticatedLayout>
          </Route>
          <Route path="/dashboard">
            <AuthenticatedLayout>
              <Dashboard />
            </AuthenticatedLayout>
          </Route>
          <Route path="/qr-codes">
            <AuthenticatedLayout>
              <QrCodesPage />
            </AuthenticatedLayout>
          </Route>
          <Route path="/items">
            <AuthenticatedLayout>
              <ItemsPage />
            </AuthenticatedLayout>
          </Route>
          <Route path="/messages">
            <AuthenticatedLayout>
              <MessagesPage />
            </AuthenticatedLayout>
          </Route>
          <Route path="/deliveries">
            <AuthenticatedLayout>
              <DeliveriesPage />
            </AuthenticatedLayout>
          </Route>
          <Route path="/analytics">
            <AuthenticatedLayout>
              <AnalyticsPage />
            </AuthenticatedLayout>
          </Route>
          <Route path="/settings">
            <AuthenticatedLayout>
              <SettingsPage />
            </AuthenticatedLayout>
          </Route>
          <Route path="/shop">
            <AuthenticatedLayout>
              <ShopPage />
            </AuthenticatedLayout>
          </Route>
        </>
      )}
      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <ThemeProvider>
        <TooltipProvider>
          <Toaster />
          <Router />
        </TooltipProvider>
      </ThemeProvider>
    </QueryClientProvider>
  );
}

export default App;

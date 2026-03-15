import { Switch, Route, Router as WouterRouter } from "wouter";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { AuthProvider } from "@/hooks/use-auth";

import { LandingPage } from "@/pages/landing";
import { AboutPage } from "@/pages/about";
import { ContactPage } from "@/pages/contact";
import { TermsPage } from "@/pages/terms";
import { PrivacyPage } from "@/pages/privacy";
import { LoginPage } from "@/pages/login";
import { RegisterPage } from "@/pages/register";
import { VerifyOtpPage } from "@/pages/verify-otp";
import { CustomerDashboard } from "@/pages/customer-dashboard";
import { ProfessionalDashboard } from "@/pages/professional-dashboard";
import { AdminDashboard } from "@/pages/admin-dashboard";
import { BookingDetail } from "@/pages/booking-detail";
import NotFound from "@/pages/not-found";

const queryClient = new QueryClient();

function Router() {
  return (
    <Switch>
      <Route path="/" component={LandingPage} />
      <Route path="/about" component={AboutPage} />
      <Route path="/contact" component={ContactPage} />
      <Route path="/terms" component={TermsPage} />
      <Route path="/privacy" component={PrivacyPage} />
      <Route path="/login" component={LoginPage} />
      <Route path="/register" component={RegisterPage} />
      <Route path="/verify-otp" component={VerifyOtpPage} />
      <Route path="/dashboard/customer" component={CustomerDashboard} />
      <Route path="/dashboard/professional" component={ProfessionalDashboard} />
      <Route path="/dashboard/admin" component={AdminDashboard} />
      <Route path="/booking/:id" component={BookingDetail} />
      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <WouterRouter base={import.meta.env.BASE_URL.replace(/\/$/, "")}>
          <AuthProvider>
            <Router />
          </AuthProvider>
        </WouterRouter>
        <Toaster />
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;

import "./global.css";

import { Toaster } from "@/components/ui/toaster";
import { createRoot } from "react-dom/client";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import Layout from "./components/Layout";
import AdminLogin from './pages/AdminLogin';
import AdminPanel from './pages/AdminPanel';
import Index from "./pages/Index";
import AccountsPage from "./pages/AccountsPage";
import CalculatorsPage from "./pages/CalculatorsPage";
import GemsCalculatorPage from "./pages/GemsCalculatorPage";
import TroopsCalculatorPage from "./pages/TroopsCalculatorPage";
import SellersPage from "./pages/SellersPage";
import PublishPage from "./pages/PublishPage";
import ContactPage from "./pages/ContactPage";
import LoginPage from "./pages/LoginPage";
import LegalPage from "./pages/LegalPage";
import NotFound from "./pages/NotFound";

const queryClient = new QueryClient();

import { I18nProvider } from "./i18n/I18nProvider";

const App = () => (
  <I18nProvider>
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <Toaster />
        <Sonner />
        <BrowserRouter>
          <Layout>
            <Routes>
              <Route path="/" element={<Index />} />
              <Route path="/accounts" element={<AccountsPage />} />
              <Route path="/calculators" element={<CalculatorsPage />} />
              <Route path="/calculators/gems" element={<GemsCalculatorPage />} />
              <Route path="/calculators/troops" element={<TroopsCalculatorPage />} />
              <Route path="/sellers" element={<SellersPage />} />
              <Route path="/publish" element={<PublishPage />} />
              <Route path="/contact" element={<ContactPage />} />
              <Route path="/login" element={<LoginPage />} />
              <Route path="/about" element={<LegalPage page="about" />} />
              <Route path="/privacy" element={<LegalPage page="privacy" />} />
              <Route path="/terms" element={<LegalPage page="terms" />} />
              <Route path="/cookies" element={<LegalPage page="cookies" />} />
              <Route path="/gdpr" element={<LegalPage page="gdpr" />} />
              <Route path="/sitemap" element={<LegalPage page="sitemap" />} />
              {/* ADD ALL CUSTOM ROUTES ABOVE THE CATCH-ALL "*" ROUTE */}
              <Route path="/admin/login" element={<AdminLogin />} />
              <Route path="/admin" element={<AdminPanel />} />
              <Route path="*" element={<NotFound />} />
            </Routes>
          </Layout>
        </BrowserRouter>
      </TooltipProvider>
    </QueryClientProvider>
  </I18nProvider>
);

createRoot(document.getElementById("root")!).render(<App />);

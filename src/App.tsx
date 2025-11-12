import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { ThemeProvider } from "next-themes";
import { useEffect } from "react";
import { Login } from "./pages/Login";
import Signup from "./pages/Signup";
import { Home } from "./pages/Home";
import { Dashboard } from "./pages/Dashboard";
import CEODashboard from "./pages/CEODashboard";
import ProductCatalog from "./pages/ProductCatalog";
import { AdAnalytics } from "./pages/AdAnalytics";
import { SalesTarget } from "./pages/SalesTarget";
import { ConnectedApps } from "./pages/ConnectedApps";
import ProductRanking from "./pages/ProductRanking";
import { ProtectedRoute } from "./components/ProtectedRoute";
import { useAuthStore } from "./store/auth";
import { checkAuthToken } from "./lib/api";
import NotFound from "./pages/NotFound";
import Recommendations from "./pages/Recommendations";
import { InventoryRecommendations } from "./pages/InventoryRecommendations";
import { CampaignRecommendations } from "./pages/CampaignRecommendations";
import { PromotionRecommendations } from "./pages/PromotionRecommendations";
import { PricingRecommendations } from "./pages/PricingRecommendations";
import { Order5Days } from "./pages/Order5Days";
import { OrderSummary } from "./pages/OrderSummary";
import { useTokenValidation } from "./hooks/useTokenValidation";
import ResetPassword from "./pages/ResetPassword";

const queryClient = new QueryClient();

const App = () => {
  const { isAuthenticated, initializeFromCookies } = useAuthStore();

  // Initialize auth state from cookies on app start
  useEffect(() => {
    initializeFromCookies();
    checkAuthToken();
  }, [initializeFromCookies]);

  // Initialize token validation
  useTokenValidation();
  
  return (
    <QueryClientProvider client={queryClient}>
      <ThemeProvider
        attribute="class"
        defaultTheme="system"
        enableSystem
        disableTransitionOnChange
      >
        <TooltipProvider>
          <Toaster />
          <Sonner />
          <BrowserRouter>
          <Routes>
            <Route 
              path="/" 
              element={
                isAuthenticated ? (
                  <Navigate to="/home" replace />
                ) : (
                  <Navigate to="/login" replace />
                )
              } 
            />
            <Route 
              path="/home" 
              element={
                <ProtectedRoute>
                  <Home />
                </ProtectedRoute>
              } 
            />
            <Route 
              path="/login" 
              element={
                isAuthenticated ? (
                  <Navigate to="/home" replace />
                ) : (
                  <Login />
                )
              } 
            />
            <Route 
              path="/signup" 
              element={
                isAuthenticated ? (
                  <Navigate to="/home" replace />
                ) : (
                  <Signup />
                )
              } 
            />
            <Route 
              path="/dashboard" 
              element={
                <ProtectedRoute>
                  <Dashboard />
                </ProtectedRoute>
              } 
            />
            <Route 
              path="/ceo-dashboard" 
              element={
                <ProtectedRoute>
                  <CEODashboard />
                </ProtectedRoute>
              } 
            />
            <Route 
              path="/products" 
              element={
                <ProtectedRoute>
                  <ProductCatalog />
                </ProtectedRoute>
              } 
            />
            <Route 
              path="/product-ranking" 
              element={
                <ProtectedRoute>
                  <ProductRanking />
                </ProtectedRoute>
              } 
            />
            <Route 
              path="/ad-analytics" 
              element={
                <ProtectedRoute>
                  <AdAnalytics />
                </ProtectedRoute>
              } 
            />
            <Route 
              path="/sales-target" 
              element={
                <ProtectedRoute>
                  <SalesTarget />
                </ProtectedRoute>
              } 
            />
            <Route 
              path="/connected-apps" 
              element={
                <ProtectedRoute>
                  <ConnectedApps />
                </ProtectedRoute>
              } 
            />
            <Route 
              path="/recommendations" 
              element={
                <ProtectedRoute>
                  <Recommendations />
                </ProtectedRoute>
              } 
            />
            <Route 
              path="/inventory-recommendations" 
              element={
                <ProtectedRoute>
                  <InventoryRecommendations />
                </ProtectedRoute>
              } 
            />
            <Route 
              path="/campaign-recommendations" 
              element={
                <ProtectedRoute>
                  <CampaignRecommendations />
                </ProtectedRoute>
              } 
            />
            <Route 
              path="/promotion-recommendations" 
              element={
                <ProtectedRoute>
                  <PromotionRecommendations />
                </ProtectedRoute>
              } 
            />
            <Route 
              path="/pricing-recommendations" 
              element={
                <ProtectedRoute>
                  <PricingRecommendations />
                </ProtectedRoute>
              } 
            />
            <Route 
              path="/order-5days" 
              element={
                <ProtectedRoute>
                  <Order5Days />
                </ProtectedRoute>
              } 
            />
            <Route 
              path="/order-summary" 
              element={
                <ProtectedRoute>
                  <OrderSummary />
                </ProtectedRoute>
              } 
            />
            <Route 
              path="/reset-password" 
              element={<ResetPassword />} 
            />
            {/* ADD ALL CUSTOM ROUTES ABOVE THE CATCH-ALL "*" ROUTE */}
            <Route path="*" element={<NotFound />} />
          </Routes>
        </BrowserRouter>
        </TooltipProvider>
      </ThemeProvider>
    </QueryClientProvider>
  );
};

export default App;

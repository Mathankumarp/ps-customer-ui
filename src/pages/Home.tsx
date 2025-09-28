import { useState } from "react";
import { Header } from "@/components/layout/Header";
import { Sidebar } from "@/components/layout/Sidebar";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { 
  BarChart3, TrendingUp, Layers3,
  Package, 
  ArrowRight,
  Brain,
  Smartphone,
  Target
} from "lucide-react";
import { cn } from "@/lib/utils";
import { useNavigate } from "react-router-dom";

const quickActions = [
  {
    title: "Momentum Dashboard",
    description: "Track sales momentum and product performance metrics",
    route: "/dashboard",
    icon: <BarChart3 className="h-6 w-6" />,
    color: "from-profit-green to-profit-green/80"
  },
  {
    title: "CEO Dashboard",
    description: "Executive-level insights with comprehensive business metrics",
    route: "/ceo-dashboard",
    icon: <Layers3 className="h-5 w-5" />,
    gradient: "from-blue-500 to-purple-600",
    category: "Executive"
  },
  {
    title: "Ad Analytics Dashboard",
    description: "Analyze campaign performance and optimize your advertising spend",
    route: "/ad-analytics",
    icon: <TrendingUp className="h-6 w-6" />,
    color: "from-primary to-primary/80"
  },
  {
    title: "Product",
    description: "Manage your product catalog, inventory, and product information",
    route: "/products",
    icon: <Package className="h-6 w-6" />,
    color: "from-profit-purple to-profit-purple/80"
  },
  {
    title: "Sales Target Dashboard", 
    description: "Track and manage sales targets with comprehensive performance metrics",
    route: "/sales-target",
    icon: <Target className="h-6 w-6" />,
    color: "from-profit-red to-profit-red/80"
  },
  {
    title: "Connected Apps",
    description: "Manage your connected applications and integrations",
    route: "/connected-apps",
    icon: <Smartphone className="h-6 w-6" />,
    color: "from-profit-orange to-profit-orange/80"
  },
  // {
  //   title: "Order 5 Days Analytics",
  //   description: "Advanced order insights with machine learning",
  //   route: "/order-5days",
  //   icon: <BarChart3 className="h-5 w-5" />,
  //   gradient: "from-blue-500 to-cyan-600",
  //   category: "Analytics"
  // },
  // {
  //   title: "Order Summary Dashboard",
  //   description: "Comprehensive order intelligence and forecasting",
  //   route: "/order-summary",
  //   icon: <TrendingUp className="h-5 w-5" />,
  //   gradient: "from-violet-500 to-purple-600",
  //   category: "Performance"
  // },
  {
    title: "Recommendations",
    description: "Comprehensive AI-powered recommendations hub for all your optimization needs",
    route: "/recommendations",
    icon: <Brain className="h-5 w-5" />,
    gradient: "from-indigo-500 to-purple-600",
  }
];

export function Home() {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [activeTab, setActiveTab] = useState('home');
  const navigate = useNavigate();

  return (
    <div className="min-h-screen bg-background pt-14">
      <Header 
        onMenuClick={() => setSidebarOpen(!sidebarOpen)}
        isCollapsed={sidebarCollapsed}
        onToggleCollapse={() => setSidebarCollapsed(!sidebarCollapsed)}
      />
      
      <Sidebar 
        isOpen={sidebarOpen} 
        activeTab={activeTab} 
        onTabChange={setActiveTab}
        onClose={() => setSidebarOpen(false)}
        isCollapsed={sidebarCollapsed}
        onToggleCollapse={() => setSidebarCollapsed(!sidebarCollapsed)}
      />
      
      {/* Overlay for mobile */}
      {sidebarOpen && (
        <div 
          className="fixed inset-0 z-30 bg-black/50 md:hidden" 
          onClick={() => setSidebarOpen(false)}
        />
      )}

      <main className={cn(
        "transition-all duration-300 ease-in-out pt-8 pb-8 px-8",
        sidebarCollapsed ? "md:ml-16" : "md:ml-64",
        "bg-gradient-to-br from-background via-background to-muted/30 min-h-[calc(100vh-3.5rem)] relative overflow-hidden"
      )}>
        {/* Background decoration */}
        <div className="absolute inset-0 bg-gradient-to-br from-primary/5 via-transparent to-secondary/5 pointer-events-none" />
        <div className="absolute top-0 right-0 w-96 h-96 bg-gradient-to-bl from-primary/10 to-transparent rounded-full blur-3xl opacity-30 pointer-events-none" />
        <div className="absolute bottom-0 left-0 w-64 h-64 bg-gradient-to-tr from-secondary/10 to-transparent rounded-full blur-3xl opacity-30 pointer-events-none" />
        
        <div className="relative z-10">
          {/* Header Section */}
          <div className="mb-8 text-center">
            <div className="flex items-center justify-center gap-3 mb-4">
              <div className="p-3 rounded-2xl bg-gradient-to-br from-primary/20 to-primary/5 backdrop-blur-sm border border-primary/20">
                <BarChart3 className="h-8 w-8 text-primary" />
              </div>
            </div>
            <h1 className="text-3xl font-bold bg-gradient-to-r from-primary via-foreground to-primary/70 bg-clip-text text-transparent mb-3">
              Welcome to ProfitStory
            </h1>
            <p className="text-lg text-muted-foreground flex items-center justify-center gap-2">
              <div className="w-2 h-2 rounded-full bg-profit-green animate-pulse" />
              Your comprehensive Amazon analytics hub
            </p>
          </div>

          {/* Quick Access Navigation */}
          <div className="max-w-3xl mx-auto">
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {quickActions.map((action, index) => (
                <Card 
                  key={action.title} 
                  className="group cursor-pointer overflow-hidden bg-gradient-to-br from-card to-card/80 backdrop-blur-sm border-0 shadow-lg hover:shadow-xl transition-all duration-300 hover:-translate-y-1" 
                  onClick={() => navigate(action.route)}
                >
                  <CardContent className="p-4">
                    <div className="flex items-start gap-4 mb-4">
                      <div className={cn("p-3 rounded-xl bg-gradient-to-r text-white group-hover:scale-110 transition-transform duration-300 flex items-center justify-center", action.color || action.gradient)}>
                        <div className="h-6 w-6">
                          {action.icon}
                        </div>
                      </div>
                      <div className="flex-1">
                        <h3 className="text-lg font-bold mb-2 group-hover:text-primary transition-colors duration-200">
                          {action.title}
                        </h3>
                        <p className="text-muted-foreground leading-relaxed text-sm">
                          {action.description}
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center justify-end pt-3 border-t border-border/50">
                      <Button variant="ghost" size="sm" className="group-hover:bg-primary/10 group-hover:text-primary transition-all duration-200">
                        View Dashboard
                        <ArrowRight className="h-4 w-4 ml-2 group-hover:translate-x-1 transition-transform duration-200" />
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Header } from '@/components/layout/Header';
import { Sidebar } from '@/components/layout/Sidebar';
import { Card } from '@/components/ui/card';
import { Brain, Layers3, Sparkles, Zap } from 'lucide-react';

const recommendationCards = [
  {
    title: "Campaign Recommendations",
    description: "AI-driven campaign optimization and bid management insights",
    route: "/campaign-recommendations",
    icon: <Brain className="h-8 w-8" />,
    gradient: "from-indigo-500 to-purple-600",
    category: "Campaigns"
  },
  // {
  //   title: "Inventory Recommendations",
  //   description: "AI-powered inventory management and restock recommendations", 
  //   route: "/inventory-recommendations",
  //   icon: <Layers3 className="h-8 w-8" />,
  //   gradient: "from-teal-500 to-green-600",
  //   category: "Management"
  // },
  {
    title: "Promotion Recommendations",
    description: "Smart promotion strategies and deal optimization",
    route: "/promotion-recommendations",
    icon: <Sparkles className="h-8 w-8" />,
    gradient: "from-pink-500 to-rose-600", 
    category: "Promotion"
  },
  {
    title: "Pricing Recommendations",
    description: "Dynamic pricing insights and competitor analysis",
    route: "/pricing-recommendations",
    icon: <Zap className="h-8 w-8" />,
    gradient: "from-yellow-500 to-orange-600",
    category: "Pricing"
  }
];

export default function Recommendations() {
  const navigate = useNavigate();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [activeTab, setActiveTab] = useState('recommendations');

  const handleCardClick = (route: string) => {
    navigate(route);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-background via-background/95 to-muted/20">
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

      {sidebarOpen && (
        <div
          className="fixed inset-0 bg-background/80 backdrop-blur-sm lg:hidden z-40"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      <main 
        className={`transition-all duration-300 pt-14 ${
          sidebarCollapsed ? 'lg:ml-16' : 'lg:ml-64'
        }`}
      >
        {/* Background Elements */}
        <div className="absolute inset-0 overflow-hidden pointer-events-none">
          <div className="absolute top-1/4 left-1/4 w-64 sm:w-96 h-64 sm:h-96 bg-primary/5 rounded-full blur-3xl animate-pulse" />
          <div className="absolute bottom-1/4 right-1/4 w-48 sm:w-80 h-48 sm:h-80 bg-accent/5 rounded-full blur-3xl animate-pulse delay-1000" />
          <div className="absolute top-3/4 left-1/2 w-32 sm:w-64 h-32 sm:h-64 bg-muted/10 rounded-full blur-2xl animate-pulse delay-2000" />
        </div>

        <div className="relative z-10 px-4 sm:px-6 py-6 sm:py-8">
          {/* Hero Section */}
          <div className="max-w-7xl mx-auto mb-8 sm:mb-12">
            <div className="text-center space-y-4 sm:space-y-6">
              <div className="space-y-3 sm:space-y-4">
                <h1 className="text-3xl sm:text-4xl lg:text-6xl font-bold bg-gradient-to-r from-primary via-primary/80 to-accent bg-clip-text text-transparent px-2">
                  AI Recommendations
                </h1>
                <p className="text-base sm:text-lg lg:text-xl text-muted-foreground max-w-3xl mx-auto leading-relaxed px-4">
                  Harness the power of artificial intelligence to optimize your business operations with intelligent recommendations across campaigns, inventory, promotions, and pricing.
                </p>
              </div>
              
              <div className="inline-flex items-center px-3 sm:px-4 py-2 rounded-full bg-primary/10 border border-primary/20">
                <div className="w-2 h-2 rounded-full bg-primary mr-2 animate-pulse" />
                <span className="text-xs sm:text-sm font-medium text-primary">AI-Powered Insights</span>
              </div>
            </div>
          </div>

          {/* Recommendation Cards Grid */}
          <div className="max-w-6xl mx-auto px-2 sm:px-0">
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6">
              {recommendationCards.map((action) => (
                <Card
                  key={action.route}
                  className="group relative cursor-pointer overflow-hidden bg-gradient-to-br from-card via-card/95 to-muted/30 dark:from-card/80 dark:via-card dark:to-card/60 backdrop-blur-xl border border-border/80 dark:border-border/50 hover:border-primary/40 dark:hover:border-primary/30 hover:shadow-xl dark:hover:shadow-2xl hover:shadow-primary/20 dark:hover:shadow-primary/10 transition-all duration-500 hover:scale-[1.02] shadow-lg"
                  onClick={() => handleCardClick(action.route)}
                >
                  {/* Card Glow Effect */}
                  <div className="absolute inset-0 bg-gradient-to-br from-primary/10 via-transparent to-secondary/10 dark:from-primary/5 dark:via-transparent dark:to-secondary/5 opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
                  
                  <div className="relative p-4 sm:p-6">
                    {/* Category Badge */}
                    <div className="flex items-center justify-between mb-3 sm:mb-4">
                      <span className="text-xs font-medium text-muted-foreground bg-muted/80 dark:bg-muted/50 px-2 py-1 rounded-full border border-border/50">
                        {action.category}
                      </span>
                      <svg
                        className="h-4 w-4 text-muted-foreground group-hover:text-primary group-hover:translate-x-1 transition-all duration-300"
                        fill="none"
                        stroke="currentColor"
                        viewBox="0 0 24 24"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth={2}
                          d="M9 5l7 7-7 7"
                        />
                      </svg>
                    </div>
                    
                    {/* Icon and Title */}
                    <div className="flex items-center gap-3 sm:gap-4 mb-3 sm:mb-4">
                      <div className={`relative p-2 sm:p-3 rounded-xl sm:rounded-2xl bg-gradient-to-br ${action.gradient} text-white group-hover:scale-110 transition-all duration-300 shadow-lg hover:shadow-xl shrink-0`}>
                        <div className="absolute inset-0 bg-gradient-to-br from-white/25 to-transparent dark:from-white/20 dark:to-transparent rounded-xl sm:rounded-2xl" />
                        <div className="w-6 h-6 sm:w-8 sm:h-8 flex items-center justify-center">
                          {action.title === "Campaign Recommendations" && <Brain className="h-6 w-6 sm:h-8 sm:w-8" />}
                          {action.title === "Inventory Recommendations" && <Layers3 className="h-6 w-6 sm:h-8 sm:w-8" />}
                          {action.title === "Promotion Recommendations" && <Sparkles className="h-6 w-6 sm:h-8 sm:w-8" />}
                          {action.title === "Pricing Recommendations" && <Zap className="h-6 w-6 sm:h-8 sm:w-8" />}
                        </div>
                      </div>
                      <div className="flex-1 min-w-0">
                        <h3 className="text-lg sm:text-xl font-bold text-foreground group-hover:text-primary transition-colors duration-300 mb-1 truncate">
                          {action.title}
                        </h3>
                      </div>
                    </div>
                    
                    {/* Description */}
                    <p className="text-muted-foreground text-sm leading-relaxed mb-4 sm:mb-6">
                      {action.description}
                    </p>
                    
                    {/* Action Button */}
                    <button className="w-full flex items-center justify-between px-3 sm:px-4 py-2 rounded-lg bg-transparent border border-transparent hover:bg-primary/15 dark:hover:bg-primary/10 hover:text-primary hover:border-primary/30 dark:hover:border-primary/20 transition-all duration-300 text-sm font-medium">
                      <span>View Dashboard</span>
                      <svg
                        className="h-4 w-4 group-hover:translate-x-1 transition-transform duration-300 shrink-0"
                        fill="none"
                        stroke="currentColor"
                        viewBox="0 0 24 24"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth={2}
                          d="M9 5l7 7-7 7"
                        />
                      </svg>
                    </button>
                  </div>
                </Card>
              ))}
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
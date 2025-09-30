import { Home, BarChart3, Package, Layers3, ChevronUp, ChevronDown, Brain, Smartphone, TrendingUp, Target, BarChart } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { useNavigate } from "react-router-dom";
import { useState } from "react";

interface SidebarProps {
  isOpen: boolean;
  activeTab: string;
  onTabChange: (tab: string) => void;
  onClose?: () => void;
  isCollapsed?: boolean;
  onToggleCollapse?: () => void;
}

const sidebarItems = [
  {
    id: 'home',
    label: 'Home',
    icon: Home,
    route: '/home'
  },
  {
    id: 'dashboard',
    label: 'Momentum Dashboard',
    icon: BarChart3,
    route: '/dashboard'
  },
  {
    id: 'ceo-dashboard',
    label: 'CEO Dashboard',
    icon: Layers3,
    route: '/ceo-dashboard'
  },
  {
    id: 'ad-analytics',
    label: 'Ad Analytics',
    icon: TrendingUp,
    route: '/ad-analytics'
  },
  {
    id: 'sales-target',
    label: 'Sales Target',
    icon: Target,
    route: '/sales-target'
  },
  {
    id: 'products',
    label: 'Product',
    icon: Package,
    route: '/products'
  },
  {
    id: 'apps',
    label: 'Connected Apps',
    icon: Smartphone,
    route: '/connected-apps'
  },
  {
    id: 'recommendations',
    label: 'Recommendations',
    icon: Brain,
    route: '/recommendations'
  },
  {
    id: 'product-ranking',
    label: 'Product Ranking',
    icon: BarChart,
    route: '/product-ranking'
  },
  // {
  //   id: 'order-5days',
  //   label: 'Order 5 Days',
  //   icon: BarChart3,
  //   route: '/order-5days'
  // },
  // {
  //   id: 'order-summary',
  //   label: 'Order Summary',
  //   icon: TrendingUp,
  //   route: '/order-summary'
  // },
];

const recommendationItems = [
  {
    id: 'inventory-recommendations',
    label: 'Inventory Recommendations',
    route: '/inventory-recommendations'
  },
  {
    id: 'campaign-recommendations',
    label: 'Campaign Recommendations',
    route: '/campaign-recommendations'
  },
  {
    id: 'promotion-recommendations', 
    label: 'Promotion Recommendations',
    route: '/promotion-recommendations'
  },
  {
    id: 'pricing-recommendations',
    label: 'Pricing Recommendations', 
    route: '/pricing-recommendations'
  }
];

export function Sidebar({ isOpen, activeTab, onTabChange, onClose, isCollapsed = false, onToggleCollapse }: SidebarProps) {
  const navigate = useNavigate();
  const [isHovered, setIsHovered] = useState(false);
  const [recommendationsOpen, setRecommendationsOpen] = useState(false);
  
  const handleTabClick = (tabId: string) => {
    const item = sidebarItems.find(item => item.id === tabId);
    if (item?.route) {
      // Navigate using React Router
      navigate(item.route);
      onTabChange(tabId);
    } else {
      onTabChange(tabId);
    }
    if (onClose && window.innerWidth < 768) {
      onClose();
    }
  };

  // Determine if sidebar should show expanded content (either not collapsed or hovered when collapsed)
  const shouldShowExpanded = !isCollapsed || (isCollapsed && isHovered);

  return (
    <div 
      className={cn(
        "fixed left-0 top-14 z-40 h-[calc(100vh-3.5rem)] border-r bg-background/95 backdrop-blur transition-all duration-500 ease-in-out",
        // Expand width on hover when collapsed, otherwise use normal width logic
        isCollapsed && isHovered ? "w-64" : (isCollapsed ? "w-16" : "w-64"),
        isOpen ? "translate-x-0" : "-translate-x-full",
        "md:translate-x-0"
      )}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
    >
      <div className="flex h-full flex-col">
        {/* Navigation */}
        <nav className="flex-1 p-3 space-y-2">
          {sidebarItems.map((item) => {
            const Icon = item.icon;
            const isActive = item.id === 'recommendations' 
              ? (activeTab === 'recommendations' || activeTab.includes('recommendations'))
              : activeTab === item.id;
            
            return (
              <Button
                key={item.id}
                variant="ghost"
                className={cn(
                  "w-full h-11 transition-all duration-300 group relative rounded-lg flex items-center",
                  shouldShowExpanded ? "justify-start px-3" : "justify-center px-2",
                  isActive 
                    ? "bg-primary text-primary-foreground shadow-sm hover:bg-primary/90" 
                    : "hover:bg-muted text-muted-foreground hover:text-foreground"
                )}
                onClick={() => handleTabClick(item.id)}
                title={!shouldShowExpanded ? item.label : undefined}
              >
                <div className="flex items-center w-full">
                  <Icon className="h-5 w-5 flex-shrink-0" />
                  <span className={cn(
                    "font-medium text-sm transition-all duration-300 whitespace-nowrap ml-3",
                    shouldShowExpanded 
                      ? "opacity-100 translate-x-0 delay-150" 
                      : "opacity-0 -translate-x-2 delay-0"
                  )}>
                    {item.label}
                  </span>
                </div>
                {isActive && shouldShowExpanded && (
                  <div className="absolute right-3 w-1.5 h-6 bg-primary-foreground/30 rounded-full transition-opacity duration-300 delay-150" />
                )}
              </Button>
            );
          })}
        </nav>

        {/* Footer */}
        <div className="p-3 border-t border-border/50">
          {shouldShowExpanded ? (
            <div className="text-center transition-all duration-300 delay-150">
              <p className="text-xs text-muted-foreground">
                ©2025 ProfitStory.ai
              </p>
            </div>
          ) : (
            <div className="flex justify-center">
              <div className="w-2 h-2 bg-muted-foreground/30 rounded-full" />
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
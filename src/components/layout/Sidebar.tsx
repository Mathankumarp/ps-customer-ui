import { Home, BarChart3, Package, Settings, Users, ChevronLeft, ChevronRight, Smartphone, TrendingUp, Target } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { useNavigate } from "react-router-dom";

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
    id: 'sku-demo',
    label: 'Products',
    icon: Package,
    route: '/sku-demo'
  },
  {
    id: 'products',
    label: 'Product Catalog',
    icon: Package,
    route: '/products'
  },
  {
    id: 'apps',
    label: 'Connected Apps',
    icon: Smartphone,
    route: '/connected-apps'
  },
];

export function Sidebar({ isOpen, activeTab, onTabChange, onClose, isCollapsed = false, onToggleCollapse }: SidebarProps) {
  const navigate = useNavigate();
  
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
  return (
    <div className={cn(
      "fixed left-0 top-14 z-40 h-[calc(100vh-3.5rem)] border-r bg-background/95 backdrop-blur transition-all duration-300 ease-in-out",
      isCollapsed ? "w-16" : "w-64",
      isOpen ? "translate-x-0" : "-translate-x-full",
      "md:translate-x-0"
    )}>
      <div className="flex h-full flex-col">
        {/* Header with collapse button - only show on desktop */}
        {!isCollapsed && (
          <div className="hidden md:flex items-center justify-end p-3 border-b border-border/50">
            <Button
              variant="ghost"
              size="icon"
              onClick={onToggleCollapse}
              className="h-8 w-8 hover:bg-muted transition-colors"
            >
              <ChevronLeft className="h-4 w-4" />
            </Button>
          </div>
        )}
        
        {/* Collapsed state toggle */}
        {isCollapsed && (
          <div className="hidden md:flex items-center justify-center p-3 border-b border-border/50">
            <Button
              variant="ghost"
              size="icon"
              onClick={onToggleCollapse}
              className="h-8 w-8 hover:bg-muted transition-colors"
            >
              <ChevronRight className="h-4 w-4" />
            </Button>
          </div>
        )}
        
        {/* Navigation */}
        <nav className="flex-1 p-3 space-y-2">
          {sidebarItems.map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;
            
            return (
              <Button
                key={item.id}
                variant="ghost"
                className={cn(
                  "w-full h-11 transition-all duration-200 group relative rounded-lg",
                  isCollapsed ? "justify-center px-0" : "justify-start px-3",
                  isActive 
                    ? "bg-primary text-primary-foreground shadow-sm hover:bg-primary/90" 
                    : "hover:bg-muted text-muted-foreground hover:text-foreground"
                )}
                onClick={() => handleTabClick(item.id)}
                title={isCollapsed ? item.label : undefined}
              >
                <Icon className={cn(
                  "h-5 w-5 transition-all duration-200", 
                  isCollapsed ? "mr-0" : "mr-3"
                )} />
                {!isCollapsed && (
                  <span className="font-medium text-sm">{item.label}</span>
                )}
                {isActive && !isCollapsed && (
                  <div className="absolute right-3 w-1.5 h-6 bg-primary-foreground/30 rounded-full" />
                )}
              </Button>
            );
          })}
        </nav>

        {/* Footer */}
        <div className="p-3 border-t border-border/50">
          {!isCollapsed ? (
            <div className="text-center">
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
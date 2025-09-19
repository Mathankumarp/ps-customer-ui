import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Clock, Wrench, Zap } from "lucide-react";

interface ComingSoonProps {
  title: string;
  description: string;
  features?: string[];
  icon?: React.ReactNode;
}

export function ComingSoon({ 
  title, 
  description, 
  features = [], 
  icon 
}: ComingSoonProps) {
  return (
    <div className="min-h-[60vh] flex items-center justify-center p-6">
      <Card className="max-w-2xl w-full text-center border-border/50 bg-background/60 backdrop-blur-sm shadow-lg">
        <CardHeader className="pb-6">
          <div className="flex items-center justify-center mb-4">
            <div className="relative">
              {icon}
              <div className="absolute -top-2 -right-2">
                <Badge variant="secondary" className="bg-orange-100 text-orange-800 border-orange-200 dark:bg-orange-900 dark:text-orange-200 dark:border-orange-700">
                  <Clock className="h-3 w-3 mr-1" />
                  Coming Soon
                </Badge>
              </div>
            </div>
          </div>
          <CardTitle className="text-3xl font-bold bg-gradient-to-r from-primary via-foreground to-primary/70 bg-clip-text text-transparent">
            {title}
          </CardTitle>
          <p className="text-muted-foreground text-lg mt-2">
            {description}
          </p>
        </CardHeader>
        
        <CardContent className="space-y-6">
          {features.length > 0 && (
            <div className="space-y-4">
              <h3 className="text-lg font-semibold text-foreground">What's Coming:</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {features.map((feature, index) => (
                  <div key={index} className="flex items-center gap-2 text-sm text-muted-foreground">
                    <Zap className="h-4 w-4 text-primary" />
                    <span>{feature}</span>
                  </div>
                ))}
              </div>
            </div>
          )}
          
          <div className="flex items-center justify-center gap-2 text-sm text-muted-foreground">
            <Wrench className="h-4 w-4" />
            <span>We're working hard to bring you this feature</span>
          </div>
        </CardContent>
      </Card>
    </div>
  );
} 
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { ArrowLeft, Clock, Rocket } from "lucide-react";
import { useNavigate } from "react-router-dom";

interface ComingSoonProps {
  title: string;
  description: string;
  icon?: React.ReactNode;
  backPath?: string;
}

export function ComingSoon({ 
  title, 
  description, 
  icon,
  backPath = "/recommendations" 
}: ComingSoonProps) {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen bg-background pt-14">
      <div className="flex items-center justify-center min-h-[calc(100vh-3.5rem)] p-4">
        <Card className="w-full max-w-2xl mx-auto">
          <CardHeader className="text-center pb-4">
            <div className="flex justify-center mb-4">
              <div className="w-20 h-20 bg-gradient-to-br from-primary/20 to-primary/5 rounded-full flex items-center justify-center">
                {icon || <Rocket className="h-10 w-10 text-primary" />}
              </div>
            </div>
            <CardTitle className="text-3xl font-bold bg-gradient-to-r from-primary via-foreground to-primary/70 bg-clip-text text-transparent">
              {title}
            </CardTitle>
            <div className="flex items-center justify-center gap-2 mt-2">
              <Clock className="h-4 w-4 text-muted-foreground" />
              <span className="text-muted-foreground">Coming Soon</span>
            </div>
          </CardHeader>
          
          <CardContent className="text-center space-y-6">
            <p className="text-lg text-muted-foreground leading-relaxed">
              {description}
            </p>
            
            <div className="bg-gradient-to-r from-primary/10 via-primary/5 to-primary/10 rounded-lg p-6 border border-primary/20">
              <h3 className="font-semibold text-foreground mb-2">What's Coming?</h3>
              <p className="text-sm text-muted-foreground">
                We're working hard to bring you advanced analytics, AI-powered insights, 
                and comprehensive recommendation tools. Stay tuned for updates!
              </p>
            </div>
            
            <div className="flex justify-center">
              <Button
                variant="outline"
                onClick={() => navigate(backPath)}
                className="gap-2"
              >
                <ArrowLeft className="h-4 w-4" />
                Go Back
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
} 
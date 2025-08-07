import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { TacosBucket } from "@/types";

interface TacosBucketsPanelProps {
  buckets: TacosBucket[];
}

export function TacosBucketsPanel({ buckets }: TacosBucketsPanelProps) {
  return (
    <Card>
      <CardHeader>
        <CardTitle>TACOS Buckets</CardTitle>
      </CardHeader>
      <CardContent className="space-y-3">
        {buckets.map((bucket, index) => {
          const badgeVariant = bucket.color === 'green' ? 'success' :
                              bucket.color === 'blue' ? 'info' :
                              bucket.color === 'orange' ? 'warning' :
                              bucket.color === 'red' ? 'error' : 'gray';
          
          return (
            <div key={index} className="flex items-center justify-between p-3 rounded-lg border bg-card hover:bg-muted/50 transition-colors">
              <div className="flex items-center gap-3">
                <div className={`w-3 h-3 rounded-full ${
                  bucket.color === 'green' ? 'bg-profit-green' :
                  bucket.color === 'blue' ? 'bg-profit-blue' :
                  bucket.color === 'orange' ? 'bg-profit-orange' :
                  bucket.color === 'red' ? 'bg-profit-red' : 'bg-muted'
                }`} />
                <span className="text-sm font-medium">{bucket.label}</span>
              </div>
              <Badge variant={badgeVariant}>{bucket.percentage}%</Badge>
            </div>
          );
        })}
      </CardContent>
    </Card>
  );
}
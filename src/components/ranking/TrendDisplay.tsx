import React from 'react';
import { TrendingUp, TrendingDown, Minus } from 'lucide-react';

interface TrendDisplayProps {
  categoryName: string;
  trendArrow?: 'up' | 'down' | 'stable';
  trendValue?: number;
}

export const TrendDisplay: React.FC<TrendDisplayProps> = ({
  categoryName,
  trendArrow,
  trendValue
}) => {
  const getTrendIcon = () => {
    switch (trendArrow) {
      case 'up': return <TrendingUp className="h-4 w-4" />;
      case 'down': return <TrendingDown className="h-4 w-4" />;
      case 'stable': return <Minus className="h-4 w-4" />;
      default: return null;
    }
  };

  const getTrendColor = () => {
    switch (trendArrow) {
      case 'up': return 'text-green-600';
      case 'down': return 'text-red-600';
      case 'stable': return 'text-gray-600';
      default: return 'text-gray-400';
    }
  };

  return (
    <div className="flex items-center justify-between w-full">
      <span className="font-medium">{categoryName}</span>
      {trendArrow && trendValue !== undefined && (
        <div className={`flex items-center gap-1 text-sm font-medium ${getTrendColor()} ml-2`}>
          {getTrendIcon()}
          <span>{trendValue}</span>
        </div>
      )}
    </div>
  );
};

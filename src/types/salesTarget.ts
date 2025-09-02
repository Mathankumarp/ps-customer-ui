export interface SalesTargetData {
  id: string;
  timePeriod: string;
  targetSalesUnits: number;
  revenue: number;
  acos: number; // percentage
  roas: number;
  tacos: number; // percentage
  promotionBudget: number;
  adBudget: number;
  notes: string;
  currency: string;
  orgCode: string;
}

export interface SalesTargetMetric {
  id: string;
  title: string;
  value: string;
  change: string;
  changeType: 'increase' | 'decrease' | 'neutral';
  changeColor: 'green' | 'red' | 'blue' | 'orange' | 'purple';
}

export interface SalesTargetResponse {
  data: SalesTargetData[];
  metrics: SalesTargetMetric[];
  isLiveData: boolean;
}
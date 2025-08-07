import { create } from 'zustand';
import { DashboardData } from '@/types';

interface DashboardState {
  data: DashboardData | null;
  isLoading: boolean;
  error: string | null;
  selectedTimeframe: 'Month' | 'Week' | 'Day';
  setData: (data: DashboardData) => void;
  setLoading: (loading: boolean) => void;
  setError: (error: string | null) => void;
  setTimeframe: (timeframe: 'Month' | 'Week' | 'Day') => void;
}

export const useDashboardStore = create<DashboardState>((set) => ({
  data: null,
  isLoading: false,
  error: null,
  selectedTimeframe: 'Month',
  setData: (data) => set({ data, error: null }),
  setLoading: (isLoading) => set({ isLoading }),
  setError: (error) => set({ error, isLoading: false }),
  setTimeframe: (selectedTimeframe) => set({ selectedTimeframe }),
}));

// Enhanced mock data with proper metric separation
export const loadDashboardData = (): Promise<any> => {
  return new Promise((resolve) => {
    setTimeout(() => {
      resolve({
        metrics: [
          {
            title: "Total Revenue",
            value: "$47,832",
            change: "+12.5%",
            changeType: "increase",
            target: "$50,000",
            lastMonth: "$42,647",
            twoMonthsAgo: "$38,901",
            threeMonthsAgo: "$35,267"
          },
          {
            title: "Units Sold",
            value: "1,234",
            change: "+8.2%",
            changeType: "increase",
            target: "1,500",
            lastMonth: "1,140",
            twoMonthsAgo: "1,056",
            threeMonthsAgo: "987"
          },
          {
            title: "Ad Spend",
            value: "$8,945",
            change: "-3.1%",
            changeType: "decrease",
            target: "$9,000",
            lastMonth: "$9,234",
            twoMonthsAgo: "$9,567",
            threeMonthsAgo: "$9,876"
          },
          {
            title: "ROAS",
            value: "5.35",
            change: "+15.2%",
            changeType: "increase",
            target: "6.00",
            lastMonth: "4.64",
            twoMonthsAgo: "4.07",
            threeMonthsAgo: "3.89"
          },
          {
            title: "TACOS",
            value: "18.7%",
            change: "-2.3%",
            changeType: "decrease",
            target: "15.0%",
            lastMonth: "19.9%",
            twoMonthsAgo: "20.4%",
            threeMonthsAgo: "21.1%"
          },
          {
            title: "Profit Margin",
            value: "24.3%",
            change: "+4.8%",
            changeType: "increase",
            target: "25.0%",
            lastMonth: "23.2%",
            twoMonthsAgo: "22.1%",
            threeMonthsAgo: "21.0%"
          }
        ],
        // ... rest of the mock data
      });
    }, 1000);
  });
};
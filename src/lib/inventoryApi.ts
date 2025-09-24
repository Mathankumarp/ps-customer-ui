import { InventoryData, InventoryFilters } from "@/types/inventory";
import api from '@/lib/api';

// Utility function for retry logic
const retryRequest = async (fn: () => Promise<any>, retries: number = 2): Promise<any> => {
  try {
    return await fn();
  } catch (error) {
    if (retries > 0) {
      console.warn(`API request failed, retrying... (${retries} attempts left)`);
      await new Promise(resolve => setTimeout(resolve, 1000));
      return retryRequest(fn, retries - 1);
    }
    throw error;
  }
};

export const inventoryApi = {
  async getInventoryData(filters?: InventoryFilters): Promise<InventoryData> {
    try {
      // Build query parameters for filters
      const queryParams = new URLSearchParams({ action_type: 'Inventory_Recommendations' });
      if (filters?.category && filters.category.length > 0) {
        queryParams.append('category', filters.category.join(','));
      }
      if (filters?.priority && filters.priority.length > 0) {
        queryParams.append('priority', filters.priority.join(','));
      }
      if (filters?.sku && filters.sku.length > 0) {
        queryParams.append('sku', filters.sku.join(','));
      }

      // Call the real backend API
      const response = await retryRequest(() => 
        api.get(`/api/inventory_recommendation?${queryParams.toString()}`)
      );
      
      const { data } = response.data;
      return {
        recommendations: data.recommendations,
        metrics: data.metrics,
        filterOptions: data.filterOptions,
        isLiveData: true,
      };
      
    } catch (error) {
      console.warn('Failed to fetch inventory recommendations from API, using mock data:', error);
      
      // Return mock data when API fails
      return {
        recommendations: [
          {
            id: 'inv-1',
            sku: 'SKU-001',
            asin: 'B07XYZ123',
            category: 'Electronics',
            description: 'Restock inventory to meet increased demand. Current stock levels are below recommended minimum.',
            priority: { urgencyLevel: 'High', urgencyColor: '#ef4444' },
            velocityUnits: {
              last30Days: { units: 450, salesVelocity: 15.0 },
              last7Days: { units: 120, salesVelocity: 17.1 },
              last1Days: { units: 18, salesVelocity: 18.0 }
            },
            inventoryRecommendaton: {
              min: 200,
              max: 500
            },
            inventoryStatus: {
              available: 150,
              inbound: 200,
              toShip: 50,
              daysOfSupply: 8
            },
            metrics: {
              adSpend: 1250.00,
              adRevenue: 3750.00
            },
            isImplemented: false,
            campaignId: 'CAMP-12345',
            campaignName: 'Holiday Sale Campaign'
          },
          {
            id: 'inv-2',
            sku: 'SKU-002',
            asin: 'B07ABC456',
            category: 'Home & Garden',
            description: 'Reduce inventory levels due to seasonal decline. Consider running promotions to clear excess stock.',
            priority: { urgencyLevel: 'Medium', urgencyColor: '#f59e0b' },
            velocityUnits: {
              last30Days: { units: 320, salesVelocity: 10.7 },
              last7Days: { units: 85, salesVelocity: 12.1 },
              last1Days: { units: 12, salesVelocity: 12.0 }
            },
            inventoryRecommendaton: {
              min: 100,
              max: 300
            },
            inventoryStatus: {
              available: 250,
              inbound: 100,
              toShip: 25,
              daysOfSupply: 20
            },
            metrics: {
              adSpend: 850.00,
              adRevenue: 2125.00
            },
            isImplemented: false,
            campaignId: 'CAMP-67890',
            campaignName: 'Brand Defense Campaign'
          },
          {
            id: 'inv-3',
            sku: 'SKU-003',
            asin: 'B07DEF789',
            category: 'Sports',
            description: 'Monitor inventory closely. Current levels are optimal but trending downward.',
            priority: { urgencyLevel: 'Low', urgencyColor: '#10b981' },
            velocityUnits: {
              last30Days: { units: 180, salesVelocity: 6.0 },
              last7Days: { units: 45, salesVelocity: 6.4 },
              last1Days: { units: 6, salesVelocity: 6.0 }
            },
            inventoryRecommendaton: {
              min: 50,
              max: 150
            },
            inventoryStatus: {
              available: 80,
              inbound: 50,
              toShip: 10,
              daysOfSupply: 13
            },
            metrics: {
              adSpend: 400.00,
              adRevenue: 1200.00
            },
            isImplemented: true
          }
        ],
        metrics: {
          totalRecommendations: { value: 15, change: 3 },
          viewed: { value: 12, change: 2 },
          highPriority: { value: 5, change: 1 }
        },
        filterOptions: {
          categories: ['Electronics', 'Home & Garden', 'Sports'],
          priorities: ['High', 'Medium', 'Low'],
          skus: ['SKU-001', 'SKU-002', 'SKU-003', 'SKU-004']
        },
        isLiveData: false
      };
    }
  },

  async markAsImplemented(recommendationId: string): Promise<void> {
    try {
      await retryRequest(() => 
        api.post(`/api/inventory_recommendation/${recommendationId}/implement`, {
          action_type: 'Inventory_Recommendations',
          implemented: true
        })
      );
    } catch (error) {
      console.error('Failed to mark inventory recommendation as implemented:', error);
      throw error;
    }
  },

  async exportToCsv(filters?: InventoryFilters): Promise<string> {
    const data = await this.getInventoryData(filters);

    const headers = [
      "Date", "SKU", "ASIN", "Category", "Description", "Priority",
      "Last 30 Days Units", "Last 30 Days Sales Velocity", "Last 7 Days Units", "Last 7 Days Sales Velocity",
      "Last 1 Day Units", "Last 1 Day Sales Velocity", "Min Inventory", "Max Inventory",
      "Available", "Inbound", "To Ship", "Days of Supply", "Ad Spend", "Ad Revenue",
      "Campaign ID", "Campaign Name", "Is Implemented"
    ];

    const csvContent = [
      headers.join(","),
      ...data.recommendations.map(item => [
        item.date,
        item.sku,
        item.asin,
        item.category,
        `"${item.description}"`,
        item.priority.urgencyLevel,
        item.velocityUnits.last30Days.units,
        item.velocityUnits.last30Days.salesVelocity,
        item.velocityUnits.last7Days.units,
        item.velocityUnits.last7Days.salesVelocity,
        item.velocityUnits.last1Days.units,
        item.velocityUnits.last1Days.salesVelocity,
        item.inventoryRecommendaton.min,
        item.inventoryRecommendaton.max,
        item.inventoryStatus.available,
        item.inventoryStatus.inbound,
        item.inventoryStatus.toShip,
        item.inventoryStatus.daysOfSupply,
        item.metrics.adSpend,
        item.metrics.adRevenue,
        item.campaignId || 'N/A',
        item.campaignName || 'N/A',
        item.isImplemented ? "Yes" : "No"
      ].join(","))
    ].join("\n");

    return csvContent;
  }
};

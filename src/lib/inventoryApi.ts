import { InventoryData, InventoryFilters } from "@/types/inventory";

export const inventoryApi = {
  async getInventoryData(filters?: InventoryFilters): Promise<InventoryData> {
    // Call your backend API instead of mock data
    const query = new URLSearchParams();

    if (filters?.category?.length) {
      query.append("category", filters.category.join(","));
    }
    if (filters?.priority?.length) {
      query.append("priority", filters.priority.join(","));
    }
    if (filters?.sku?.length) {
      query.append("sku", filters.sku.join(","));
    }

    const res = await fetch(`/api/inventory_recommendation?${query.toString()}`, {
      method: "GET",
      headers: {
        "Content-Type": "application/json",
      },
    });

    if (!res.ok) {
      throw new Error("Failed to fetch inventory data");
    }

    const data: InventoryData = await res.json();
    return {
      ...data,
      isLiveData: true, // mark it as live, not mock
    };
  },

  async exportToCsv(filters?: InventoryFilters): Promise<string> {
    const data = await this.getInventoryData(filters);

    const headers = [
      "Date", "SKU", "ASIN", "Product Name", "Category", "Action Type",
      "Description", "Priority", "Last 7 Days Units", "Last 7 Days Revenue",
      "Current Inventory", "Available Inventory", "Inbound Inventory",
      "Aged Stock Days", "Aged Stock %", "Is Implemented"
    ];

    const csvContent = [
      headers.join(","),
      ...data.recommendations.map(item => [
        item.date,
        item.sku,
        item.asin,
        `"${item.productName}"`,
        item.category,
        item.actionType,
        `"${item.description}"`,
        item.priority,
        item.last7Days.units,
        item.last7Days.revenue,
        item.inventoryStatus.current,
        item.inventoryStatus.available,
        item.inventoryStatus.inbound,
        item.agedStock.days,
        item.agedStock.percentage,
        item.isImplemented ? "Yes" : "No"
      ].join(","))
    ].join("\n");

    return csvContent;
  }
};

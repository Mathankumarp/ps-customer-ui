import { ProductPerformance, CategoryPerformance } from "@/types";

// Generate mock SKU data
export const generateMockSKUData = (count: number = 50): CategoryPerformance[] => {
  const skuPrefixes = ['SKU', 'PROD', 'ITEM'];
  const categories = ['Electronics', 'Clothing', 'Home & Garden', 'Sports', 'Books'];
  
  return Array.from({ length: count }, (_, index) => ({
    category: `${skuPrefixes[index % skuPrefixes.length]}-${String(index + 1).padStart(4, '0')}`,
    subCategory: categories[index % categories.length],
    totalItemsSold: Math.floor(Math.random() * 1000) + 50,
    revenue: Math.floor(Math.random() * 50000) + 5000,
    avgUnitPrice: Math.floor(Math.random() * 200) + 10,
    adSpend: Math.floor(Math.random() * 5000) + 500,
    adCostPerUnit: Math.floor(Math.random() * 50) + 5,
    roas: Math.random() * 5 + 1,
    tacos: Math.random() * 60,
    badge: Math.random() > 0.7 ? ['Top Performer', 'Rising Star', 'Needs Attention'][Math.floor(Math.random() * 3)] : undefined,
    badgeColor: Math.random() > 0.7 ? (['green', 'blue', 'orange', 'red'] as const)[Math.floor(Math.random() * 4)] : undefined,
  }));
};

// Generate mock category data
export const generateMockCategoryData = (count: number = 25): CategoryPerformance[] => {
  const categories = [
    'Electronics', 'Clothing & Accessories', 'Home & Garden', 'Sports & Outdoors', 
    'Books & Media', 'Health & Beauty', 'Automotive', 'Toys & Games', 'Food & Beverages',
    'Pet Supplies', 'Office Supplies', 'Tools & Hardware', 'Baby Products', 'Jewelry',
    'Musical Instruments', 'Arts & Crafts', 'Kitchen & Dining', 'Furniture', 'Lighting',
    'Bedding & Bath', 'Personal Care', 'Fitness Equipment', 'Garden Tools', 'Travel Gear',
    'Smart Home Devices'
  ];
  
  return Array.from({ length: count }, (_, index) => ({
    category: categories[index % categories.length],
    subCategory: `Sub-${categories[index % categories.length]}`,
    totalItemsSold: Math.floor(Math.random() * 2000) + 100,
    revenue: Math.floor(Math.random() * 100000) + 10000,
    avgUnitPrice: Math.floor(Math.random() * 300) + 20,
    adSpend: Math.floor(Math.random() * 10000) + 1000,
    adCostPerUnit: Math.floor(Math.random() * 75) + 10,
    roas: Math.random() * 6 + 1,
    tacos: Math.random() * 50,
    badge: Math.random() > 0.6 ? ['Profitable', 'Growth', 'Optimize', 'Review'][Math.floor(Math.random() * 4)] : undefined,
    badgeColor: Math.random() > 0.6 ? (['green', 'blue', 'orange', 'red'] as const)[Math.floor(Math.random() * 4)] : undefined,
  }));
};

// Generate mock product type data in the specific order requested
export const generateMockProductData = (): ProductPerformance[] => {
  const productTypes = [
    'Hero', 'Potential', 'Others', 'SPONSORED_DISPLAY', 'SPONSORED_BRAND', 'UNKNOWN'
  ];
  
  return productTypes.map((productType, index) => {
    const baseUnits = Math.floor(Math.random() * 1000) + 100;
    const basePrice = 15 + Math.random() * 50;
    const revenue = baseUnits * basePrice;
    
    return {
      productType: productTypes[index],
      unitsSold: baseUnits,
      unitsTarget: Math.floor(baseUnits * 1.2),
      revenue: revenue,
      revenueTarget: revenue * 1.15,
      tacos: 15 + Math.random() * 25,
      tacosTarget: 20,
      avgUnitPrice: basePrice,
      adCostPerUnit: basePrice * (0.05 + Math.random() * 0.15),
      badge: Math.random() > 0.6 ? ['Top Performer', 'Rising', 'Needs Attention'][Math.floor(Math.random() * 3)] : undefined,
      badgeColor: Math.random() > 0.6 ? ['green', 'blue', 'orange', 'red'][Math.floor(Math.random() * 4)] as any : undefined
    };
  });
};
// Enhanced mock data generator for performance tables with trend data

export interface EnhancedPerformanceData {
  sku: string;
  category: string;
  subCategory: string;
  class: string;
  subClass?: string;
  unitsSold: {
    current: number;
    last: number;
    projected: number;
    trend: number;
  };
  salesVelocity: string;
  revenue: {
    current: number;
    last: number;
    projected: number;
    trend: number;
  };
  adSpend: {
    current: number;
    last: number;
    projected: number;
    trend: number;
  };
  roas: {
    current: number;
    last: number;
    projected: number;
    trend: number;
  };
  acos: {
    current: number;
    last: number;
    projected: number;
    trend: number;
  };
  tacos: {
    current: number;
    last: number;
    projected: number;
    trend: number;
  };
  issues?: string;
  stock?: number;
  badge?: string;
  badgeColor?: string;
  tacos_badge?: string;
  tacos_badge_color?: 'green' | 'blue' | 'orange' | 'red' | 'gray';
}

// Helper function to get TACOS-based badge and color
function getTacosBadgeAndColor(tacos: number): { badge: string; badgeColor: string } {
  if (tacos === 0) return { badge: 'No Spend', badgeColor: 'gray' };
  if (tacos <= 15) return { badge: 'Up to 15%', badgeColor: 'green' };
  if (tacos <= 25) return { badge: '15% to 25%', badgeColor: 'orange' };
  if (tacos <= 40) return { badge: '25% to 40%', badgeColor: 'blue' };
  if (tacos <= 60) return { badge: '40% to 60%', badgeColor: 'red' };
  return { badge: 'TACOS 60+', badgeColor: 'red' };
}

// Generate realistic SKU data matching the reference
export const generateEnhancedSKUData = (count: number = 50): EnhancedPerformanceData[] => {
  const skuData = [
    {
      sku: 'BEA14C-P-NB',
      category: 'Focus Group',
      subCategory: 'Mitten Booty Set',
      class: 'Rib MBS',
      badge: 'No Spend',
      badgeColor: 'gray'
    },
    {
      sku: 'BEU04D-C-NB',
      category: 'Focus Group',
      subCategory: 'Mitten Booty Set',
      class: 'Rib MBS',
      badge: 'Up to 15%',
      badgeColor: 'green'
    },
    {
      sku: 'BEU04E-C-NB',
      category: 'Focus Group',
      subCategory: 'Mitten Booty Set',
      class: 'Rib MBS',
      badge: '15% to 25%',
      badgeColor: 'orange'
    },
    {
      sku: 'BEU05A-C-NB',
      category: 'Focus Group',
      subCategory: 'Mitten Booty Set',
      class: 'Picot MBS',
      badge: '25% to 40%',
      badgeColor: 'blue'
    },
    {
      sku: 'BEU05B-C-NB',
      category: 'Focus Group',
      subCategory: 'Mitten Booty Set',
      class: 'Picot MBS',
      badge: '40% to 60%',
      badgeColor: 'red'
    },
    {
      sku: 'BEU05C-C-NB',
      category: 'Focus Group',
      subCategory: 'Mitten Booty Set',
      class: 'Picot MBS',
      badge: 'TACOS 60+',
      badgeColor: 'red'
    },
    {
      sku: 'BEU05D-C-NB',
      category: 'Focus Group',
      subCategory: 'Mitten Booty Set',
      class: 'Picot MBS',
      badge: 'No Spend',
      badgeColor: 'gray'
    },
    {
      sku: 'BEU05E-C-NB',
      category: 'Focus Group',
      subCategory: 'Mitten Booty Set',
      class: 'Picot MBS',
      badge: 'Up to 15%',
      badgeColor: 'green'
    }
  ];
  
  const categories = ['Focus Group', 'Baby Care', 'Health', 'Beauty'];
  const subCategories = ['Mitten Booty Set', 'Baby Formula', 'Vitamins', 'Skincare'];
  const classes = ['Rib MBS', 'Picot MBS', 'Premium', 'Basic'];
  
  return Array.from({ length: count }, (_, index) => {
    const baseData = index < skuData.length ? skuData[index] : {
      sku: `SKU-${String(index + 1).padStart(3, '0')}`,
      category: categories[index % categories.length],
      subCategory: subCategories[index % subCategories.length],
      class: classes[index % classes.length]
    };
    
    const baseUnits = Math.floor(Math.random() * 100);
    const baseRevenue = baseUnits * (50 + Math.random() * 200);
    const baseAdSpend = baseRevenue * (0.1 + Math.random() * 0.3);
    
    // For predefined SKUs, use their existing badge and generate matching TACOS
    // For new SKUs, generate TACOS-based badge and color
    let badge, badgeColor, tacosValue;
    
    if (index < skuData.length && 'badge' in baseData && 'badgeColor' in baseData) {
      // Use predefined badge and generate matching TACOS value
      badge = (baseData as any).badge;
      badgeColor = (baseData as any).badgeColor;
      
      // Generate TACOS value that matches the badge
      switch (badge) {
        case 'No Spend':
          tacosValue = 0;
          break;
        case 'Up to 15%':
          tacosValue = Math.random() * 15;
          break;
        case '15% to 25%':
          tacosValue = 15 + Math.random() * 10;
          break;
        case '25% to 40%':
          tacosValue = 25 + Math.random() * 15;
          break;
        case '40% to 60%':
          tacosValue = 40 + Math.random() * 20;
          break;
        case 'TACOS 60+':
          tacosValue = 60 + Math.random() * 20;
          break;
        default:
          tacosValue = Math.random() * 60;
      }
    } else {
      // Generate new TACOS-based badge and color
      tacosValue = Math.random() * 60;
      const badgeData = getTacosBadgeAndColor(tacosValue);
      badge = badgeData.badge;
      badgeColor = badgeData.badgeColor;
    }
    
    return {
      ...baseData,
      unitsSold: {
        current: baseUnits,
        last: Math.floor(baseUnits * (0.7 + Math.random() * 0.6)),
        projected: Math.floor(baseUnits * (0.8 + Math.random() * 0.4)),
        trend: (Math.random() - 0.5) * 60
      },
      salesVelocity: `${(Math.random() * 5).toFixed(2)}/day`,
      revenue: {
        current: baseRevenue,
        last: baseRevenue * (0.7 + Math.random() * 0.6),
        projected: baseRevenue * (0.8 + Math.random() * 0.4),
        trend: (Math.random() - 0.5) * 50
      },
      adSpend: {
        current: baseAdSpend,
        last: baseAdSpend * (0.7 + Math.random() * 0.6),
        projected: baseAdSpend * (0.8 + Math.random() * 0.4),
        trend: (Math.random() - 0.5) * 40
      },
      roas: {
        current: 1 + Math.random() * 4,
        last: 1 + Math.random() * 4,
        projected: 1 + Math.random() * 4,
        trend: (Math.random() - 0.5) * 30
      },
      acos: {
        current: Math.random() * 50,
        last: Math.random() * 50,
        projected: Math.random() * 50,
        trend: (Math.random() - 0.5) * 25
      },
      tacos: {
        current: tacosValue,
        last: Math.random() * 60,
        projected: Math.random() * 60,
        trend: (Math.random() - 0.5) * 30
      },
      issues: Math.random() > 0.8 ? ['Low Stock', 'High TACOS', 'Low ROAS'][Math.floor(Math.random() * 3)] : undefined,
      stock: Math.random() > 0.3 ? Math.floor(Math.random() * 1000) : undefined,
      badge,
      badgeColor
    };
  });
};

// Generate enhanced category data
export const generateEnhancedCategoryData = (count: number = 25): EnhancedPerformanceData[] => {
  const categories = [
    'Baby Formula & Food', 'Diapers & Wipes', 'Baby Gear', 'Baby Clothing',
    'Baby Safety', 'Baby Health', 'Baby Toys', 'Feeding Accessories'
  ];
  
  return Array.from({ length: count }, (_, index) => {
    const category = categories[index % categories.length];
    const baseUnits = Math.floor(Math.random() * 500) + 100;
    const baseRevenue = baseUnits * (30 + Math.random() * 150);
    const baseAdSpend = baseRevenue * (0.15 + Math.random() * 0.25);
    const tacosValue = 10 + Math.random() * 40;
    const { badge, badgeColor } = getTacosBadgeAndColor(tacosValue);
    
    return {
      sku: `CAT-${index + 1}`,
      category: category,
      subCategory: `Sub-${category}`,
      class: 'Category',
      unitsSold: {
        current: baseUnits,
        last: Math.floor(baseUnits * (0.8 + Math.random() * 0.4)),
        projected: Math.floor(baseUnits * (0.9 + Math.random() * 0.2)),
        trend: (Math.random() - 0.5) * 40
      },
      salesVelocity: `${(Math.random() * 10 + 5).toFixed(1)}/day`,
      revenue: {
        current: baseRevenue,
        last: baseRevenue * (0.8 + Math.random() * 0.4),
        projected: baseRevenue * (0.9 + Math.random() * 0.2),
        trend: (Math.random() - 0.5) * 35
      },
      adSpend: {
        current: baseAdSpend,
        last: baseAdSpend * (0.8 + Math.random() * 0.4),
        projected: baseAdSpend * (0.9 + Math.random() * 0.2),
        trend: (Math.random() - 0.5) * 30
      },
      roas: {
        current: 2 + Math.random() * 4,
        last: 2 + Math.random() * 4,
        projected: 2 + Math.random() * 4,
        trend: (Math.random() - 0.5) * 25
      },
      acos: {
        current: 15 + Math.random() * 35,
        last: 15 + Math.random() * 35,
        projected: 15 + Math.random() * 35,
        trend: (Math.random() - 0.5) * 20
      },
      tacos: {
        current: tacosValue,
        last: 10 + Math.random() * 40,
        projected: 10 + Math.random() * 40,
        trend: (Math.random() - 0.5) * 25
      },
      stock: Math.floor(Math.random() * 5000) + 1000,
      badge,
      badgeColor
    };
  });
};

// Generate other enhanced data types
export const generateEnhancedSubCategoryData = (count: number = 30): EnhancedPerformanceData[] => {
  return generateEnhancedCategoryData(count).map((item, index) => ({
    ...item,
    sku: `SUB-${index + 1}`,
    category: 'Sub Category',
    class: 'Sub Category'
  }));
};

export const generateEnhancedClassData = (count: number = 15): EnhancedPerformanceData[] => {
  return generateEnhancedCategoryData(count).map((item, index) => ({
    ...item,
    sku: `CLS-${index + 1}`,
    category: 'Class',
    class: 'Class Performance'
  }));
};

export const generateEnhancedSubClassData = (count: number = 20): EnhancedPerformanceData[] => {
  return generateEnhancedCategoryData(count).map((item, index) => ({
    ...item,
    sku: `SCLS-${index + 1}`,
    category: 'Sub Class',
    class: 'Sub Class Performance'
  }));
};
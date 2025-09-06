// Product Catalog API endpoints
import  api  from '@/lib/api';

export interface ProductCatalogItem {
  id?: string;
  sku: string;
  asin?: string;
  shortdescription: string;
  purchasecost?: number;
  mrp?: number;
  category: string;
  subcategory: string;
  class: string;
  subclass?: string;
  division?: string;
  producttype?: string;
  status?: string;
}

export interface ProductCatalogResponse {
  success: boolean;
  data: ProductCatalogItem[];
  message: string;
  total?: number;
  page?: number;
  limit?: number;
}

export interface ProductUpdateRequest {
  sku: string;
  updates: Partial<Omit<ProductCatalogItem, 'sku'>>;
}

export interface ImportResponse {
  updated: number;
  errors: string[];
  success: boolean;
}

// Backend response structure for filters
export interface FilterOptionsResponse {
  success: boolean;
  data: Array<{
    category: string;
    subcategory: string;
    class: string;
    subclass: string;
    division: string | null;
    producttype: string | null;
  }>;
  message: string;
}

const API_BASE = '/api/product-catalog';

// Get token from localStorage
const getAuthHeaders = () => {
  const token = localStorage.getItem('token');
  return {
    'Content-Type': 'application/json',
    'Authorization': token ? `Bearer ${token}` : '',
  };
};

// Fetch all products
export const fetchProductCatalog = async (params?: {
  search?: string;
  category?: string;
  subcategory?: string;
  class?: string;
  subclass?:string;
  division?:string;
  producttype?:string;
  page?: number;
  limit?: number;
}): Promise<ProductCatalogResponse> => {
  try {
    const queryParams = new URLSearchParams();
    
    if (params?.search) queryParams.append('search', params.search);
    if (params?.category && params.category !== 'all') queryParams.append('category', params.category);
    if (params?.subcategory && params.subcategory !== 'all') queryParams.append('subcategory', params.subcategory);
    if (params?.class && params.class !== 'all') queryParams.append('class', params.class);
    if (params?.subclass && params.subclass !== 'all') queryParams.append('subclass', params.subclass);
    if (params?.division && params.division !== 'all') queryParams.append('division', params.division);
    if (params?.producttype && params.producttype !== 'all') queryParams.append('productType', params.producttype);
    if (params?.page) queryParams.append('page', params.page.toString());
    if (params?.limit) queryParams.append('limit', params.limit.toString());

    const url = `${API_BASE}${queryParams.toString() ? `?${queryParams.toString()}` : ''}`;
    
    const response = await api.get(url);
    const result: ProductCatalogResponse = response.data;
    
    if (result.success && result.data) {
      return result;
    } else {
      throw new Error(result.message || 'Failed to fetch product catalog');
    }
  } catch (error) {
    console.error('Error fetching product catalog:', error);
    throw error;
  }
};

// Save or update product (unified API) - can handle single or bulk
export const saveUpdateProduct = async (productData: ProductCatalogItem | ProductCatalogItem[]): Promise<{
  success: boolean;
  data: {
    total: number;
    successful: number;
    failed: any[];
  };
  message?: string;
}> => {
  try {
    const response = await api.post(`${API_BASE}/save_update`, productData);
    const result = response.data;
    
    if (result.success) {
      return result;
    } else {
      throw new Error(result.message || 'Failed to save/update product');
    }
  } catch (error) {
    console.error('Error saving/updating product:', error);
    throw error;
  }
};

// Update a single product
export const updateProduct = async (sku: string, updates: Partial<Omit<ProductCatalogItem, 'sku'>>): Promise<ProductCatalogItem> => {
  const response = await fetch(`${API_BASE}/${sku}`, {
    method: 'PUT',
    headers: getAuthHeaders(),
    body: JSON.stringify(updates),
  });

  if (!response.ok) {
    throw new Error(`Failed to update product: ${response.statusText}`);
  }

  return response.json();
};

// Bulk update products
export const bulkUpdateProducts = async (updates: ProductUpdateRequest[]): Promise<{ updated: number; errors: string[] }> => {
  const response = await fetch(`${API_BASE}/bulk-update`, {
    method: 'PUT',
    headers: getAuthHeaders(),
    body: JSON.stringify({ updates }),
  });

  if (!response.ok) {
    throw new Error(`Failed to bulk update products: ${response.statusText}`);
  }

  return response.json();
};

// Export products to CSV
export const exportProductsCSV = async (): Promise<Blob> => {
  const response = await fetch(`${API_BASE}/export`, {
    headers: {
      'Authorization': localStorage.getItem('token') ? `Bearer ${localStorage.getItem('token')}` : '',
    },
  });

  if (!response.ok) {
    throw new Error(`Failed to export CSV: ${response.statusText}`);
  }

  return response.blob();
};

// Import products from CSV
export const importProductsCSV = async (file: File): Promise<ImportResponse> => {
  const formData = new FormData();
  formData.append('file', file);

  const response = await fetch(`${API_BASE}/import`, {
    method: 'POST',
    headers: {
      'Authorization': localStorage.getItem('token') ? `Bearer ${localStorage.getItem('token')}` : '',
    },
    body: formData,
  });

  if (!response.ok) {
    throw new Error(`Failed to import CSV: ${response.statusText}`);
  }

  return response.json();
};

// Get filter options (categories, sub-categories, etc.)
export const getFilterOptions = async (): Promise<{
  categories: string[];
  subCategories: string[];
  classes: string[];
  subClasses: string[];
  divisions: string[];
  productTypes: string[];
}> => {
  try {
    const response = await api.get(`${API_BASE}/filters`);
    const result: FilterOptionsResponse = response.data;
    
    if (result.success && result.data) {
      // Transform the backend response to match UI expectations
      const categories = [...new Set(result.data.map(item => item.category))];
      const subCategories = [...new Set(result.data.map(item => item.subcategory))];
      const classes = [...new Set(result.data.map(item => item.class))];
      const subClasses = [...new Set(result.data.map(item => item.subclass).filter(Boolean))];
      const divisions = [...new Set(result.data.map(item => item.division).filter(Boolean))];
      const productTypes = [...new Set(result.data.map(item => item.producttype).filter(Boolean))];
      
      return {
        categories,
        subCategories,
        classes,
        subClasses,
        divisions,
        productTypes
      };
    } else {
      throw new Error(result.message || 'Failed to fetch filter options');
    }
  } catch (error) {
    console.error('Error fetching filter options:', error);
    throw error;
  }
};
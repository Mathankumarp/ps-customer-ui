// Product Catalog API endpoints

export interface ProductCatalogItem {
  sku: string;
  asin?: string;
  description: string;
  purchaseCost?: number;
  mrp?: number;
  status?: string;
  category: string;
  subCategory: string;
  class: string;
  subClass?: string;
  division?: string;
}

export interface ProductCatalogResponse {
  products: ProductCatalogItem[];
  total: number;
  page: number;
  limit: number;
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
  subCategory?: string;
  class?: string;
  page?: number;
  limit?: number;
}): Promise<ProductCatalogResponse> => {
  const queryParams = new URLSearchParams();
  
  if (params?.search) queryParams.append('search', params.search);
  if (params?.category && params.category !== 'all') queryParams.append('category', params.category);
  if (params?.subCategory && params.subCategory !== 'all') queryParams.append('subCategory', params.subCategory);
  if (params?.class && params.class !== 'all') queryParams.append('class', params.class);
  if (params?.page) queryParams.append('page', params.page.toString());
  if (params?.limit) queryParams.append('limit', params.limit.toString());

  const url = `${API_BASE}${queryParams.toString() ? `?${queryParams.toString()}` : ''}`;
  
  const response = await fetch(url, {
    headers: getAuthHeaders(),
  });

  if (!response.ok) {
    throw new Error(`Failed to fetch product catalog: ${response.statusText}`);
  }

  return response.json();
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
}> => {
  const response = await fetch(`${API_BASE}/filters`, {
    headers: getAuthHeaders(),
  });

  if (!response.ok) {
    throw new Error(`Failed to fetch filter options: ${response.statusText}`);
  }

  return response.json();
};
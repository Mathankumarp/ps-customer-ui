import axios from 'axios';
import { useAuthStore } from '@/store/auth';
import { LoginCredentials, DashboardData } from '@/types';
import { SKUPerformanceResponse, CategoryPerformanceData, PerformanceParams, SKUPerformanceData } from '@/types/skuPerformance';
import { AdAnalyticsParams } from '@/types/adAnalytics';
import Cookies from 'js-cookie';
import { isTokenExpired } from '@/lib/tokenUtils';

// API Configuration - easily changeable for different environments
const API_CONFIG = {
  BASE_URL: 'http://localhost:5000',
  TIMEOUT: 100000,
  RETRY_ATTEMPTS: 2,
  RETRY_DELAY: 1000,
};

const api = axios.create({
  baseURL: API_CONFIG.BASE_URL,
  timeout: API_CONFIG.TIMEOUT,
});

// Request interceptor to add auth token from cookies
api.interceptors.request.use((config) => {
  const token = Cookies.get('auth_token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Response interceptor to handle auth errors and token validation
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      console.log('Received 401 response, token may be expired');
      
      // Check if we have a token and if it's expired
      const token = Cookies.get('auth_token');
      if (token && isTokenExpired(token)) {
        console.log('Token is expired, logging out');
      } else {
        console.log('Token validation failed on server');
      }
      
      // Clear auth state and redirect to login
      useAuthStore.getState().logout();
      if (typeof window !== 'undefined') {
        window.location.href = '/login';
      }
    }
    return Promise.reject(error);
  }
);

// Check token on app load and logout if no token exists or is expired
export const checkAuthToken = () => {
  const token = Cookies.get('auth_token');
  if (!token) {
    useAuthStore.getState().logout();
    return false;
  }
  
  // Check if token is expired
  if (isTokenExpired(token)) {
    console.log('Stored token is expired, logging out');
    useAuthStore.getState().logout();
    return false;
  }
  
  return true;
};

// Utility function for retry logic
const retryRequest = async (fn: () => Promise<any>, retries: number = API_CONFIG.RETRY_ATTEMPTS): Promise<any> => {
  try {
    return await fn();
  } catch (error) {
    if (retries > 0) {
      console.warn(`API request failed, retrying... (${retries} attempts left)`);
      await new Promise(resolve => setTimeout(resolve, API_CONFIG.RETRY_DELAY));
      return retryRequest(fn, retries - 1);
    }
    throw error;
  }
};

// Utility function to check if we should use mock data
const shouldUseMockData = (error: any): boolean => {
  // Use mock data for network errors, timeouts, or server errors
  return !error.response || 
         error.code === 'ECONNREFUSED' || 
         error.code === 'ENOTFOUND' ||
         error.code === 'ETIMEDOUT' ||
         error.response?.status >= 500;
};

export const authApi = {
  login: async (credentials: LoginCredentials) => {
    try {
      console.log('Making login API call to:', `${API_CONFIG.BASE_URL}/api/auth/login`);
      console.log('Login credentials:', { email: credentials.email });
      
      // Call your backend API for authentication
      const response = await retryRequest(() => api.post('/api/auth/login', credentials));
      
      console.log('Login API response:', response.data);
      
      // Handle the actual response structure from your backend
      const responseData = response.data.data || response.data;
      
      // Extract token and user info from your backend response format
      const token = responseData.auth_token;
      const userEmail = responseData.auth_user;
      
      if (!token || !userEmail) {
        console.error('Missing token or user in response:', responseData);
        throw new Error('Invalid response from server');
      }
      
      // Create user object from the email
      const user = {
        id: userEmail, // Using email as ID since backend doesn't provide separate ID
        email: userEmail,
        name: userEmail.split('@')[0] // Extract name from email
      };
      
      console.log('Processed auth data:', { user, token });
      
      return { user, token };
    } catch (error) {
      console.error('Login API failed:', error);
      
      // Fallback to mock for demo if backend is not available
      if (credentials.email === 'admin@profitstory.com' && credentials.password === 'password') {
        console.log('Using fallback mock data for demo credentials');
        return {
          user: { id: '1', email: credentials.email, name: 'Demo User' },
          token: 'mock-jwt-token-' + Date.now()
        };
      }
      
      throw error;
    }
  },
};

export const dashboardApi = {
  // Get filter options API endpoint
  getFilterOptions: async () => {
    try {
      const response = await retryRequest(() => api.get('/api/dashboard/filter-options'));
      return response.data;
    } catch (error) {
      console.warn('Failed to fetch filter options from API, using mock data:', error);
      
      // Return mock filter options as fallback
      return {
        categories: ['Baby Care', 'Feeding', 'Toys', 'Clothing', 'Safety'],
        subCategories: ['Diapers', 'Bottles', 'Strollers', 'Car Seats', 'Monitors'],
        productTypes: ['Premium', 'Standard', 'Eco-Friendly', 'Organic'],
        currencies: ['INR', 'USD', 'EUR']
      };
    }
  },

  // Direct SKU Performance API endpoint
  getSKUPerformance: async (params?: PerformanceParams): Promise<SKUPerformanceResponse> => {
    try {
      console.log('Fetching SKU performance data with params:', params);
      
      const queryParams = new URLSearchParams();
      if (params?.page) queryParams.append('page', params.page.toString());
      if (params?.limit) queryParams.append('limit', params.limit.toString());
      if (params?.search) queryParams.append('search', params.search);
      if (params?.sortBy) queryParams.append('sortBy', params.sortBy);
      if (params?.sortDirection) queryParams.append('sortDirection', params.sortDirection);
      if (params?.filters) {
        Object.entries(params.filters).forEach(([key, value]) => {
          if (value) queryParams.append(key, value.toString());
        });
      }

      const response = await retryRequest(() => 
        api.get(`/api/performance/sku?${queryParams}`)
      );
      
      return response.data;
    } catch (error) {
      console.error('Error fetching SKU performance data:', error);
      
      if (shouldUseMockData(error as any)) {
        console.log('Using mock data for SKU performance');
        
        // Generate mock SKU performance data
        const mockSKUData: SKUPerformanceData[] = [
          {
            sku: 'SKU-001-BABY-FOOD',
            category: 'Baby Formula & Food',
            subCategory: 'Organic Formula',
            class: 'Premium',
            unitsSold: { current: 245, last: 198, projected: 280, trend: 23.7 },
            salesVelocity: '8.2 units/day',
            revenue: { current: 22050, last: 17820, projected: 25200, trend: 23.7 },
            adSpend: { current: 7766.50, last: 6276.60, projected: 8800, trend: 23.7 },
            roas: { current: 2.84, last: 2.84, projected: 2.86, trend: 0.7 },
            acos: { current: 35.2, last: 35.2, projected: 35.0, trend: -0.6 },
            tacos: { current: 35.2, last: 31.7, projected: 35.0, trend: 11.0 },
            issues: 'High TACOS',
            stock: '245',
            badge: 'Needs Attention',
            badgeColor: 'red'
          },
          {
            sku: 'SKU-002-DIAPERS',
            category: 'Diapers & Wipes',
            subCategory: 'Premium Diapers',
            class: 'Hero',
            unitsSold: { current: 1254, last: 1108, projected: 1400, trend: 13.2 },
            salesVelocity: '42.1 units/day',
            revenue: { current: 156780, last: 138450, projected: 175000, trend: 13.2 },
            adSpend: { current: 28987.40, last: 25574.80, projected: 32500, trend: 13.3 },
            roas: { current: 5.41, last: 5.41, projected: 5.38, trend: -0.6 },
            acos: { current: 18.5, last: 18.5, projected: 18.6, trend: 0.5 },
            tacos: { current: 18.5, last: 23.1, projected: 18.6, trend: -19.9 },
            issues: 'None',
            stock: '856',
            badge: 'Top Performer',
            badgeColor: 'green'
          }
        ];
        
        // Apply search filter if provided
        let filteredData = mockSKUData;
        if (params?.search) {
          const searchTerm = params.search.toLowerCase();
          filteredData = mockSKUData.filter((item: any) => 
            item.sku?.toLowerCase().includes(searchTerm) ||
            item.category?.toLowerCase().includes(searchTerm) ||
            item.subCategory?.toLowerCase().includes(searchTerm)
          );
        }
        
        // Apply pagination
        const page = params?.page || 1;
        const limit = params?.limit || 10;
        const startIndex = (page - 1) * limit;
        const paginatedData = filteredData.slice(startIndex, startIndex + limit);
        
        return {
          data: paginatedData,
          total: filteredData.length,
          page,
          limit,
          totalPages: Math.ceil(filteredData.length / limit),
          isLiveData: false
        };
      }
      
      throw error;
    }
  },

  getConnectedApps: async () => {
    try {
      const response = await retryRequest(() => api.get('/api/connected-apps'));
      return response.data;
    } catch (error) {
      console.log('Connected apps API failed, using mock data');
      // Return mock connected apps data
      return {
        apps: [
          {
            id: '1',
            name: 'GOLI SODA SUSTAINABLE SOLUTIONS PRIVATE LIMITED',
            appType: 'Seller Account',
            region: 'Europe (eu)',
            sellerId: 'A2RQ0RQS8T9BQK'
          },
          {
            id: '2',
            name: 'GOLI SODA SUSTAINABLE SOLUTIONS PRIVATE LIMITED',
            appType: 'Ad Account',
            region: 'Europe (EU)',
            sellerId: 'A2RQ0RQS8T9BQK'
          }
        ]
      };
    }
  },

  getDashboardData: async (): Promise<DashboardData & { isLiveData?: boolean }> => {
    try {
      console.log('Attempting to fetch live dashboard data from:', API_CONFIG.BASE_URL);
      const response = await retryRequest(() => api.get('/api/dashboard/overview'));
      console.log('Live dashboard data loaded successfully');
      console.log('API Response structure:', JSON.stringify(response.data, null, 2));
      return { ...response.data, isLiveData: true };
    } catch (error) {
      console.warn('Live dashboard API failed, falling back to mock data:', error);
      
      if (shouldUseMockData(error)) {
        console.log('Using mock dashboard data as fallback');
        // Show user notification that we're using fallback data
        if (typeof window !== 'undefined') {
          // You can dispatch a toast notification here if needed
          console.warn('⚠️ Using offline data - Live data unavailable');
        }
        return { ...mockDashboardData, isLiveData: false };
      }
      
      throw error;
    }
  },

  // New method to get dashboard data with filters
  getDashboardDataWithFilters: async (filters: {
    categories?: string[];
    subCategories?: string[];
    productTypes?: string[];
    currency?: string[];
    dateRange?: {
      startDate: string;
      endDate: string;
    };
    search?: string;
    issueFilter?: string;
    tacosFilter?: string;
  }): Promise<DashboardData & { isLiveData?: boolean }> => {
    try {
      console.log('Attempting to fetch filtered dashboard data from:', API_CONFIG.BASE_URL);
      
      // Build query parameters
      const queryParams = new URLSearchParams();
      if (filters.search) queryParams.append('search', filters.search);
      if (filters.categories && filters.categories.length > 0) {
        queryParams.append('categories', filters.categories.join(','));
      }
      if (filters.subCategories && filters.subCategories.length > 0) {
        queryParams.append('subCategories', filters.subCategories.join(','));
      }
      if (filters.productTypes && filters.productTypes.length > 0) {
        queryParams.append('productTypes', filters.productTypes.join(','));
      }
      if (filters.currency && filters.currency.length > 0) {
        queryParams.append('currency', filters.currency.join(','));
      }
      if (filters.dateRange) {
        queryParams.append('startDate', filters.dateRange.startDate);
        queryParams.append('endDate', filters.dateRange.endDate);
      }
      if (filters.issueFilter) {
        queryParams.append('issueFilter', filters.issueFilter);
      }
      if (filters.tacosFilter) {
        queryParams.append('tacosFilter', filters.tacosFilter);
      }

      const response = await retryRequest(() => 
        api.get(`/api/dashboard/overview?${queryParams.toString()}`)
      );
      
      console.log('Live filtered dashboard data loaded successfully');
      return { ...response.data, isLiveData: true };
    } catch (error) {
      console.warn('Live filtered dashboard API failed, falling back to filtered mock data:', error);
      
      if (shouldUseMockData(error)) {
        console.log('Using filtered mock dashboard data as fallback');
        
        // Apply filters to mock data
        const filteredMockData = applyFiltersToMockData(mockDashboardData, filters);
        
        if (typeof window !== 'undefined') {
          console.warn('⚠️ Using offline filtered data - Live data unavailable');
        }
        return { ...filteredMockData, isLiveData: false };
      }
      
      throw error;
    }
  },

  // Performance data APIs with fallback
  getPerformanceData: async (
    type: 'sku' | 'category' | 'subcategory' | 'class' | 'subclass',
    params?: {
      page?: number;
      limit?: number;
      search?: string;
      filters?: Record<string, any>;
    }
  ) => {
    try {
      const queryParams = new URLSearchParams();
      if (params?.page) queryParams.append('page', params.page.toString());
      if (params?.limit) queryParams.append('limit', params.limit.toString());
      if (params?.search) queryParams.append('search', params.search);
      if (params?.filters) queryParams.append('filters', JSON.stringify(params.filters));

      const response = await retryRequest(() => 
        api.get(`/api/performance/${type}?${queryParams.toString()}`)
      );
      return { ...response.data, isLiveData: true };
    } catch (error) {
      console.warn(`Performance ${type} API failed, using enhanced mock data:`, error);
      
      if (shouldUseMockData(error)) {
        // Import and return appropriate mock data based on type
        const { 
          generateEnhancedSKUData, 
          generateEnhancedCategoryData,
          generateEnhancedSubCategoryData,
          generateEnhancedClassData,
          generateEnhancedSubClassData
        } = await import('@/lib/enhancedMockData');
        
        let mockData;
        switch (type) {
          case 'sku':
            mockData = generateEnhancedSKUData(params?.limit || 50);
            break;
          case 'category':
            mockData = generateEnhancedCategoryData(params?.limit || 25);
            break;
          case 'subcategory':
            mockData = generateEnhancedSubCategoryData(params?.limit || 30);
            break;
          case 'class':
            mockData = generateEnhancedClassData(params?.limit || 15);
            break;
          case 'subclass':
            mockData = generateEnhancedSubClassData(params?.limit || 20);
            break;
          default:
            mockData = generateEnhancedSKUData(params?.limit || 50);
        }
        
        return {
          data: mockData,
          pagination: {
            total: mockData.length,
            page: params?.page || 1,
            limit: params?.limit || mockData.length,
            totalPages: Math.ceil(mockData.length / (params?.limit || mockData.length))
          },
          isLiveData: false
        };
      }
      
      throw error;
    }
  },

  // Get dashboard currency options API endpoint
  getDashboardCurrency: async () => {
    try {
      const response = await retryRequest(() => api.get('/api/dashboard_currency'));
      console.log('Dashboard currency response:', response.data);
      
      // Extract currencies from response.data array and filter out null values
      const currencies = response.data.data
        ?.filter((item: any) => item.currency !== null)
        ?.map((item: any) => item.currency)
        ?.filter(Boolean) || ['INR', 'USD', 'EUR'];
      
      return {
        currencies,
        defaultCurrency: currencies[0] || 'INR'
      };
    } catch (error) {
      console.warn('Failed to fetch dashboard currencies from API, using fallback currencies:', error);
      
      // Return fallback currencies as fallback
      return {
        currencies: ['INR', 'USD', 'EUR'],
        defaultCurrency: 'INR'
      };
    }
  },

  // Ad Analytics APIs
  getAdAnalyticsData: async (params?: AdAnalyticsParams) => {
    try {
      console.log('Fetching ad analytics data with params:', params);
      
      const queryParams = new URLSearchParams();
      if (params?.page) queryParams.append('page', params.page.toString());
      if (params?.limit) queryParams.append('limit', params.limit.toString());
      if (params?.search) queryParams.append('search', params.search);
      if (params?.currency_code) queryParams.append('currency_code', params.currency_code);
      if (params?.sortBy) queryParams.append('sortBy', params.sortBy);
      if (params?.sortDirection) queryParams.append('sortDirection', params.sortDirection);
      if (params?.filters) {
        Object.entries(params.filters).forEach(([key, value]) => {
          if (value && value !== 'All Types' && value !== 'All Categories' && value !== 'All Sub-Categories' && value !== 'All Classes' && value !== 'All Sub-Classes' && value !== 'All SKUs') {
            queryParams.append(key, value);
          }
        });
      }

      const response = await retryRequest(() => 
        api.get(`/api/customer_adanalytics?${queryParams}`)
      );
      
      return { ...response.data.data, isLiveData: true };
    } catch (error) {
      console.error('Error fetching ad analytics data:', error);
      
      if (shouldUseMockData(error as any)) {
        console.log('Using mock data for ad analytics');
        
        // Generate mock ad analytics data
        const mockAdAnalyticsData = [
          {
            sku: "48-25EG-...",
            salesVelocity: "C 2.4 units/day\nL 1.6 units/day",
            revenue: "Month ₹22,050\nWeek ₹6,300\nDay ₹9,450",
            adSpend: "Month ₹1,023.92\nWeek ₹129.35\nDay ₹482.75",
            acos: "Month 11.7%\nWeek 6.6%\nDay 11.7%",
            roas: "Month 8.54x\nWeek 15.05x\nDay 8.52x",
            tacos: "Month 4.6%\nWeek 2.1%\nDay 5.1%",
            convRate: "Month 59.3%\nWeek 76.5%\nDay 60.0%",
            impressions: "Month 19,712\nWeek 4,751\nDay 12,441",
            campaigns: "2 (0)",
            category: "Baby Care",
            subCategory: "Scalp Care",
            class: "Premium",
            subClass: "Organic",
            productType: "Hero"
          },
          {
            sku: "49-30XL-...",
            salesVelocity: "C 1.8 units/day\nL 2.2 units/day",
            revenue: "Month ₹18,450\nWeek ₹5,200\nDay ₹7,800",
            adSpend: "Month ₹892.15\nWeek ₹115.20\nDay ₹420.50",
            acos: "Month 10.5%\nWeek 5.8%\nDay 10.2%",
            roas: "Month 9.12x\nWeek 17.25x\nDay 9.05x",
            tacos: "Month 4.1%\nWeek 1.9%\nDay 4.8%",
            convRate: "Month 62.1%\nWeek 78.2%\nDay 63.5%",
            impressions: "Month 21,845\nWeek 5,120\nDay 13,650",
            campaigns: "3 (1)",
            category: "Electronics",
            subCategory: "Mobile Phones",
            class: "Standard",
            subClass: "Mid-Range",
            productType: "Potential"
          }
        ];
        
        // Apply filters
        let filteredData = mockAdAnalyticsData;
        
        if (params?.filters) {
          const { productType, category, subCategory, class: classFilter, subClass, sku } = params.filters;
          
          filteredData = mockAdAnalyticsData.filter(item => {
            if (productType && productType !== 'All Types' && !item.productType.includes(productType)) return false;
            if (category && category !== 'All Categories' && !item.category.includes(category)) return false;
            if (subCategory && subCategory !== 'All Sub-Categories' && !item.subCategory.includes(subCategory)) return false;
            if (classFilter && classFilter !== 'All Classes' && !item.class.includes(classFilter)) return false;
            if (subClass && subClass !== 'All Sub-Classes' && !item.subClass.includes(subClass)) return false;
            if (sku && sku !== 'All SKUs' && !item.sku.includes(sku)) return false;
            return true;
          });
        }
        
        // Apply search filter
        if (params?.search) {
          const searchTerm = params.search.toLowerCase();
          filteredData = filteredData.filter(item => 
            item.sku.toLowerCase().includes(searchTerm) ||
            item.category.toLowerCase().includes(searchTerm) ||
            item.subCategory.toLowerCase().includes(searchTerm)
          );
        }
        
        // Apply pagination
        const page = params?.page || 1;
        const limit = params?.limit || 10;
        const startIndex = (page - 1) * limit;
        const paginatedData = filteredData.slice(startIndex, startIndex + limit);
        
        return {
          data: paginatedData,
          metrics: [
            {
              title: "Total Revenue",
              value: "₹35,563.54",
              current: "₹35,563.54",
              last: "₹45,446.65",
              change: "+21.7%",
              changeType: "increase"
            },
            {
              title: "Units Sold",
              value: "105",
              current: "105",
              last: "151",
              change: "-30.5%",
              changeType: "decrease"
            },
            {
              title: "Avg ACOS",
              value: "19.92%",
              current: "19.92%",
              last: "47.18%",
              change: "-57.8%",
              changeType: "decrease"
            },
            {
              title: "Avg ROAS",
              value: "5.02x",
              current: "5.02x",
              last: "2.12x",
              change: "+2.90",
              changeType: "increase"
            },
            {
              title: "Avg TACOS",
              value: "7.20%",
              current: "7.20%",
              last: "15.06%",
              change: "-52.3%",
              changeType: "decrease"
            },
            {
              title: "Underperformers",
              value: "4",
              current: "4",
              last: "-",
              change: "",
              changeType: "increase"
            }
          ],
          total: filteredData.length,
          page,
          limit,
          totalPages: Math.ceil(filteredData.length / limit),
          isLiveData: false
        };
      }
      
      throw error;
    }
  },

  getCampaignDetails: async (sku: string, currency?: string) => {
    try {
      console.log('Fetching campaign details for SKU:', sku, 'with currency:', currency);
      
      const queryParams = new URLSearchParams();
      if (currency) {
        queryParams.append('currency_code', currency);
      }
      
      const response = await retryRequest(() => 
        api.get(`/api/campaigns/${encodeURIComponent(sku)}?${queryParams}`)
      );
      
      return { ...response.data.data, isLiveData: true };
    } catch (error) {
      console.error('Error fetching campaign details:', error);
      
      if (shouldUseMockData(error as any)) {
        console.log('Using mock campaign details data');
        
        // Mock campaign details data
        const mockCampaignDetails = {
          [sku]: [
            {
              name: "Ps_KT_scalpcare 100ml",
              status: "ENABLED" as const,
              statusLabel: "SPONSORED_PRODUCTS" as const,
              timeframes: [
                {
                  timeframe: "Last 30 Days",
                  unitsSold: 2,
                  spend: "₹371.88",
                  revenue: "₹450",
                  tacos: "82.6%",
                  tacosColor: "red" as const, 
                  roas: "1.21x",
                  roasColor: "red" as const
                },
                {
                  timeframe: "Last 7 Days",
                  unitsSold: 0,
                  spend: "₹43.27",
                  revenue: "₹0",
                  tacos: "0.0%",
                  tacosColor: "green" as const,
                  roas: "0.00x",
                  roasColor: "red" as const
                },
                {
                  timeframe: "Yesterday",
                  unitsSold: 0,
                  spend: "₹43.27",
                  revenue: "₹0",
                  tacos: "0.0%",
                  tacosColor: "green" as const,
                  roas: "0.00x",
                  roasColor: "red" as const
                }
              ],
              adGroups: [
                {
                  name: "Ad Group - 18/4/2025 11:03:14.699",
                  keywords: ["close-match", "complements", "substitutes"]
                }
              ]
            },
            {
              name: "Ps_AT_Scalpcare200ml",
              status: "ENABLED" as const,
              statusLabel: "SPONSORED_PRODUCTS" as const,
              timeframes: [
                {
                  timeframe: "Last 30 Days",
                  unitsSold: 2,
                  spend: "₹240.26",
                  revenue: "₹450",
                  tacos: "53.4%",
                  tacosColor: "red" as const,
                  roas: "1.87x",
                  roasColor: "green" as const
                },
                {
                  timeframe: "Last 7 Days",
                  unitsSold: 1,
                  spend: "₹8.16",
                  revenue: "₹225",
                  tacos: "3.6%",
                  tacosColor: "green" as const,
                  roas: "27.57x",
                  roasColor: "green" as const
                },
                {
                  timeframe: "Yesterday",
                  unitsSold: 0,
                  spend: "₹6.11",
                  revenue: "₹0",
                  tacos: "0.0%",
                  tacosColor: "green" as const,
                  roas: "0.00x",
                  roasColor: "red" as const
                }
              ],
              adGroups: [
                {
                  name: "Ad Group - Premium Keywords",
                  keywords: ["premium", "scalp-care", "hair-growth"]
                }
              ]
            }
          ]
        };
        
        return {
          campaigns: mockCampaignDetails[sku] || [],
          isLiveData: false
        };
      }
      
      throw error;
    }
  },
};

// Utility function to apply filters to mock data
const applyFiltersToMockData = (
  data: DashboardData, 
  filters: {
    categories?: string[];
    subCategories?: string[];
    productTypes?: string[];
    currency?: string[];
    dateRange?: {
      startDate: string;
      endDate: string;
    };
    search?: string;
  }
): DashboardData => {
  // For mock data, we'll simulate filtering by returning a slightly modified dataset
  // In a real implementation, this would be handled by the backend
  const filteredData = { ...data };
  
  // If any filters are applied, simulate some data changes
  if (filters.categories?.length || filters.subCategories?.length || filters.productTypes?.length || filters.search) {
    // Simulate filtering by modifying some metrics to show filter effect
    filteredData.metrics = data.metrics.map(metric => ({
      ...metric,
      value: metric.title === 'Total Revenue' ? '$41,200' : metric.value, // Simulate filtered revenue
    }));
    
    // Filter product performance based on productTypes if provided
    if (filters.productTypes && filters.productTypes.length > 0) {
      filteredData.productPerformance = data.productPerformance.filter(product => 
        filters.productTypes!.some(type => 
          product.productType.toLowerCase().includes(type.replace('-', ' '))
        )
      );
    }
  }
  
  return filteredData;
};

// Mock API responses for demo
export const mockDashboardData: DashboardData = {
  metrics: [
    {
      title: 'Total Revenue',
      value: '$52,300',
      change: '+9.4%',
      changeType: 'increase',
      target: '$60,000',
      lastMonth: '$47,800',
      twoMonthsAgo: '$45,200',
      threeMonthsAgo: '$42,100'
    },
    {
      title: 'Units Sold',
      value: '2,847',
      change: '+7.3%',
      changeType: 'increase',
      target: '3,000',
      lastMonth: '2,654',
      twoMonthsAgo: '2,521',
      threeMonthsAgo: '2,398'
    },
    {
      title: 'Ad Spend',
      value: '$12,450',
      change: '+11.2%',
      changeType: 'increase',
      target: '$15,000',
      lastMonth: '$11,200',
      twoMonthsAgo: '$10,800',
      threeMonthsAgo: '$9,950'
    },
    {
      title: 'ROAS',
      value: '4.2x',
      change: '+10.5%',
      changeType: 'increase',
      target: '5.0x',
      lastMonth: '3.8x',
      twoMonthsAgo: '3.5x',
      threeMonthsAgo: '3.2x'
    },
    {
      title: 'TACOS',
      value: '18.5%',
      change: '-3.6%',
      changeType: 'decrease',
      target: '15.0%',
      lastMonth: '22.1%',
      twoMonthsAgo: '24.3%',
      threeMonthsAgo: '26.1%'
    },
    {
      title: 'Profit Margin',
      value: '26.2%',
      change: '+2.5%',
      changeType: 'increase',
      target: '30.0%',
      lastMonth: '23.7%',
      twoMonthsAgo: '21.5%',
      threeMonthsAgo: '19.8%'
    }
  ],
  productPerformance: [
    {
      productType: 'Hero',
      unitsSold: 1254,
      unitsTarget: 1500,
      revenue: 156780,
      revenueTarget: 180000,
      tacos: 18.5,
      tacosTarget: 15.0,
      avgUnitPrice: 125.0,
      adCostPerUnit: 23.1,
      badge: 'Top Performer',
      badgeColor: 'green',
      currentUnits: 1254,
      lastUnits: 1108,
      twoMonthsAgoUnits: 987,
      threeMonthsAgoUnits: 842,
      currentAdSpend: '₹28,987.40',
      lastAdSpend: '₹25,574.80',
      twoMonthsAgoAdSpend: '₹22,798.70',
      threeMonthsAgoAdSpend: '₹19,450.20',
      currentTacos: '18.5%',
      lastTacos: '23.1%',
      twoMonthsAgoTacos: '23.1%',
      threeMonthsAgoTacos: '23.1%',
      currentRoas: '5.41x',
      lastRoas: '4.33x',
      twoMonthsAgoRoas: '4.33x',
      threeMonthsAgoRoas: '4.33x',
      performanceChange: '+13.2'
    },
    {
      productType: 'Potential',
      unitsSold: 892,
      unitsTarget: 1200,
      revenue: 98420,
      revenueTarget: 120000,
      tacos: 22.3,
      tacosTarget: 18.0,
      avgUnitPrice: 110.3,
      adCostPerUnit: 24.6,
      badge: 'Growing',
      badgeColor: 'blue',
      currentUnits: 892,
      lastUnits: 756,
      twoMonthsAgoUnits: 678,
      threeMonthsAgoUnits: 589,
      currentAdSpend: '₹21,943.20',
      lastAdSpend: '₹18,597.60',
      twoMonthsAgoAdSpend: '₹16,680.80',
      threeMonthsAgoAdSpend: '₹14,489.40',
      currentTacos: '22.3%',
      lastTacos: '18.9%',
      twoMonthsAgoTacos: '19.5%',
      threeMonthsAgoTacos: '20.1%',
      currentRoas: '4.48x',
      lastRoas: '5.29x',
      twoMonthsAgoRoas: '5.12x',
      threeMonthsAgoRoas: '4.97x',
      performanceChange: '+18.0'
    },
    {
      productType: 'Others',
      unitsSold: 654,
      unitsTarget: 800,
      revenue: 72450,
      revenueTarget: 88000,
      tacos: 26.8,
      tacosTarget: 22.0,
      avgUnitPrice: 110.8,
      adCostPerUnit: 29.7,
      badge: 'Optimize',
      badgeColor: 'orange',
      currentUnits: 654,
      lastUnits: 587,
      twoMonthsAgoUnits: 523,
      threeMonthsAgoUnits: 467,
      currentAdSpend: '₹19,423.80',
      lastAdSpend: '₹17,433.90',
      twoMonthsAgoAdSpend: '₹15,533.10',
      threeMonthsAgoAdSpend: '₹13,869.90',
      currentTacos: '26.8%',
      lastTacos: '29.7%',
      twoMonthsAgoTacos: '29.7%',
      threeMonthsAgoTacos: '29.7%',
      currentRoas: '3.73x',
      lastRoas: '3.37x',
      twoMonthsAgoRoas: '3.37x',
      threeMonthsAgoRoas: '3.37x',
      performanceChange: '+11.4'
    },
    {
      productType: 'SPONSORED_DISPLAY',
      unitsSold: 245,
      unitsTarget: 400,
      revenue: 22050,
      revenueTarget: 36000,
      tacos: 35.2,
      tacosTarget: 25.0,
      avgUnitPrice: 90.0,
      adCostPerUnit: 31.7,
      badge: 'Needs Attention',
      badgeColor: 'red',
      currentUnits: 245,
      lastUnits: 198,
      twoMonthsAgoUnits: 167,
      threeMonthsAgoUnits: 134,
      currentAdSpend: '₹7,766.50',
      lastAdSpend: '₹6,276.60',
      twoMonthsAgoAdSpend: '₹5,293.90',
      threeMonthsAgoAdSpend: '₹4,247.80',
      currentTacos: '35.2%',
      lastTacos: '31.7%',
      twoMonthsAgoTacos: '31.7%',
      threeMonthsAgoTacos: '31.7%',
      currentRoas: '2.84x',
      lastRoas: '3.15x',
      twoMonthsAgoRoas: '3.15x',
      threeMonthsAgoRoas: '3.15x',
      performanceChange: '+23.7'
    },
    {
      productType: 'SPONSORED_BRAND',
      unitsSold: 187,
      unitsTarget: 300,
      revenue: 16830,
      revenueTarget: 27000,
      tacos: 31.4,
      tacosTarget: 22.0,
      avgUnitPrice: 90.0,
      adCostPerUnit: 28.3,
      badge: 'Review Required',
      badgeColor: 'orange',
      currentUnits: 187,
      lastUnits: 156,
      twoMonthsAgoUnits: 134,
      threeMonthsAgoUnits: 112,
      currentAdSpend: '₹5,292.10',
      lastAdSpend: '₹4,414.80',
      twoMonthsAgoAdSpend: '₹3,792.20',
      threeMonthsAgoAdSpend: '₹3,169.60',
      currentTacos: '31.4%',
      lastTacos: '28.3%',
      twoMonthsAgoTacos: '28.3%',
      threeMonthsAgoTacos: '28.3%',
      currentRoas: '3.18x',
      lastRoas: '3.53x',
      twoMonthsAgoRoas: '3.53x',
      threeMonthsAgoRoas: '3.53x',
      performanceChange: '+19.9'
    },
    {
      productType: 'UNKNOWN',
      unitsSold: 89,
      unitsTarget: 150,
      revenue: 8010,
      revenueTarget: 13500,
      tacos: 42.1,
      tacosTarget: 30.0,
      avgUnitPrice: 90.0,
      adCostPerUnit: 37.9,
      badge: 'High Risk',
      badgeColor: 'red',
      currentUnits: 89,
      lastUnits: 67,
      twoMonthsAgoUnits: 54,
      threeMonthsAgoUnits: 43,
      currentAdSpend: '₹3,373.10',
      lastAdSpend: '₹2,539.30',
      twoMonthsAgoAdSpend: '₹2,046.60',
      threeMonthsAgoAdSpend: '₹1,630.70',
      currentTacos: '42.1%',
      lastTacos: '37.9%',
      twoMonthsAgoTacos: '37.9%',
      threeMonthsAgoTacos: '37.9%',
      currentRoas: '2.37x',
      lastRoas: '2.64x',
      twoMonthsAgoRoas: '2.64x',
      threeMonthsAgoRoas: '2.64x',
      performanceChange: '+32.8'
    }
  ],
  categoryPerformance: [
    {
      category: 'Baby Formula & Food',
      totalItemsSold: 0,
      revenue: 0,
      avgUnitPrice: 44.6,
      adSpend: 0,
      adCostPerUnit: 2.01,
      roas: 0,
      tacos: 0,
      badge: 'No Spend',
      badgeColor: 'gray'
    },
    {
      category: 'Diapers & Wipes',
      totalItemsSold: 0,
      revenue: 0,
      avgUnitPrice: 54.6,
      adSpend: 0,
      adCostPerUnit: 2.51,
      roas: 0,
      tacos: 0,
      badge: 'No Spend',
      badgeColor: 'gray'
    },
    {
      category: 'Baby Gear',
      totalItemsSold: 0,
      revenue: 0,
      avgUnitPrice: 64.6,
      adSpend: 0,
      adCostPerUnit: 3.01,
      roas: 0,
      tacos: 0,
      badge: 'No Spend',
      badgeColor: 'gray'
    },
    {
      category: 'Baby Clothing',
      totalItemsSold: 0,
      revenue: 0,
      avgUnitPrice: 74.6,
      adSpend: 0,
      adCostPerUnit: 3.51,
      roas: 0,
      tacos: 0,
      badge: 'No Spend',
      badgeColor: 'gray'
    }
  ],
  subCategoryPerformance: [
    {
      category: 'Formula',
      totalItemsSold: 0,
      revenue: 0,
      avgUnitPrice: 52.5,
      adSpend: 0,
      adCostPerUnit: 2.35,
      roas: 0,
      tacos: 0,
      badge: 'No Spend',
      badgeColor: 'gray'
    },
    {
      category: 'Food Pouches',
      totalItemsSold: 0,
      revenue: 0,
      avgUnitPrice: 60.5,
      adSpend: 0,
      adCostPerUnit: 2.65,
      roas: 0,
      tacos: 0,
      badge: 'No Spend',
      badgeColor: 'gray'
    },
    {
      category: 'Diapers',
      totalItemsSold: 0,
      revenue: 0,
      avgUnitPrice: 68.5,
      adSpend: 0,
      adCostPerUnit: 2.95,
      roas: 0,
      tacos: 0,
      badge: 'No Spend',
      badgeColor: 'gray'
    },
    {
      category: 'Wipes',
      totalItemsSold: 0,
      revenue: 0,
      avgUnitPrice: 76.5,
      adSpend: 0,
      adCostPerUnit: 3.25,
      roas: 0,
      tacos: 0,
      badge: 'No Spend',
      badgeColor: 'gray'
    }
  ],
  classPerformance: [
    {
      category: 'Premium Baby',
      totalItemsSold: 1250,
      revenue: 0,
      avgUnitPrice: 0,
      adSpend: 2500,
      adCostPerUnit: 0,
      roas: 4.2,
      tacos: 15.2,
      badge: '15% to 25%',
      badgeColor: 'blue'
    }
  ],
  issues: [
    { type: 'high_tacos', count: 21, color: 'red' },
    { type: 'zero_sales', count: 236, color: 'orange' },
    { type: 'low_roas', count: 20, color: 'red' },
    { type: 'declining_sales', count: 3, color: 'gray' },
    { type: 'spend_without_sales', count: 16, color: 'purple' }
  ],
  tacosBuckets: [
    { label: 'No Spend', percentage: 84, color: 'gray' },
    { label: '60+', percentage: 4, color: 'darkred' },
    { label: 'Up to 15%', percentage: 4, color: 'green' },
    { label: '25% to 40%', percentage: 3, color: 'blue' },
    { label: '40% to 60%', percentage: 2, color: 'red' },
    { label: '15% to 25%', percentage: 3, color: 'gray' }
  ],
  chartData: [
    { date: '31/03', tacos: 25, roas: 2.0, adSpend: 17000, unitsSold: 100, promotionCost: 500 },
    { date: '07/04', tacos: 35, roas: 2.2, adSpend: 21000, unitsSold: 120, promotionCost: 600 },
    { date: '14/04', tacos: 42, roas: 1.8, adSpend: 28000, unitsSold: 145, promotionCost: 700 },
    { date: '21/04', tacos: 52, roas: 1.5, adSpend: 33000, unitsSold: 120, promotionCost: 800 },
    { date: '28/04', tacos: 38, roas: 2.1, adSpend: 24000, unitsSold: 135, promotionCost: 650 },
    { date: '05/05', tacos: 26, roas: 2.5, adSpend: 16000, unitsSold: 115, promotionCost: 550 },
    { date: '12/05', tacos: 24, roas: 2.4, adSpend: 15000, unitsSold: 110, promotionCost: 520 },
    { date: '19/05', tacos: 26, roas: 2.3, adSpend: 16500, unitsSold: 115, promotionCost: 540 },
    { date: '26/05', tacos: 31, roas: 1.9, adSpend: 14000, unitsSold: 85, promotionCost: 480 },
    { date: '02/06', tacos: 27, roas: 2.1, adSpend: 15500, unitsSold: 120, promotionCost: 510 },
    { date: '09/06', tacos: 12, roas: 3.8, adSpend: 8000, unitsSold: 130, promotionCost: 420 },
    { date: '16/06', tacos: 11, roas: 4.1, adSpend: 8500, unitsSold: 140, promotionCost: 450 },
    { date: '23/06', tacos: 12, roas: 3.9, adSpend: 7500, unitsSold: 145, promotionCost: 380 },
    { date: '30/06', tacos: 24, roas: 2.6, adSpend: 10000, unitsSold: 200, promotionCost: 600 },
    { date: '07/07', tacos: 26, roas: 2.4, adSpend: 25000, unitsSold: 150, promotionCost: 750 },
    { date: '14/07', tacos: 24, roas: 2.8, adSpend: 20000, unitsSold: 120, promotionCost: 680 },
    { date: '21/07', tacos: 22, roas: 3.0, adSpend: 18000, unitsSold: 100, promotionCost: 620 },
    { date: '28/07', tacos: 20, roas: 3.2, adSpend: 16000, unitsSold: 85, promotionCost: 580 },
    { date: '04/08', tacos: 18, roas: 2.8, adSpend: 17000, unitsSold: 70, promotionCost: 540 },
    { date: '11/08', tacos: 16, roas: 2.5, adSpend: 8000, unitsSold: 65, promotionCost: 350 }
  ]
};

export default api;

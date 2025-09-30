import axios from 'axios';
import { useAuthStore } from '@/store/auth';
import { LoginCredentials, DashboardData } from '@/types';
import { SKUPerformanceResponse, CategoryPerformanceData, PerformanceParams, SKUPerformanceData } from '@/types/skuPerformance';
import { AdAnalyticsParams } from '@/types/adAnalytics';
import Cookies from 'js-cookie';
import { isTokenExpired } from '@/lib/tokenUtils';

// API Configuration - easily changeable for different environments
const API_CONFIG = {
  BASE_URL: 'https://ml-engine.profitstory.ai/',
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
      console.warn('Live dashboard API failed:', error);
      
      // Return empty data structure instead of mock data for Momentum Dashboard
      const emptyDashboardData: DashboardData = {
        metrics: [],
        productPerformance: [],
        categoryPerformance: [],
        subCategoryPerformance: [],
        classPerformance: [],
        issues: [],
        tacosBuckets: [],
        chartData: []
      };
      
      return { ...emptyDashboardData, isLiveData: false };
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
      console.warn('Live filtered dashboard API failed:', error);
      
      // Return empty data structure instead of mock data for Momentum Dashboard
      const emptyDashboardData: DashboardData = {
        metrics: [],
        productPerformance: [],
        categoryPerformance: [],
        subCategoryPerformance: [],
        classPerformance: [],
        issues: [],
        tacosBuckets: [],
        chartData: []
      };
      
      return { ...emptyDashboardData, isLiveData: false };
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
      
      // Extract currencies from response.data array and filter out null values
      const currencies = response.data.data
        ?.filter((item: any) => item.currency !== null)
        ?.map((item: any) => item.currency)
        ?.filter(Boolean);
      
      return {
        currencies,
        defaultCurrency: currencies[0]
      };
    } catch (error) {
      console.error('Failed to fetch dashboard currencies from API:', error);
      throw error;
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
          if (value && value !== 'All Types' && value !== 'All Categories' && value !== 'All Sub Categories' && value !== 'All Classes' && value !== 'All Sub Classes' && value !== 'All SKUs') {
            queryParams.append(key, value);
          }
        });
      }

      const response = await retryRequest(() => 
        api.get(`/api/customer_adanalytics?${queryParams}`)
      );
      
      return { 
        ...response.data, 
        isLiveData: true,
        success: response.data.success,
        message: response.data.message,
        filters: response.data.filters || []
      };
    } catch (error) {
      console.error('Error fetching ad analytics data:', error);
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
      
      return { 
        ...response.data, isLiveData: true,
        success: response.data.success,
        message: response.data.message
      };
    } catch (error) {
      console.error('Error fetching campaign details:', error);
      throw error;
    }
  },

  // Sales Target APIs
  getSalesTargetData: async (params?: {
    page?: number;
    limit?: number;
    search?: string;
    currency?: string;
    filters?: {
      timePeriod?: string;
      minRevenue?: number;
      maxRevenue?: number;
      minTacos?: number;
      maxTacos?: number;
    };
  }) => {
    try {
      console.log('Fetching sales target data with params:', params);
      
      const queryParams = new URLSearchParams();
      if (params?.page) queryParams.append('page', params.page.toString());
      if (params?.limit) queryParams.append('limit', params.limit.toString());
      if (params?.search) queryParams.append('search', params.search);
      if (params?.currency) queryParams.append('currency', params.currency);
      if (params?.filters) {
        Object.entries(params.filters).forEach(([key, value]) => {
          if (value !== undefined) {
            queryParams.append(key, value.toString());
          }
        });
      }

      const response = await retryRequest(() => 
        api.get(`/company-data?${queryParams.toString()}`)
      );
        
      return { 
        ...response.data, isLiveData: true,
        success: response.data.success,
        message: response.data.message
      };
    } catch (error) {
      console.error('Failed to fetch sales target data from API, using mock data:', error);
      throw error;
    }
  },

  getOrder5DaysData: async (filters?: any) => {
    try {
      console.log('📊 API: Fetching Order 5 Days data from backend');
      
      // Prepare API request parameters
      const apiParams = {
        filters: filters || {},
        dateRange: '5days',
        includeMetrics: true,
        includeCharts: true,
        includePerformanceTables: true
      };
      
      // Make actual API call to backend
      const response = await api.get('/api/order_5day_dashboard', { params: apiParams });
      
      // Handle triple nested response structure from backend
      // response.data.data.data contains the actual data
      const responseData = response.data.data?.data || response.data.data || response.data;
      const message = response.data.data?.message || response.data.message || 'Order 5-day data fetched successfully';
      
      
      return {
        ...responseData,
        isLiveData: true,
        message: message
      };
    } catch (error) {
      
      await new Promise(resolve => setTimeout(resolve, 800));
      
      return {
        // Weekly Key Metrics (Current, Last, 2 weeks ago, 3 weeks ago, Projected, Target)
        metrics: {
          grossSales: {
            title: "Gross Sales",
            current: { value: "$125,640", period: "Current Week" },
            last: { value: "$118,230", period: "Last Week" },
            twoWeeksAgo: { value: "$112,890", period: "2 Weeks Ago" },
            threeWeeksAgo: { value: "$108,450", period: "3 Weeks Ago" },
            change: "+6.3%",
            trend: "up" as const
          },
          revenue: {
            title: "Revenue",
            current: { value: "$98,420", period: "Current Week" },
            last: { value: "$92,180", period: "Last Week" },
            twoWeeksAgo: { value: "$88,650", period: "2 Weeks Ago" },
            threeWeeksAgo: { value: "$85,320", period: "3 Weeks Ago" },
            projected: { value: "$105,000", period: "Projected" },
            target: { value: "$110,000", period: "Target" },
            change: "+6.8%",
            trend: "up" as const
          },
          orders: {
            title: "Orders",
            current: { value: "1,284", period: "Current Week" },
            last: { value: "1,198", period: "Last Week" },
            twoWeeksAgo: { value: "1,156", period: "2 Weeks Ago" },
            threeWeeksAgo: { value: "1,089", period: "3 Weeks Ago" },
            change: "+7.2%",
            trend: "up" as const
          },
          unitsSold: {
            title: "Units Sold",
            current: { value: "3,845", period: "Current Week" },
            last: { value: "3,654", period: "Last Week" },
            twoWeeksAgo: { value: "3,421", period: "2 Weeks Ago" },
            threeWeeksAgo: { value: "3,298", period: "3 Weeks Ago" },
            projected: { value: "4,000", period: "Projected" },
            target: { value: "4,200", period: "Target" },
            change: "+5.2%",
            trend: "up" as const
          },
          avgUnitPrice: {
            title: "Avg Unit Price",
            current: { value: "$32.67", period: "Current Week" },
            last: { value: "$31.95", period: "Last Week" },
            twoWeeksAgo: { value: "$32.12", period: "2 Weeks Ago" },
            threeWeeksAgo: { value: "$32.89", period: "3 Weeks Ago" },
            change: "+2.3%",
            trend: "up" as const
          }
        },
        
        // Order Summary Table with C/L/P format
        orderSummaryTable: [
          {
            sku: "SKU-A1203",
            unitsSold: { current: 245, last: 228, projected: 268 },
            grossSale: { current: 12890.50, last: 11640.20, projected: 14235.80 },
            revenue: { current: 10312.40, last: 9312.16, projected: 11388.64 },
            orders: 89,
            avgUnitPrice: 52.61,
            roas: 3.2,
            tacos: 31.25,
            acos: 28.50
          },
          {
            sku: "SKU-B7821", 
            unitsSold: { current: 189, last: 176, projected: 203 },
            grossSale: { current: 9876.30, last: 9184.80, projected: 10612.95 },
            revenue: { current: 7901.04, last: 7347.84, projected: 8490.36 },
            orders: 67,
            avgUnitPrice: 52.25,
            roas: 2.8,
            tacos: 35.71,
            acos: 32.14
          },
          {
            sku: "SKU-C4567",
            unitsSold: { current: 156, last: 142, projected: 171 },
            grossSale: { current: 8234.40, last: 7508.00, projected: 9030.48 },
            revenue: { current: 6587.52, last: 6006.40, projected: 7224.38 },
            orders: 52,
            avgUnitPrice: 52.78,
            roas: 4.1,
            tacos: 24.39,
            acos: 21.95
          },
          {
            sku: "SKU-D9012",
            unitsSold: { current: 298, last: 267, projected: 328 },
            grossSale: { current: 7456.20, last: 6678.75, projected: 8203.68 },
            revenue: { current: 5964.96, last: 5343.00, projected: 6562.94 },
            orders: 124,
            avgUnitPrice: 25.02,
            roas: 2.5,
            tacos: 40.00,
            acos: 36.00
          },
          {
            sku: "SKU-E3456",
            unitsSold: { current: 87, last: 79, projected: 96 },
            grossSale: { current: 10434.00, last: 9481.00, projected: 11516.40 },
            revenue: { current: 8347.20, last: 7584.80, projected: 9213.12 },
            orders: 34,
            avgUnitPrice: 119.93,
            roas: 5.2,
            tacos: 19.23,
            acos: 16.35
          }
        ],
        
        // Chart data for visualizations
        chartData: {
          dailyData: [
            { date: "Dec 13", orders: 3120, revenue: 485000, unitsSold: 12450 },
            { date: "Dec 14", orders: 3280, revenue: 512000, unitsSold: 13120 },
            { date: "Dec 15", orders: 3420, revenue: 528000, unitsSold: 13680 },
            { date: "Dec 16", orders: 3680, revenue: 571000, unitsSold: 14720 },
            { date: "Dec 17", orders: 3890, revenue: 602000, unitsSold: 15560 },
            { date: "Dec 18", orders: 3760, revenue: 585000, unitsSold: 15040 },
            { date: "Dec 19", orders: 3412, revenue: 561000, unitsSold: 13648 }
          ],

          hourlyData: [
            { hour: "0", orders: 27, revenue: 27000, unitsSold: 108 },
            { hour: "1", orders: 47, revenue: 47000, unitsSold: 188 },
            { hour: "2", orders: 124, revenue: 124000, unitsSold: 496 },
            { hour: "3", orders: 131, revenue: 131000, unitsSold: 524 },
            { hour: "4", orders: 152, revenue: 152000, unitsSold: 608 },
            { hour: "5", orders: 148, revenue: 148000, unitsSold: 592 },
            { hour: "13", orders: 136, revenue: 136000, unitsSold: 544 },
            { hour: "14", orders: 139, revenue: 139000, unitsSold: 556 },
            { hour: "15", orders: 136, revenue: 136000, unitsSold: 544 },
            { hour: "16", orders: 156, revenue: 156000, unitsSold: 624 },
            { hour: "17", orders: 155, revenue: 155000, unitsSold: 620 },
            { hour: "18", orders: 116, revenue: 116000, unitsSold: 464 },
            { hour: "19", orders: 48, revenue: 48000, unitsSold: 192 },
            { hour: "20", orders: 41, revenue: 41000, unitsSold: 164 },
            { hour: "21", orders: 17, revenue: 17000, unitsSold: 68 },
            { hour: "22", orders: 12, revenue: 12000, unitsSold: 48 },
            { hour: "23", orders: 12, revenue: 12000, unitsSold: 48 }
          ],

          weeklyData: [
            { week: "Week 17-23", orders: 22120, revenue: 3442000, unitsSold: 88480 },
            { week: "Week 10-16", orders: 19850, revenue: 3085000, unitsSold: 79400 },
            { week: "Week 03-09", orders: 18560, revenue: 2892000, unitsSold: 74240 },
            { week: "Week 24-30", orders: 17230, revenue: 2681000, unitsSold: 68920 }
          ]
        },
        
        // Performance Analysis Tables with C/L/P data
        performanceTables: {
          categoryPerformance: [
            {
              name: "Electronics",
              unitsSold: { current: 1243, last: 1081, projected: 1350 },
              grossSales: { current: 1561250.00, last: 1351250.00, projected: 1687500.00 },
              revenue: { current: 1249000, last: 1084000, projected: 1420000 },
              orders: 756,
              avgUnitPrice: 1004.83,
              roas: 3.8,
              tacos: 26.32,
              acos: 23.68
            },
            {
              name: "Apparel",
              unitsSold: { current: 2108, last: 1940, projected: 2285 },
              grossSales: { current: 1043150.00, last: 959750.00, projected: 1130625.00 },
              revenue: { current: 834520, last: 767800, projected: 904200 },
              orders: 1024,
              avgUnitPrice: 396.01,
              roas: 2.9,
              tacos: 34.48,
              acos: 31.03
            },
            {
              name: "Home & Garden",
              unitsSold: { current: 892, last: 911, projected: 875 },
              grossSales: { current: 654862.50, last: 668750.00, projected: 641875.00 },
              revenue: { current: 523890, last: 535000, projected: 513500 },
              orders: 445,
              avgUnitPrice: 587.25,
              roas: 2.1,
              tacos: 47.62,
              acos: 42.86
            },
            {
              name: "Sports",
              unitsSold: { current: 567, last: 452, projected: 710 },
              grossSales: { current: 299776.25, last: 239000.00, projected: 375500.00 },
              revenue: { current: 239821, last: 191200, projected: 300400 },
              orders: 289,
              avgUnitPrice: 422.93,
              roas: 4.2,
              tacos: 23.81,
              acos: 21.43
            }
          ],
          subCategoryPerformance: [
            {
              name: "Smartphones",
              unitsSold: { current: 423, last: 378, projected: 468 },
              grossSales: { current: 531250.00, last: 472500.00, projected: 587500.00 },
              revenue: { current: 425000, last: 378000, projected: 471000 },
              orders: 284,
              avgUnitPrice: 1004.73,
              roas: 3.9,
              tacos: 25.64,
              acos: 23.08
            },
            {
              name: "Laptops", 
              unitsSold: { current: 312, last: 289, projected: 340 },
              grossSales: { current: 483750.00, last: 445875.00, projected: 526500.00 },
              revenue: { current: 387000, last: 356700, projected: 421200 },
              orders: 198,
              avgUnitPrice: 1240.38,
              roas: 3.7,
              tacos: 27.03,
              acos: 24.32
            },
            {
              name: "T-Shirts",
              unitsSold: { current: 1245, last: 1156, projected: 1334 },
              grossSales: { current: 306250.00, last: 284500.00, projected: 328000.00 },
              revenue: { current: 245000, last: 227600, projected: 262400 },
              orders: 623,
              avgUnitPrice: 196.79,
              roas: 2.8,
              tacos: 35.71,
              acos: 32.14
            },
            {
              name: "Running Shoes",
              unitsSold: { current: 189, last: 167, projected: 210 },
              grossSales: { current: 236900.00, last: 209250.00, projected: 263250.00 },
              revenue: { current: 189520, last: 167400, projected: 210600 },
              orders: 156,
              avgUnitPrice: 1002.75,
              roas: 4.3,
              tacos: 23.26,
              acos: 20.93
            }
          ],
          classPerformance: [
            {
              name: "Consumer Electronics",
              unitsSold: { current: 856, last: 743, projected: 945 },
              grossSales: { current: 1070000.00, last: 928750.00, projected: 1181250.00 },
              revenue: { current: 856000, last: 743000, projected: 945000 },
              orders: 428,
              avgUnitPrice: 1000.00,
              roas: 3.8,
              tacos: 26.32,
              acos: 23.68
            },
            {
              name: "Fashion Apparel",
              unitsSold: { current: 1678, last: 1543, projected: 1812 },
              grossSales: { current: 839000.00, last: 771500.00, projected: 906000.00 },
              revenue: { current: 671200, last: 617200, projected: 724800 },
              orders: 839,
              avgUnitPrice: 400.00,
              roas: 2.9,
              tacos: 34.48,
              acos: 31.03
            },
            {
              name: "Outdoor Gear", 
              unitsSold: { current: 445, last: 398, projected: 489 },
              grossSales: { current: 333750.00, last: 298500.00, projected: 366750.00 },
              revenue: { current: 267000, last: 238800, projected: 293400 },
              orders: 223,
              avgUnitPrice: 600.00,
              roas: 4.1,
              tacos: 24.39,
              acos: 21.95
            },
            {
              name: "Home Appliances",
              unitsSold: { current: 234, last: 267, projected: 201 },
              grossSales: { current: 175500.00, last: 200250.00, projected: 150750.00 },
              revenue: { current: 140400, last: 160200, projected: 120600 },
              orders: 117,
              avgUnitPrice: 600.00,
              roas: 2.1,
              tacos: 47.62,
              acos: 42.86
            }
          ],
          subClassPerformance: [
            {
              name: "Gaming Laptops",
              unitsSold: { current: 156, last: 134, projected: 178 },
              grossSales: { current: 292500.00, last: 251250.00, projected: 333750.00 },
              revenue: { current: 234000, last: 201000, projected: 267000 },
              orders: 78,
              avgUnitPrice: 1500.00,
              roas: 3.6,
              tacos: 27.78,
              acos: 25.00
            },
            {
              name: "Business Laptops",
              unitsSold: { current: 156, last: 155, projected: 162 },
              grossSales: { current: 195000.00, last: 193750.00, projected: 202500.00 },
              revenue: { current: 156000, last: 155000, projected: 162000 },
              orders: 120,
              avgUnitPrice: 1000.00,
              roas: 3.8,
              tacos: 26.32,
              acos: 23.68
            },
            {
              name: "Casual T-Shirts",
              unitsSold: { current: 823, last: 756, projected: 890 },
              grossSales: { current: 205750.00, last: 189000.00, projected: 222500.00 },
              revenue: { current: 164600, last: 151200, projected: 178000 },
              orders: 412,
              avgUnitPrice: 200.00,
              roas: 2.8,
              tacos: 35.71,
              acos: 32.14
            },
            {
              name: "Performance T-Shirts",
              unitsSold: { current: 422, last: 400, projected: 444 },
              grossSales: { current: 105500.00, last: 100000.00, projected: 111000.00 },
              revenue: { current: 84400, last: 80000, projected: 88800 },
              orders: 211,
              avgUnitPrice: 200.00,
              roas: 2.8,
              tacos: 35.71,
              acos: 32.14
            }
          ]
        },
        
        // Product performance overview
        productPerformance: [
          {
            type: "Electronics",
            totalSales: "$1,249,000",
            unitsSold: 1243,
            avgPrice: "$89.50",
            growth: "+15.2%",
            orders: 756,
            trend: "up" as const
          },
          {
            type: "Apparel",
            totalSales: "$834,520",
            unitsSold: 2108,
            avgPrice: "$39.60",
            growth: "+8.7%",
            orders: 1024,
            trend: "up" as const
          },
          {
            type: "Home & Garden",
            totalSales: "$523,890",
            unitsSold: 892,
            avgPrice: "$58.70",
            growth: "-2.1%",
            orders: 445,
            trend: "down" as const
          },
          {
            type: "Sports",
            totalSales: "$239,821",
            unitsSold: 567,
            avgPrice: "$42.30",
            growth: "+25.4%",
            orders: 289,
            trend: "up" as const
          }
        ],
        
        isLiveData: false,
        message: 'Using offline data - Live API unavailable'
      };
    }
  },

  // CEO Dashboard APIs
  getCEODashboardFilters: async (currency?: string) => {
    try {
      console.log('📊 API: Fetching CEO Dashboard filters');
      
      // Build query parameters if currency is provided
      const queryParams = new URLSearchParams();
      if (currency) {
        queryParams.append('currency', currency);
      }
      
      const response = await retryRequest(() => 
        api.get(`/api/ceo_dashboard_filters?${queryParams.toString()}`)
      );
      
      // Extract filterOptions from the nested response structure
      const filterOptions = response.data.data?.filterOptions || response.data.filterOptions;
      
      return { 
        ...response.data,
        data: filterOptions, // Put filterOptions directly under data
        isLiveData: true,
        success: response.data.success,
        message: response.data.message
      };
    } catch (error) {
      console.error('Error fetching CEO dashboard filters:', error);
      throw error;
    }
  },

  getCEODashboardData: async (filters?: any) => {
    try {
      console.log('📊 API: Fetching CEO Dashboard data');
      
      // Build query parameters if filters are provided
      const queryParams = new URLSearchParams();
      if (filters) {
        Object.entries(filters).forEach(([key, value]) => {
          if (value && value !== 'All Types' && value !== 'All Categories' && value !== 'All Sub Categories' && value !== 'All Classes' && value !== 'All Sub Classes' && value !== 'All SKUs') {
            queryParams.append(key, value.toString());
          }
        });
      }
      
      const response = await retryRequest(() => 
        api.get(`/api/ceo_dashboard_data?${queryParams.toString()}`)
      );
      
      return { 
        ...response.data, 
        isLiveData: true,
        success: response.data.success,
        message: response.data.message
      };
    } catch (error) {
      console.error('Error fetching CEO dashboard data:', error);
      throw error;
    }
  },

  // Product Ranking APIs
  getRankingData: async (params?: {
    date_range?: 'weekly' | 'daily' | 'today';
    date_filter?: string;
    main_category?: string;
    sub_category?: string;
  }) => {
    try {
      console.log('Fetching ranking data with params:', params);
      
      const queryParams = new URLSearchParams();
      if (params?.date_range) queryParams.append('date_range', params.date_range);
      if (params?.date_filter) queryParams.append('date_filter', params.date_filter);
      if (params?.main_category) queryParams.append('main_category', params.main_category);
      if (params?.sub_category) queryParams.append('sub_category', params.sub_category);

      const response = await retryRequest(() => 
        api.get(`/api/ranking-data?${queryParams.toString()}`)
      );
      
      return { 
        ...response.data, 
        isLiveData: true,
        success: response.data.success,
        message: response.data.message
      };
    } catch (error) {
      console.error('Error fetching ranking data:', error);
      
      if (shouldUseMockData(error as any)) {
        console.log('Using mock data for ranking');
        
        // Generate mock ranking data
        const mockRankingData = [
          {
            sku: "BEU19C-P-RG",
            asin: "B0CH6SNYFS",
            main_category: "Baby Products",
            sub_category: "Blankets",
            main_category_rank_current_week: 464,
            main_category_rank_last_week: 81242,
            main_category_rank_2_weeks_ago: 80778,
            main_category_rank_3_weeks_ago: "-",
            main_cat_trend_arrow: "down",
            main_cat_trend_value: 2338,
            sub_category_rank_current_week: 23,
            sub_category_rank_last_week: 2288,
            sub_category_rank_2_weeks_ago: 2265,
            sub_category_rank_3_weeks_ago: "-",
            sub_cat_trend_arrow: "down",
            sub_cat_trend_value: 5
          },
          {
            sku: "BR-BEA07C-S-SM",
            asin: "B0DJMP9QWD",
            main_category: "Clothing & Accessories",
            sub_category: "Baby Boys' Robes",
            main_category_rank_current_week: 32383,
            main_category_rank_last_week: 237216,
            main_category_rank_2_weeks_ago: 204833,
            main_category_rank_3_weeks_ago: "-",
            main_cat_trend_arrow: "down",
            main_cat_trend_value: 2,
            sub_category_rank_current_week: 3,
            sub_category_rank_last_week: 3,
            sub_category_rank_2_weeks_ago: "-",
            sub_category_rank_3_weeks_ago: "-",
            sub_cat_trend_arrow: "stable",
            sub_cat_trend_value: 0
          },
          {
            sku: "BR-BEA07F-S-MD",
            asin: "B0DJMP9QWE",
            main_category: "Clothing & Accessories",
            sub_category: "Baby Girls' Leggings",
            main_category_rank_current_week: 46728,
            main_category_rank_last_week: 314561,
            main_category_rank_2_weeks_ago: 298234,
            main_category_rank_3_weeks_ago: "-",
            main_cat_trend_arrow: "down",
            main_cat_trend_value: 3,
            sub_category_rank_current_week: 10,
            sub_category_rank_last_week: 34,
            sub_category_rank_2_weeks_ago: 24,
            sub_category_rank_3_weeks_ago: "-",
            sub_cat_trend_arrow: "down",
            sub_cat_trend_value: 2
          }
        ];
        
        return {
          success: true,
          message: "Ranking data retrieved successfully",
          data: {
            ranking_data: mockRankingData,
            filters: {
              main_categories: ["Baby Products", "Clothing & Accessories", "Toys & Games"],
              sub_categories: ["Blankets", "Baby Boys' Robes", "Baby Girls' Leggings", "Balance Boards", "Teethers"]
            },
            date_info: {
              date_range: params?.date_range || "weekly",
              reference_date: "2025-09-24",
              columns: [
                { date: "2025-09-24", display: "Tuesday, 30/09/2025", label: "Current Week" },
                { date: "2025-09-17", display: "Tuesday, 23/09/2025", label: "Last Week" },
                { date: "2025-09-10", display: "Tuesday, 16/09/2025", label: "2 Weeks Ago" },
                { date: "2025-09-03", display: "Tuesday, 09/09/2025", label: "3 Weeks Ago" }
              ]
            },
            metadata: {
              total_columns: 16,
              total_records: mockRankingData.length,
              org_code: "CUSTOMER",
              main_category_filter: "-",
              sub_category_filter: "-"
            }
          },
          isLiveData: false
        };
      }
      
      throw error;
    }
  },

  getOrderSummaryData: async (filters?: any) => {
    try {
      console.log('📊 API: Fetching Order Summary data');
      
      // Prepare API request parameters
      const apiParams = {
        filters: filters || {},
        dateRange: 'monthly',
        includeMetrics: true,
        includeCharts: true,
        includePerformanceTables: true
      };
      
      // Mock API call - in production, replace with actual API endpoint
      // const response = await api.get('/api/order_summary', { params: apiParams });
      await new Promise(resolve => setTimeout(resolve, 800));
      
      return {
        // Summary Metrics (Units Sold, Revenue, No of Orders, Avg Unit Price, Promotion Cost)
        metrics: {
          unitsSold: {
            title: "Units Sold",
            current: { value: "12,456", period: "Current Month" },
            last: { value: "11,234", period: "Last Month" },
            twoMonthsAgo: { value: "10,890", period: "2 Months Ago" },
            threeMonthsAgo: { value: "9,876", period: "3 Months Ago" },
            change: "+10.9%",
            trend: "up" as const
          },
          revenue: {
            title: "Revenue",
            current: { value: "$425,680", period: "Current Month" },
            last: { value: "$398,450", period: "Last Month" },
            twoMonthsAgo: { value: "$376,230", period: "2 Months Ago" },
            threeMonthsAgo: { value: "$345,890", period: "3 Months Ago" },
            change: "+6.8%",
            trend: "up" as const
          },
          noOfOrders: {
            title: "No of Orders",
            current: { value: "3,892", period: "Current Month" },
            last: { value: "3,654", period: "Last Month" },
            twoMonthsAgo: { value: "3,421", period: "2 Months Ago" },
            threeMonthsAgo: { value: "3,198", period: "3 Months Ago" },
            change: "+6.5%",
            trend: "up" as const
          },
          avgUnitPrice: {
            title: "Avg Unit Price",
            current: { value: "$34.18", period: "Current Month" },
            last: { value: "$35.47", period: "Last Month" },
            twoMonthsAgo: { value: "$34.56", period: "2 Months Ago" },
            threeMonthsAgo: { value: "$35.02", period: "3 Months Ago" },
            change: "-3.6%",
            trend: "down" as const
          },
          promotionCost: {
            title: "Promotion Cost",
            current: { value: "$18,450", period: "Current Month" },
            last: { value: "$21,230", period: "Last Month" },
            twoMonthsAgo: { value: "$19,890", period: "2 Months Ago" },
            threeMonthsAgo: { value: "$22,180", period: "3 Months Ago" },
            change: "-13.1%",
            trend: "down" as const
          }
        },
        
        // Order Details Table with C/L/P format
        orderDetailsTable: [
          {
            sku: "SKU-M4567",
            unitsSold: { current: 1845, last: 1728, projected: 2023 },
            grossSales: { current: 92890.50, last: 86640.20, projected: 101235.80 },
            revenue: { current: 74312.40, last: 69312.16, projected: 81388.64 },
            orders: 589,
            avgUnitPrice: 50.37,
            roas: 3.5,
            tacos: 28.57,
            acos: 25.71
          },
          {
            sku: "SKU-L8901",
            unitsSold: { current: 1289, last: 1176, projected: 1403 },
            grossSales: { current: 67876.30, last: 61584.80, projected: 73612.95 },
            revenue: { current: 54301.04, last: 49267.84, projected: 58890.36 },
            orders: 467,
            avgUnitPrice: 52.65,
            roas: 3.1,
            tacos: 32.26,
            acos: 29.03
          },
          {
            sku: "SKU-K2345",
            unitsSold: { current: 956, last: 842, projected: 1071 },
            grossSales: { current: 58234.40, last: 51308.00, projected: 65530.48 },
            revenue: { current: 46587.52, last: 41046.40, projected: 52424.38 },
            orders: 352,
            avgUnitPrice: 60.91,
            roas: 4.2,
            tacos: 23.81,
            acos: 21.43
          },
          {
            sku: "SKU-J6789",
            unitsSold: { current: 2398, last: 2167, projected: 2628 },
            grossSales: { current: 47456.20, last: 42878.75, projected: 52003.68 },
            revenue: { current: 37964.96, last: 34303.00, projected: 41602.94 },
            orders: 824,
            avgUnitPrice: 19.79,
            roas: 2.7,
            tacos: 37.04,
            acos: 33.33
          },
          {
            sku: "SKU-H1234",
            unitsSold: { current: 587, last: 579, projected: 596 },
            grossSales: { current: 70434.00, last: 69481.00, projected: 71516.40 },
            revenue: { current: 56347.20, last: 55584.80, projected: 57213.12 },
            orders: 234,
            avgUnitPrice: 119.93,
            roas: 5.8,
            tacos: 17.24,
            acos: 15.52
          }
        ],
        
        // Product performance overview
        productPerformance: [
          {
            type: "Electronics",
            totalSales: "$5,249,000",
            unitsSold: 5243,
            avgPrice: "$189.50",
            growth: "+22.2%",
            orders: 2756,
            trend: "up" as const
          },
          {
            type: "Apparel",
            totalSales: "$3,834,520",
            unitsSold: 12108,
            avgPrice: "$31.68",
            growth: "+18.7%",
            orders: 6024,
            trend: "up" as const
          },
          {
            type: "Home & Garden",
            totalSales: "$2,523,890",
            unitsSold: 4892,
            avgPrice: "$51.58",
            growth: "+12.1%",
            orders: 2445,
            trend: "up" as const
          },
          {
            type: "Sports",
            totalSales: "$1,239,821",
            unitsSold: 2567,
            avgPrice: "$48.30",
            growth: "+35.4%",
            orders: 1289,
            trend: "up" as const
          }
        ],
        
        // Chart data for visualizations
        chartData: {
          monthlyTrendData: [
            { month: "Aug", value: 8500000 },
            { month: "Sep", value: 9200000 },
            { month: "Oct", value: 10800000 },
            { month: "Nov", value: 11600000 },
            { month: "Dec", value: 12847231 }
          ],
          weeklyData: [
            { week: "Week 1", value: 3200000 },
            { week: "Week 2", value: 3450000 },
            { week: "Week 3", value: 3100000 },
            { week: "Week 4", value: 3097231 }
          ],
          hourlyData: [
            { hour: "00-06", value: 245000 },
            { hour: "06-12", value: 567000 },
            { hour: "12-18", value: 890000 },
            { hour: "18-24", value: 432000 }
          ],
          unitPriceData: [
            { category: "Electronics", avgPrice: 189.50 },
            { category: "Home & Garden", avgPrice: 51.58 },
            { category: "Sports", avgPrice: 48.30 },
            { category: "Apparel", avgPrice: 31.68 }
          ]
        },
        
        // Performance Analysis Tables with C/L/P data
        performanceTables: {
          categoryPerformance: [
            {
              name: "Electronics",
              unitsSold: { current: 5243, last: 4681, projected: 5800 },
              grossSales: { current: 6553750.00, last: 5851250.00, projected: 7250000.00 },
              revenue: { current: 5249000, last: 4684000, projected: 5820000 },
              orders: 2756,
              avgUnitPrice: 1001.33,
              roas: 4.1,
              tacos: 24.39,
              acos: 21.95
            },
            {
              name: "Apparel",
              unitsSold: { current: 12108, last: 10240, projected: 13285 },
              grossSales: { current: 4793150.00, last: 4059750.00, projected: 5355625.00 },
              revenue: { current: 3834520, last: 3247800, projected: 4204200 },
              orders: 6024,
              avgUnitPrice: 316.80,
              roas: 3.2,
              tacos: 31.25,
              acos: 28.13
            },
            {
              name: "Home & Garden",
              unitsSold: { current: 4892, last: 4371, projected: 5238 },
              grossSales: { current: 3154862.50, last: 2818750.00, projected: 3387500.00 },
              revenue: { current: 2523890, last: 2255000, projected: 2700500 },
              orders: 2445,
              avgUnitPrice: 515.83,
              roas: 2.8,
              tacos: 35.71,
              acos: 32.14
            },
            {
              name: "Sports",
              unitsSold: { current: 2567, last: 1952, projected: 3472 },
              grossSales: { current: 1549776.25, last: 1178750.00, projected: 2090000.00 },
              revenue: { current: 1239821, last: 943000, projected: 1678000 },
              orders: 1289,
              avgUnitPrice: 483.02,
              roas: 4.5,
              tacos: 22.22,
              acos: 20.00
            }
          ],
          subCategoryPerformance: [
            {
              name: "Smartphones",
              unitsSold: { current: 1823, last: 1378, projected: 2168 },
              grossSales: { current: 3031250.00, last: 2347500.00, projected: 3588750.00 },
              revenue: { current: 2425000, last: 1878000, projected: 2871000 },
              orders: 1284,
              avgUnitPrice: 1330.39,
              roas: 4.2,
              tacos: 23.81,
              acos: 21.43
            },
            {
              name: "Laptops",
              unitsSold: { current: 1312, last: 1189, projected: 1440 },
              grossSales: { current: 2483750.00, last: 2195875.00, projected: 2776500.00 },
              revenue: { current: 1987000, last: 1756700, projected: 2221200 },
              orders: 698,
              avgUnitPrice: 1514.79,
              roas: 3.9,
              tacos: 25.64,
              acos: 23.08
            },
            {
              name: "T-Shirts",
              unitsSold: { current: 6245, last: 5156, projected: 7334 },
              grossSales: { current: 1556250.00, last: 1284500.00, projected: 1833500.00 },
              revenue: { current: 1245000, last: 1027600, projected: 1466800 },
              orders: 3123,
              avgUnitPrice: 199.36,
              roas: 3.1,
              tacos: 32.26,
              acos: 29.03
            },
            {
              name: "Running Shoes",
              unitsSold: { current: 889, last: 667, projected: 1210 },
              grossSales: { current: 986900.00, last: 709250.00, projected: 1358250.00 },
              revenue: { current: 789520, last: 567400, projected: 1086600 },
              orders: 456,
              avgUnitPrice: 888.43,
              roas: 4.8,
              tacos: 20.83,
              acos: 18.75
            }
          ],
          classPerformance: [
            {
              name: "Consumer Electronics",
              unitsSold: { current: 3856, last: 2743, projected: 4945 },
              grossSales: { current: 5445000.00, last: 3878750.00, projected: 6931250.00 },
              revenue: { current: 4356000, last: 3143000, projected: 5445000 },
              orders: 1928,
              avgUnitPrice: 1129.67,
              roas: 4.0,
              tacos: 25.00,
              acos: 22.50
            },
            {
              name: "Fashion Apparel",
              unitsSold: { current: 8678, last: 7543, projected: 9812 },
              grossSales: { current: 3339000.00, last: 2896500.00, projected: 3781500.00 },
              revenue: { current: 2671200, last: 2317200, projected: 3025200 },
              orders: 4339,
              avgUnitPrice: 307.84,
              roas: 3.3,
              tacos: 30.30,
              acos: 27.27
            },
            {
              name: "Outdoor Gear",
              unitsSold: { current: 1445, last: 1398, projected: 1589 },
              grossSales: { current: 1833750.00, last: 1548500.00, projected: 1991750.00 },
              revenue: { current: 1467000, last: 1238800, projected: 1593400 },
              orders: 723,
              avgUnitPrice: 1015.22,
              roas: 4.6,
              tacos: 21.74,
              acos: 19.57
            },
            {
              name: "Home Appliances",
              unitsSold: { current: 2234, last: 2067, projected: 2301 },
              grossSales: { current: 1675500.00, last: 1575250.00, projected: 1725750.00 },
              revenue: { current: 1340400, last: 1260200, projected: 1380600 },
              orders: 1117,
              avgUnitPrice: 600.00,
              roas: 2.9,
              tacos: 34.48,
              acos: 31.03
            }
          ],
          subClassPerformance: [
            {
              name: "Gaming Laptops",
              unitsSold: { current: 656, last: 534, projected: 778 },
              grossSales: { current: 1218750.00, last: 1001250.00, projected: 1446250.00 },
              revenue: { current: 975000, last: 801000, projected: 1157000 },
              orders: 328,
              avgUnitPrice: 1487.80,
              roas: 3.8,
              tacos: 26.32,
              acos: 23.68
            },
            {
              name: "Business Laptops",
              unitsSold: { current: 656, last: 655, projected: 662 },
              grossSales: { current: 975000.00, last: 968750.00, projected: 981250.00 },
              revenue: { current: 780000, last: 775000, projected: 785200 },
              orders: 370,
              avgUnitPrice: 1189.02,
              roas: 4.0,
              tacos: 25.00,
              acos: 22.50
            },
            {
              name: "Casual T-Shirts",
              unitsSold: { current: 4123, last: 3756, projected: 4490 },
              grossSales: { current: 1030750.00, last: 939000.00, projected: 1122500.00 },
              revenue: { current: 824600, last: 751200, projected: 898000 },
              orders: 2062,
              avgUnitPrice: 200.02,
              roas: 3.0,
              tacos: 33.33,
              acos: 30.00
            },
            {
              name: "Performance T-Shirts",
              unitsSold: { current: 2122, last: 1400, projected: 2844 },
              grossSales: { current: 530500.00, last: 350000.00, projected: 711000.00 },
              revenue: { current: 424400, last: 280000, projected: 568800 },
              orders: 1061,
              avgUnitPrice: 200.00,
              roas: 3.2,
              tacos: 31.25,
              acos: 28.13
            }
          ]
        },
        
        isLiveData: false
      };
    } catch (error) {
      console.error('❌ API: Failed to fetch Order Summary data:', error);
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
      badgeColor: 'orange'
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
    { label: 'TACOS 60+', percentage: 4, color: 'darkred' },
    { label: 'Up to 15%', percentage: 4, color: 'green' },
    { label: '25% to 40%', percentage: 3, color: 'blue' },
    { label: '40% to 60%', percentage: 2, color: 'red' },
    { label: '15% to 25%', percentage: 3, color: 'orange' }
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
